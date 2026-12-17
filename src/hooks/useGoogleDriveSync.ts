import { useCallback, useEffect, useRef, useState } from 'react';
import type { Project } from '../data/projects';
import {
  DEFAULT_DRIVE_FOLDER,
  extractDriveFolderId,
  mapDriveFileToProject,
  readAutoSyncEnabled,
  readPlaylistSourceMode,
  readSavedDriveFolder,
  saveAutoSyncEnabled,
  saveDriveFolderPreference,
  savePlaylistSourceMode,
  type DriveVideoFile,
  type PlaylistSourceMode,
  type SavedDriveFolder,
} from '../utils/googleDrive';

interface PublicDriveFolderResponse {
  folder: {
    id: string;
    name: string;
  };
  files: DriveVideoFile[];
  subfoldersScanned: number;
  syncedAt: string;
  error?: string;
}

const AUTO_SYNC_INTERVAL_MS = 45_000;
const VISIBILITY_DEBOUNCE_MS = 15_000;

export function useGoogleDriveSync() {
  const [connectedFolder, setConnectedFolder] = useState<SavedDriveFolder>(
    () => readSavedDriveFolder() ?? DEFAULT_DRIVE_FOLDER,
  );
  const [driveProjects, setDriveProjects] = useState<Project[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [subfoldersScanned, setSubfoldersScanned] = useState(0);

  const [sourceMode, setSourceModeState] = useState<PlaylistSourceMode>(() =>
    readPlaylistSourceMode(),
  );
  const [autoSync, setAutoSyncState] = useState<boolean>(() => readAutoSyncEnabled());
  const [folderEditorOpen, setFolderEditorOpen] = useState(false);

  const lastSyncTimestampRef = useRef<number>(0);
  const syncAbortRef = useRef<AbortController | null>(null);

  const setSourceMode = useCallback((mode: PlaylistSourceMode) => {
    setSourceModeState(mode);
    savePlaylistSourceMode(mode);
  }, []);

  const setAutoSync = useCallback((enabled: boolean) => {
    setAutoSyncState(enabled);
    saveAutoSyncEnabled(enabled);
  }, []);

  const syncFolder = useCallback(
    async (
      folderId: string,
      options?: { silent?: boolean; forceRefresh?: boolean; closeEditorOnSuccess?: boolean },
    ): Promise<boolean> => {
      syncAbortRef.current?.abort();
      const controller = new AbortController();
      syncAbortRef.current = controller;

      if (!options?.silent) {
        setIsSyncing(true);
      }
      setSyncError(null);

      try {
        const params = new URLSearchParams({ folderId });
        if (options?.forceRefresh) {
          params.set('refresh', '1');
        }

        const response = await fetch(`/api/drive/public-folder?${params.toString()}`, {
          method: 'GET',
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
          },
        });

        const data = (await response.json().catch(() => null)) as PublicDriveFolderResponse | null;
        if (controller.signal.aborted) return false;

        if (!response.ok || !data || !Array.isArray(data.files)) {
          throw new Error(
            data?.error ||
              'Could not load videos from this Google Drive folder. Ensure the folder is shared with "Anyone with the link can view".',
          );
        }

        const saved: SavedDriveFolder = {
          id: data.folder.id,
          name: data.folder.name || DEFAULT_DRIVE_FOLDER.name,
        };
        const mapped = data.files.map((file) =>
          mapDriveFileToProject(file, file.folderName || saved.name),
        );

        setConnectedFolder(saved);
        saveDriveFolderPreference(saved);
        setDriveProjects(mapped);
        setSubfoldersScanned(data.subfoldersScanned || 0);
        setLastSyncedAt(data.syncedAt);
        lastSyncTimestampRef.current = Date.now();

        if (options?.closeEditorOnSuccess) {
          setFolderEditorOpen(false);
        }
        return true;
      } catch (error) {
        if (controller.signal.aborted) return false;
        setSyncError(
          error instanceof Error
            ? error.message
            : 'Unable to sync videos from Google Drive right now.',
        );
        return false;
      } finally {
        if (!controller.signal.aborted) {
          setIsSyncing(false);
          setIsInitialLoading(false);
        }
      }
    },
    [],
  );

  // Immediately sync on initial page load without requiring any sign-in.
  useEffect(() => {
    void syncFolder(connectedFolder.id);
    return () => {
      syncAbortRef.current?.abort();
    };
    // Run once on mount for the initial saved/default folder.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Automatic background polling + tab refocus sync so Drive uploads go live automatically.
  useEffect(() => {
    if (!autoSync) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void syncFolder(connectedFolder.id, { silent: true, forceRefresh: true });
      }
    }, AUTO_SYNC_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastSyncTimestampRef.current >= VISIBILITY_DEBOUNCE_MS
      ) {
        void syncFolder(connectedFolder.id, { silent: true, forceRefresh: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoSync, connectedFolder.id, syncFolder]);

  const refreshNow = useCallback(async () => {
    await syncFolder(connectedFolder.id, { forceRefresh: true });
  }, [connectedFolder.id, syncFolder]);

  const connectFolderByLink = useCallback(
    async (rawLink: string): Promise<{ ok: boolean; error?: string }> => {
      const folderId = extractDriveFolderId(rawLink);
      if (!folderId) {
        return {
          ok: false,
          error:
            'Paste a valid public Google Drive folder URL (drive.google.com/drive/folders/...) or folder ID.',
        };
      }

      const ok = await syncFolder(folderId, {
        forceRefresh: true,
        closeEditorOnSuccess: true,
      });
      return ok ? { ok: true } : { ok: false };
    },
    [syncFolder],
  );

  const resetToDefaultFolder = useCallback(async () => {
    await syncFolder(DEFAULT_DRIVE_FOLDER.id, {
      forceRefresh: true,
      closeEditorOnSuccess: true,
    });
  }, [syncFolder]);

  return {
    connectedFolder,
    driveProjects,
    isInitialLoading,
    isSyncing,
    syncError,
    lastSyncedAt,
    subfoldersScanned,
    sourceMode,
    setSourceMode,
    autoSync,
    setAutoSync,
    folderEditorOpen,
    openFolderEditor: () => setFolderEditorOpen(true),
    closeFolderEditor: () => setFolderEditorOpen(false),
    toggleFolderEditor: () => setFolderEditorOpen((open) => !open),
    refreshNow,
    connectFolderByLink,
    resetToDefaultFolder,
  };
}

export type GoogleDriveSyncState = ReturnType<typeof useGoogleDriveSync>;
