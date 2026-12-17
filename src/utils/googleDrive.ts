import type { CategoryId, Project } from '../data/projects';

export type PlaylistSourceMode = 'combined' | 'drive' | 'archive';

export interface DriveVideoMediaMetadata {
  width?: number;
  height?: number;
  durationMillis?: string | number;
}

export interface DriveVideoFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  lastModifiedLabel?: string;
  createdTime?: string;
  thumbnailLink?: string;
  webViewLink?: string;
  description?: string;
  folderName?: string;
  videoMediaMetadata?: DriveVideoMediaMetadata;
  parents?: string[];
}

export interface SavedDriveFolder {
  id: string;
  name: string;
}

export const DEFAULT_DRIVE_FOLDER: SavedDriveFolder = {
  id: '1Wvn_OZSSOg8uqJcxEC2Kgn1z2F874sZM',
  name: 'AI GENERATED VIDEOS (By theAIpro)',
};

export function getDriveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${encodeURIComponent(folderId)}`;
}

const FOLDER_STORAGE_KEY = 'theaipro_drive_folder_v1';
const SOURCE_MODE_STORAGE_KEY = 'theaipro_playlist_source_v1';
const AUTO_SYNC_STORAGE_KEY = 'theaipro_drive_autosync_v1';

// Threshold below which direct authenticated Blob playback is preferred over the Drive iframe player.
export const DIRECT_STREAM_MAX_BYTES = 60 * 1024 * 1024;

/**
 * Extracts a Google Drive folder ID from a pasted Google Drive URL or raw ID string.
 * Supports:
 * - https://drive.google.com/drive/folders/<ID>?usp=sharing
 * - https://drive.google.com/drive/u/0/folders/<ID>
 * - https://drive.google.com/open?id=<ID>
 * - Raw folder IDs (letters, numbers, hyphens, underscores)
 */
export function extractDriveFolderId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match /folders/<id>
  const foldersMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (foldersMatch?.[1]) {
    return foldersMatch[1];
  }

  // Match ?id=<id> or &id=<id>
  try {
    const parsed = new URL(trimmed);
    const idParam = parsed.searchParams.get('id');
    if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
      return idParam;
    }
    return null;
  } catch {
    // Not a URL — check if raw folder ID
    if (/^[a-zA-Z0-9_-]{10,}$/.test(trimmed)) {
      return trimmed;
    }
    return null;
  }
}

/**
 * Strips common video extensions and normalizes underscores/hyphens into readable titles.
 */
export function cleanVideoTitle(filename: string): string {
  const withoutExt = filename.replace(/\.(mp4|mov|webm|mkv|m4v|avi|mpeg|mpg)$/i, '');
  const spaced = withoutExt.replace(/[_]+/g, ' ').replace(/\s*-\s*/g, ' — ').replace(/\s+/g, ' ').trim();
  if (!spaced) return 'Untitled film';

  // Preserve intentional casing if mixed/upper already exists, otherwise title-case words.
  const hasUppercase = /[A-Z]/.test(spaced);
  if (hasUppercase) {
    return spaced;
  }
  return spaced.replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Produces a normalized alphanumeric key to match Drive filenames against existing bundled portfolio items.
 */
export function normalizeMediaKey(name: string): string {
  return name
    .replace(/\.(mp4|mov|webm|mkv|m4v|avi|mpeg|mpg)$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

/**
 * Computes a clean aspect ratio label from Drive videoMediaMetadata.
 */
export function deriveAspectFromVideoMetadata(meta?: DriveVideoMediaMetadata): string {
  const width = Number(meta?.width ?? 0);
  const height = Number(meta?.height ?? 0);
  if (!width || !height) {
    return '16/9';
  }
  const ratio = width / height;
  if (ratio <= 0.65) return '9/16';
  if (ratio <= 0.88) return '4/5';
  if (ratio <= 1.15) return '1/1';
  if (ratio <= 1.48) return '4/3';
  if (ratio <= 1.66) return '16/10';
  return '16/9';
}

/**
 * Infers one of the 5 portfolio categories from subfolder name, filename, or aspect ratio.
 */
export function inferCategoryFromDriveMeta(
  fileName: string,
  folderName?: string,
  aspect?: string,
): CategoryId {
  const combined = `${folderName ?? ''} ${fileName}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ');

  if (/\b(fashion|runway|editorial|luxury|hoodie|garment|apparel|streetwear|couture|model|lookbook|hadez|eediot)\b/.test(combined)) {
    return 'fashion';
  }
  if (/\b(commercial|commercials|ad|ads|advert|brand|campaign|product|promo|spot|ecommerce|e commerce|healthcare|crane)\b/.test(combined)) {
    return 'commercials';
  }
  if (/\b(ugc|influencer|avatar|talking|presenter|spokesperson|testimonial|review|creator|elena|book)\b/.test(combined)) {
    return 'ugc';
  }
  if (/\b(story|storytelling|film|movie|cinema|cinematic|short|cartoon|animated|animation|narrative|scene|sequence|trailer)\b/.test(combined)) {
    return 'storytelling';
  }
  if (/\b(social|reel|reels|tiktok|vlog|lifestyle|wellness|gym|travel|vertical|shorts)\b/.test(combined)) {
    return 'social';
  }

  return aspect === '9/16' || aspect === '4/5' ? 'social' : 'storytelling';
}

