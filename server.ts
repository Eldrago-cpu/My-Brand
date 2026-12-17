import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  detectPrivateDriveHtml,
  isAllowedDriveThumbnailUrl,
  isValidDriveFolderId,
  parseImageDimensionsFromBytes,
  parsePublicDriveFolderHtml,
  upgradePublicThumbnailUrl,
  type ImageDimensions,
  type ParsedPublicDriveEntry,
} from './src/utils/publicDriveParser.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_PUBLIC_FOLDER_ID = '1Wvn_OZSSOg8uqJcxEC2Kgn1z2F874sZM';
const FOLDER_CACHE_TTL_MS = 20_000;
const MAX_SUBFOLDERS = 6;

interface PublicDriveApiFile {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink: string;
  lastModifiedLabel?: string;
  folderName: string;
  videoMediaMetadata?: {
    width: number;
    height: number;
  };
}

interface PublicDriveApiPayload {
  folder: {
    id: string;
    name: string;
  };
  files: PublicDriveApiFile[];
  subfoldersScanned: number;
  syncedAt: string;
}

interface CachedFolderResult {
  expiresAt: number;
  payload: PublicDriveApiPayload;
}

const folderCache = new Map<string, CachedFolderResult>();
const dimensionCache = new Map<string, ImageDimensions | null>();

async function fetchPublicFolderHtml(folderId: string): Promise<{ status: number; html: string }> {
  // Outbound URL is strictly constructed from a validated Google Drive folder ID.
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  const response = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    signal: AbortSignal.timeout(12_000),
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; TheAIproPortfolioSync/1.0)',
      Accept: 'text/html,application/xhtml+xml',
    },
  });
  const html = await response.text();
  return { status: response.status, html };
}

async function resolveThumbnailDimensions(
  fileId: string,
  thumbnailUrl?: string,
): Promise<ImageDimensions | null> {
  if (dimensionCache.has(fileId)) {
    return dimensionCache.get(fileId) ?? null;
  }

  if (!thumbnailUrl || !isAllowedDriveThumbnailUrl(thumbnailUrl)) {
    dimensionCache.set(fileId, null);
    return null;
  }

  try {
    // Use compact thumbnail size for fast header probing while preserving exact aspect ratio.
    const probeUrl = upgradePublicThumbnailUrl(thumbnailUrl, 190);
    if (!isAllowedDriveThumbnailUrl(probeUrl)) {
      dimensionCache.set(fileId, null);
      return null;
    }

    const response = await fetch(probeUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(6_000),
    });

    if (!response.ok) {
      return null;
    }

    const bytes = new Uint8Array(await response.arrayBuffer());
    const dimensions = parseImageDimensionsFromBytes(bytes);
    if (dimensions) {
      dimensionCache.set(fileId, dimensions);
    }
    return dimensions;
  } catch {
    return null;
  }
}

async function mapEntriesWithDimensions(
  entries: ParsedPublicDriveEntry[],
  folderName: string,
): Promise<PublicDriveApiFile[]> {
  const results = await Promise.all(
    entries.map(async (entry) => {
      const dims = await resolveThumbnailDimensions(entry.id, entry.thumbnailLink);
      const upgradedThumb = entry.thumbnailLink
        ? upgradePublicThumbnailUrl(entry.thumbnailLink, 800)
        : undefined;

      const file: PublicDriveApiFile = {
        id: entry.id,
        name: entry.name,
        mimeType: entry.mimeType,
        thumbnailLink: upgradedThumb,
        webViewLink: entry.href,
        lastModifiedLabel: entry.lastModifiedLabel,
        folderName,
        videoMediaMetadata: dims ? { width: dims.width, height: dims.height } : undefined,
      };
      return file;
    }),
  );

  return results;
}

async function fetchPublicDriveFolder(
  folderId: string,
  forceRefresh: boolean,
): Promise<PublicDriveApiPayload> {
  const cached = folderCache.get(folderId);
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.payload;
  }

  const rootRes = await fetchPublicFolderHtml(folderId);
  if (rootRes.status === 404) {
    const err = new Error('Google Drive folder not found. Check the folder link and sharing settings.');
    (err as Error & { statusCode?: number }).statusCode = 404;
    throw err;
  }
  if (rootRes.status === 401 || rootRes.status === 403 || detectPrivateDriveHtml(rootRes.html)) {
    const err = new Error(
      'This Google Drive folder is not publicly readable yet. Set sharing to "Anyone with the link can view" so updates sync automatically without signing in.',
    );
    (err as Error & { statusCode?: number }).statusCode = 403;
    throw err;
  }
  if (rootRes.status >= 400) {
    const err = new Error('Google Drive returned an unexpected error while reading the folder.');
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }

  const parsedRoot = parsePublicDriveFolderHtml(rootRes.html);
  const allFiles: PublicDriveApiFile[] = await mapEntriesWithDimensions(
    parsedRoot.videos,
    parsedRoot.folderName,
  );
  const seenFileIds = new Set(allFiles.map((file) => file.id));

  let subfoldersScanned = 0;
  const subfolders = parsedRoot.subfolders.slice(0, MAX_SUBFOLDERS);

  if (subfolders.length > 0) {
    const subResults = await Promise.all(
      subfolders.map(async (subfolder) => {
        try {
          const subRes = await fetchPublicFolderHtml(subfolder.id);
          if (subRes.status >= 400 || detectPrivateDriveHtml(subRes.html)) {
            return null;
          }
          const parsedSub = parsePublicDriveFolderHtml(subRes.html);
          const subFiles = await mapEntriesWithDimensions(
            parsedSub.videos,
            subfolder.name || parsedSub.folderName,
          );
          return subFiles;
        } catch {
          return null;
        }
      }),
    );

    for (const subFiles of subResults) {
      if (!subFiles) continue;
      subfoldersScanned += 1;
      for (const file of subFiles) {
        if (!seenFileIds.has(file.id)) {
          seenFileIds.add(file.id);
          allFiles.push(file);
        }
      }
    }
  }

  const payload: PublicDriveApiPayload = {
    folder: {
      id: folderId,
      name: parsedRoot.folderName,
    },
    files: allFiles,
    subfoldersScanned,
    syncedAt: new Date().toISOString(),
  };

  folderCache.set(folderId, {
    expiresAt: Date.now() + FOLDER_CACHE_TTL_MS,
    payload,
  });

  return payload;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/drive/public-folder', async (req, res) => {
    const rawFolderId =
      typeof req.query.folderId === 'string' && req.query.folderId.trim()
        ? req.query.folderId.trim()
        : DEFAULT_PUBLIC_FOLDER_ID;
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';

    if (!isValidDriveFolderId(rawFolderId)) {
      res.status(400).json({ error: 'Invalid Google Drive folder ID.' });
      return;
    }

    res.setHeader('Cache-Control', 'no-store');

    try {
      const payload = await fetchPublicDriveFolder(rawFolderId, forceRefresh);
      res.json(payload);
    } catch (error) {
      const statusCode =
        typeof (error as { statusCode?: unknown })?.statusCode === 'number'
          ? (error as { statusCode: number }).statusCode
          : 502;
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to reach Google Drive right now. Please try again shortly.';
      res.status(statusCode).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
