import {
  mapDriveFileToProject,
  type DriveVideoFile,
} from '../utils/googleDrive';
import type { Project } from '../data/projects';

const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3/files';

export interface DriveFolderItem {
  id: string;
  name: string;
  modifiedTime?: string;
  shared?: boolean;
  ownerName?: string;
}

export interface DriveFolderSyncResult {
  folder: DriveFolderItem;
  projects: Project[];
  subfoldersScanned: number;
  syncedAt: string;
}

export class DriveAuthExpiredError extends Error {
  constructor(message = 'Your Google Drive session expired. Please sign in again.') {
    super(message);
    this.name = 'DriveAuthExpiredError';
  }
}

function escapeDriveQueryValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function driveFetchJson<T>(url: string, accessToken: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    signal,
  });

  if (response.status === 401) {
    throw new DriveAuthExpiredError();
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = (await response.json()) as { error?: { message?: string } };
      detail = errBody?.error?.message ?? '';
    } catch {
      // Ignore JSON parse errors on error response
    }

    if (response.status === 403) {
      throw new Error(
        detail ||
          'Google Drive access was denied for this folder. Confirm the folder is shared with your signed-in Google account.',
      );
    }
    if (response.status === 404) {
      throw new Error(
        'That Google Drive folder could not be found. Check the folder link or verify it is shared with your signed-in account.',
      );
    }
    throw new Error(detail || `Google Drive request failed (${response.status}).`);
  }

  return (await response.json()) as T;
}

interface DriveFileListResponse<T> {
  files?: T[];
  nextPageToken?: string;
}

interface RawDriveFolder {
  id: string;
  name: string;
  mimeType?: string;
  modifiedTime?: string;
  shared?: boolean;
  owners?: Array<{ displayName?: string; emailAddress?: string }>;
}

/**
 * Lists folders either shared with the signed-in user or owned in their My Drive.
 */
export async function listDriveFolders(
  accessToken: string,
  view: 'shared' | 'my-drive',
  searchQuery = '',
  signal?: AbortSignal,
): Promise<DriveFolderItem[]> {
  const clauses = [
    "mimeType = 'application/vnd.google-apps.folder'",
    'trashed = false',
  ];

  if (view === 'shared') {
    clauses.push('sharedWithMe = true');
  } else {
    clauses.push("'me' in owners");
  }

  const trimmedSearch = searchQuery.trim();
  if (trimmedSearch) {
    clauses.push(`name contains '${escapeDriveQueryValue(trimmedSearch)}'`);
  }

  const params = new URLSearchParams({
    q: clauses.join(' and '),
    fields: 'files(id,name,modifiedTime,shared,owners(displayName,emailAddress))',
    orderBy: 'modifiedTime desc',
    pageSize: '40',
    includeItemsFromAllDrives: 'true',
    supportsAllDrives: 'true',
  });

  const data = await driveFetchJson<DriveFileListResponse<RawDriveFolder>>(
    `${DRIVE_API_BASE}?${params.toString()}`,
    accessToken,
    signal,
  );

  return (data.files ?? []).map((folder) => ({
    id: folder.id,
    name: folder.name,
    modifiedTime: folder.modifiedTime,
    shared: folder.shared,
    ownerName: folder.owners?.[0]?.displayName || folder.owners?.[0]?.emailAddress,
  }));
}

/**
 * Fetches and validates metadata for a single Google Drive folder by ID.
 */
export async function getDriveFolderMetadata(
  accessToken: string,
  folderId: string,
  signal?: AbortSignal,
): Promise<DriveFolderItem> {
  const params = new URLSearchParams({
    fields: 'id,name,mimeType,modifiedTime,shared,owners(displayName,emailAddress)',
    supportsAllDrives: 'true',
  });

  const raw = await driveFetchJson<RawDriveFolder>(
    `${DRIVE_API_BASE}/${encodeURIComponent(folderId)}?${params.toString()}`,
    accessToken,
    signal,
  );

  if (raw.mimeType && raw.mimeType !== 'application/vnd.google-apps.folder') {
    throw new Error('That link points to a single file rather than a Google Drive folder. Please paste a folder link.');
  }

  return {
    id: raw.id,
    name: raw.name || 'Connected folder',
    modifiedTime: raw.modifiedTime,
    shared: raw.shared,
    ownerName: raw.owners?.[0]?.displayName || raw.owners?.[0]?.emailAddress,
  };
}