/**
 * Upgrades Google Drive's default small thumbnail URL (`=s220`) to a sharper editorial frame (`=s800`).
 */
export function upgradeDriveThumbnailUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return url.replace(/=s\d+(-[a-z0-9-]+)?$/i, '=s800');
}

/**
 * Formats video duration in milliseconds to M:SS or H:MM:SS.
 */
export function formatDuration(durationMillis?: string | number): string | undefined {
  const ms = Number(durationMillis);
  if (!Number.isFinite(ms) || ms <= 0) return undefined;
  const totalSeconds = Math.max(1, Math.round(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Formats a file size in bytes into a concise human-readable string.
 */
export function formatFileSize(bytes?: number): string | undefined {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return undefined;
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Builds the official Google Drive embeddable preview URL for a video file.
 */
export function getDrivePreviewEmbedUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
}

/**
 * Converts a Google Drive video file object into a portfolio Project entry.
 */
export function mapDriveFileToProject(file: DriveVideoFile, folderName?: string): Project {
  const effectiveFolderName = file.folderName || folderName;
  const aspect = deriveAspectFromVideoMetadata(file.videoMediaMetadata);
  const category = inferCategoryFromDriveMeta(file.name, effectiveFolderName, aspect);
  const title = cleanVideoTitle(file.name);
  const poster = upgradeDriveThumbnailUrl(file.thumbnailLink);
  const durationLabel = formatDuration(file.videoMediaMetadata?.durationMillis);
  const fileSizeBytes = file.size ? Number(file.size) : undefined;
  const year = file.modifiedTime ? new Date(file.modifiedTime).getFullYear().toString() : undefined;

  const isPortrait = aspect === '9/16' || aspect === '4/5';
  const defaultDescription = file.lastModifiedLabel
    ? `Synced live from Google Drive · Updated ${file.lastModifiedLabel}.`
    : effectiveFolderName
      ? `Synced live from Google Drive (${effectiveFolderName}).`
      : 'Synced live from the connected Google Drive folder.';

  return {
    id: `gdrive-${file.id}`,
    title,
    category,
    type: 'video',
    aspect,
    layout: isPortrait ? 't' : 'h',
    description: file.description?.trim() || defaultDescription,
    poster,
    thumbnail: poster,
    year: year && /^\d{4}$/.test(year) ? year : undefined,
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
    source: 'google-drive',
    driveFileId: file.id,
    driveWebViewLink: file.webViewLink || `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`,
    driveFolderName: effectiveFolderName,
    durationLabel,
    modifiedTime: file.modifiedTime,
    lastModifiedLabel: file.lastModifiedLabel,
    fileSizeBytes: Number.isFinite(fileSizeBytes) ? fileSizeBytes : undefined,
  };
}

/**
 * Merges live Google Drive videos with the curated portfolio archive according to the chosen view mode.
 * - 'drive': returns only videos from the connected Google Drive folder.
 * - 'archive': returns only the bundled 24 curated portfolio films.
 * - 'combined': places newly added Google Drive videos first (skipping duplicates that already exist in
 *   the curated archive by normalized filename, title, or explicit alias) followed by the curated portfolio films.
 */
export function mergePortfolioProjects(
  baseProjects: Project[],
  driveProjects: Project[],
  sourceMode: PlaylistSourceMode,
): { projects: Project[]; newDriveCount: number } {
  if (sourceMode === 'archive' || driveProjects.length === 0) {
    return {
      projects: sourceMode === 'drive' ? [] : baseProjects,
      newDriveCount: 0,
    };
  }

  const archiveKeys = new Set<string>();
  for (const item of baseProjects) {
    archiveKeys.add(normalizeMediaKey(item.title));
    archiveKeys.add(normalizeMediaKey(item.id));
    if (item.video) {
      const filePart = item.video.split('/').pop() ?? '';
      if (filePart) {
        archiveKeys.add(normalizeMediaKey(filePart));
      }
    }
    if (item.driveAliases) {
      for (const alias of item.driveAliases) {
        archiveKeys.add(normalizeMediaKey(alias));
      }
    }
  }

  const newDriveProjects = driveProjects.filter(
    (driveItem) => !archiveKeys.has(normalizeMediaKey(driveItem.title)),
  );

  if (sourceMode === 'drive') {
    return {
      projects: driveProjects,
      newDriveCount: newDriveProjects.length,
    };
  }

  return {
    projects: [...newDriveProjects, ...baseProjects],
    newDriveCount: newDriveProjects.length,
  };
}

/**
 * Persists only non-sensitive UI preferences (selected folder ID/name, source filter, auto-sync toggle).
 * Access tokens are NEVER written to storage.
 */
export function readSavedDriveFolder(): SavedDriveFolder | null {
  if (typeof window === 'undefined') return DEFAULT_DRIVE_FOLDER;
  try {
    const raw = window.localStorage.getItem(FOLDER_STORAGE_KEY);
    if (!raw) return DEFAULT_DRIVE_FOLDER;
    if (raw === 'none') return null;
    const parsed = JSON.parse(raw) as Partial<SavedDriveFolder>;
    if (typeof parsed.id === 'string' && parsed.id.trim() && typeof parsed.name === 'string') {
      return { id: parsed.id.trim(), name: parsed.name.trim() || 'Connected folder' };
    }
    return DEFAULT_DRIVE_FOLDER;
  } catch {
    return DEFAULT_DRIVE_FOLDER;
  }
}

export function saveDriveFolderPreference(folder: SavedDriveFolder | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!folder) {
      window.localStorage.setItem(FOLDER_STORAGE_KEY, 'none');
    } else {
      window.localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(folder));
    }
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}

export function readPlaylistSourceMode(): PlaylistSourceMode {
  if (typeof window === 'undefined') return 'combined';
  try {
    const raw = window.localStorage.getItem(SOURCE_MODE_STORAGE_KEY);
    if (raw === 'combined' || raw === 'drive' || raw === 'archive') {
      return raw;
    }
    return 'combined';
  } catch {
    return 'combined';
  }
}

export function savePlaylistSourceMode(mode: PlaylistSourceMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOURCE_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage write errors.
  }
}

export function readAutoSyncEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(AUTO_SYNC_STORAGE_KEY);
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function saveAutoSyncEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTO_SYNC_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage write errors.
  }
}
