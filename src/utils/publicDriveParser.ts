export interface ParsedPublicDriveEntry {
  id: string;
  name: string;
  href: string;
  mimeType: string;
  lastModifiedLabel?: string;
  thumbnailLink?: string;
  isVideo: boolean;
  isFolder: boolean;
}

export interface ParsedPublicDriveFolder {
  folderName: string;
  entries: ParsedPublicDriveEntry[];
  videos: ParsedPublicDriveEntry[];
  subfolders: ParsedPublicDriveEntry[];
}

export interface ImageDimensions {
  width: number;
  height: number;
}

const DRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{10,120}$/;
const VIDEO_EXTENSION_REGEX = /\.(mp4|mov|webm|mkv|m4v|avi|mpeg|mpg)$/i;

/**
 * Validates a Google Drive folder or file ID to prevent SSRF or URL injection.
 */
export function isValidDriveFolderId(id: string): boolean {
  return DRIVE_ID_REGEX.test(id.trim());
}

/**
 * Decodes common HTML entities returned inside Google Drive's public embedded folder HTML.
 */
export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

/**
 * Strict host allowlist for fetching public Google Drive thumbnails server-side.
 * Prevents SSRF by only allowing HTTPS Google-owned Drive thumbnail hosts.
 */
export function isAllowedDriveThumbnailUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password || parsed.port) return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'lh3.googleusercontent.com' ||
      host.endsWith('.googleusercontent.com') ||
      host === 'drive.google.com'
    );
  } catch {
    return false;
  }
}

/**
 * Upgrades a `lh3.googleusercontent.com` thumbnail size suffix (`=s190`) to a requested size (`=s800`).
 */
export function upgradePublicThumbnailUrl(url: string, size = 800): string {
  const safeSize = Math.max(64, Math.min(1600, Math.round(size)));
  if (/=s\d+(-[a-z0-9-]+)?$/i.test(url)) {
    return url.replace(/=s\d+(-[a-z0-9-]+)?$/i, `=s${safeSize}`);
  }
  return url;
}

/**
 * Determines whether a parsed Drive entry represents a video file (including Drive video shortcuts).
 */
export function isVideoEntry(title: string, mimeHint: string): boolean {
  const normalizedMime = mimeHint.trim().toLowerCase();
  if (normalizedMime.startsWith('video/')) return true;
  if (normalizedMime === 'application/vnd.google-apps.folder') return false;
  return VIDEO_EXTENSION_REGEX.test(title.trim());
}

/**
 * Determines whether a parsed Drive entry represents a subfolder.
 */
export function isFolderEntry(mimeHint: string, href: string): boolean {
  if (mimeHint.trim().toLowerCase() === 'application/vnd.google-apps.folder') {
    return true;
  }
  return /drive\.google\.com\/(?:drive\/)?folders\//i.test(href);
}

/**
 * Detects whether Google Drive responded with a sign-in gate / private access error page.
 */
export function detectPrivateDriveHtml(html: string): boolean {
  if (/class="flip-entry"/i.test(html)) {
    return false;
  }
  return (
    /accounts\.google\.com\/ServiceLogin/i.test(html) ||
    /Sign in - Google Accounts/i.test(html) ||
    /You need access/i.test(html) ||
    /Error 404 \(Not Found\)/i.test(html)
  );
}

/**
 * Parses Google Drive's public `embeddedfolderview` HTML into structured folder and video entries.
 */