async function listDirectVideosInFolder(
  accessToken: string,
  folderId: string,
  signal?: AbortSignal,
): Promise<DriveVideoFile[]> {
  const safeId = escapeDriveQueryValue(folderId);
  const collected: DriveVideoFile[] = [];
  let pageToken: string | undefined;
  let pageCount = 0;

  do {
    const params = new URLSearchParams({
      q: `'${safeId}' in parents and mimeType contains 'video/' and trashed = false`,
      fields:
        'nextPageToken,files(id,name,mimeType,size,modifiedTime,createdTime,thumbnailLink,webViewLink,description,videoMediaMetadata,parents)',
      orderBy: 'modifiedTime desc',
      pageSize: '100',
      includeItemsFromAllDrives: 'true',
      supportsAllDrives: 'true',
    });

    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const data = await driveFetchJson<DriveFileListResponse<DriveVideoFile>>(
      `${DRIVE_API_BASE}?${params.toString()}`,
      accessToken,
      signal,
    );

    if (data.files?.length) {
      collected.push(...data.files);
    }
    pageToken = data.nextPageToken;
    pageCount += 1;
  } while (pageToken && pageCount < 3);

  return collected;
}

async function listImmediateSubfolders(
  accessToken: string,
  folderId: string,
  signal?: AbortSignal,
): Promise<DriveFolderItem[]> {
  const safeId = escapeDriveQueryValue(folderId);
  const params = new URLSearchParams({
    q: `'${safeId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: 'files(id,name,modifiedTime)',
    orderBy: 'name asc',
    pageSize: '16',
    includeItemsFromAllDrives: 'true',
    supportsAllDrives: 'true',
  });

  const data = await driveFetchJson<DriveFileListResponse<RawDriveFolder>>(
    `${DRIVE_API_BASE}?${params.toString()}`,
    accessToken,
    signal,
  );

  return (data.files ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    modifiedTime: item.modifiedTime,
  }));
}

/**
 * Syncs all video files inside the chosen Google Drive folder AND its immediate subfolders
 * (e.g. category subfolders like Fashion, Commercials, UGC, Storytelling, Social).
 */
export async function syncDriveFolderVideos(
  accessToken: string,
  folderId: string,
  knownFolderName?: string,
  signal?: AbortSignal,
): Promise<DriveFolderSyncResult> {
  const [folderMeta, rootVideos, subfolders] = await Promise.all([
    getDriveFolderMetadata(accessToken, folderId, signal).catch((err) => {
      if (err instanceof DriveAuthExpiredError) throw err;
      if (knownFolderName) {
        return { id: folderId, name: knownFolderName } as DriveFolderItem;
      }
      throw err;
    }),
    listDirectVideosInFolder(accessToken, folderId, signal),
    listImmediateSubfolders(accessToken, folderId, signal),
  ]);

  const subfolderResults = await Promise.all(
    subfolders.slice(0, 12).map(async (subfolder) => {
      const videos = await listDirectVideosInFolder(accessToken, subfolder.id, signal);
      return videos.map((file) => mapDriveFileToProject(file, subfolder.name));
    }),
  );

  const rootProjects = rootVideos.map((file) => mapDriveFileToProject(file, folderMeta.name));
  const combined = [...rootProjects, ...subfolderResults.flat()];

  // Deduplicate by Drive file ID and sort newest first.
  const seen = new Set<string>();
  const uniqueProjects: Project[] = [];
  for (const project of combined) {
    if (!seen.has(project.id)) {
      seen.add(project.id);
      uniqueProjects.push(project);
    }
  }

  uniqueProjects.sort((a, b) => {
    const timeA = a.modifiedTime ? Date.parse(a.modifiedTime) : 0;
    const timeB = b.modifiedTime ? Date.parse(b.modifiedTime) : 0;
    return timeB - timeA;
  });

  return {
    folder: folderMeta,
    projects: uniqueProjects,
    subfoldersScanned: subfolders.length,
    syncedAt: new Date().toISOString(),
  };
}

/**
 * Downloads an authenticated Google Drive video stream into an in-memory Blob URL
 * for native HTML5 <video> playback without relying on third-party browser cookies.
 */
export async function fetchDriveVideoBlobUrl(
  accessToken: string,
  fileId: string,
  signal?: AbortSignal,
): Promise<string> {
  const response = await fetch(
    `${DRIVE_API_BASE}/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      signal,
    },
  );

  if (response.status === 401) {
    throw new DriveAuthExpiredError();
  }

  if (!response.ok) {
    throw new Error(`Could not stream video from Google Drive (${response.status}).`);
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