export function parsePublicDriveFolderHtml(html: string): ParsedPublicDriveFolder {
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const rawFolderName = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : '';
  const folderName =
    rawFolderName && !/^google drive$/i.test(rawFolderName)
      ? rawFolderName
      : 'Shared Portfolio Folder';

  const entries: ParsedPublicDriveEntry[] = [];
  const seenIds = new Set<string>();

  // Split by flip-entry blocks cleanly without catastrophic regex backtracking.
  const blocks = html.split('<div class="flip-entry" id="entry-');
  for (let i = 1; i < blocks.length; i += 1) {
    const block = blocks[i];
    const idEnd = block.indexOf('"');
    if (idEnd <= 0) continue;
    const id = block.slice(0, idEnd).trim();
    if (!isValidDriveFolderId(id) || seenIds.has(id)) continue;

    const titleMatchInner = block.match(/<div class="flip-entry-title">([\s\S]*?)<\/div>/i);
    if (!titleMatchInner) continue;
    const name = decodeHtmlEntities(titleMatchInner[1].replace(/<[^>]+>/g, '')).trim();
    if (!name) continue;

    const hrefMatch = block.match(/<a\s+href="([^"]+)"/i);
    const rawHref = hrefMatch ? decodeHtmlEntities(hrefMatch[1]).trim() : '';

    const typeIconMatch = block.match(
      /drive-thirdparty\.googleusercontent\.com\/\d+\/type\/([^"?&\s]+)/i,
    );
    const mimeHint = typeIconMatch ? decodeHtmlEntities(typeIconMatch[1]).trim() : '';

    const thumbMatch = block.match(/(https:\/\/lh3\.googleusercontent\.com\/[^"'\s<>]+)/i);
    const rawThumb = thumbMatch ? decodeHtmlEntities(thumbMatch[1]).trim() : undefined;
    const thumbnailLink =
      rawThumb && isAllowedDriveThumbnailUrl(rawThumb) ? rawThumb : undefined;

    const modMatch = block.match(
      /<div class="flip-entry-last-modified"><div>([\s\S]*?)<\/div><\/div>/i,
    );
    const lastModifiedLabel = modMatch
      ? decodeHtmlEntities(modMatch[1].replace(/<[^>]+>/g, '')).trim() || undefined
      : undefined;

    const folder = isFolderEntry(mimeHint, rawHref);
    const video = !folder && isVideoEntry(name, mimeHint);

    let mimeType = mimeHint;
    if (!mimeType || mimeType === 'application/vnd.google-apps.shortcut') {
      if (folder) {
        mimeType = 'application/vnd.google-apps.folder';
      } else if (/\.mov$/i.test(name)) {
        mimeType = 'video/quicktime';
      } else if (/\.webm$/i.test(name)) {
        mimeType = 'video/webm';
      } else {
        mimeType = 'video/mp4';
      }
    }

    const safeHref = folder
      ? `https://drive.google.com/drive/folders/${encodeURIComponent(id)}`
      : `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;

    seenIds.add(id);
    entries.push({
      id,
      name,
      href: safeHref,
      mimeType,
      lastModifiedLabel,
      thumbnailLink,
      isVideo: video,
      isFolder: folder,
    });
  }

  return {
    folderName,
    entries,
    videos: entries.filter((entry) => entry.isVideo),
    subfolders: entries.filter((entry) => entry.isFolder),
  };
}

/**
 * Reads image pixel width and height directly from JPEG, PNG, or WebP headers.
 * Used server-side to infer exact portrait vs widescreen aspect ratio from Drive thumbnails.
 */
export function parseImageDimensionsFromBytes(bytes: Uint8Array): ImageDimensions | null {
  if (!bytes || bytes.length < 16) return null;

  // PNG: 8-byte signature + IHDR chunk (width at 16..19, height at 20..23 big-endian)
  if (
    bytes.length >= 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const width = view.getUint32(16, false);
    const height = view.getUint32(20, false);
    return width > 0 && height > 0 ? { width, height } : null;
  }

  // JPEG: SOI (0xFF 0xD8), scan for SOF0/SOF1/SOF2 (0xC0/0xC1/0xC2)
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      // Skip fill 0xFF bytes
      while (offset < bytes.length && bytes[offset] === 0xff) {
        offset += 1;
      }
      if (offset >= bytes.length) break;
      const marker = bytes[offset];
      offset += 1;

      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue;
      }
      if (offset + 2 > bytes.length) break;
      const segmentLength = view.getUint16(offset, false);
      if (segmentLength < 2) break;

      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        if (offset + 7 <= bytes.length) {
          const height = view.getUint16(offset + 3, false);
          const width = view.getUint16(offset + 5, false);
          return width > 0 && height > 0 ? { width, height } : null;
        }
        break;
      }
      offset += segmentLength;
    }
    return null;
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 30 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    const chunk = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

    if (chunk === 'VP8X') {
      const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
      const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
      return width > 0 && height > 0 ? { width, height } : null;
    }
    if (chunk === 'VP8 ') {
      const width = view.getUint16(26, true) & 0x3fff;
      const height = view.getUint16(28, true) & 0x3fff;
      return width > 0 && height > 0 ? { width, height } : null;
    }
    if (chunk === 'VP8L') {
      const bits = view.getUint32(21, true);
      const width = (bits & 0x3fff) + 1;
      const height = ((bits >> 14) & 0x3fff) + 1;
      return width > 0 && height > 0 ? { width, height } : null;
    }
  }

  return null;
}
