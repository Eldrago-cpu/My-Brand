import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { Project } from '../data/projects';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../services/googleAuth';
import {
  DriveAuthExpiredError,
  listDriveFolders,
  syncDriveFolderVideos,
  type DriveFolderItem,
} from '../services/googleDriveApi';
import {
  extractDriveFolderId,
  readAutoSyncEnabled,
  readPlaylistSourceMode,
  readSavedDriveFolder,
  saveAutoSyncEnabled,
  saveDriveFolderPreference,
  savePlaylistSourceMode,
  type PlaylistSourceMode,
  type SavedDriveFolder,
} from '../utils/googleDrive';

export type DriveFolderTab = 'shared' | 'my-drive';

const AUTO_SYNC_INTERVAL_MS = 60_000;
const VISIBILITY_DEBOUNCE_MS = 15_000;

export function useGoogleDriveSync() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [connectedFolder, setConnectedFolder] = useState<SavedDriveFolder | null>(() =>
    readSavedDriveFolder(),
  );
  const [driveProjects, setDriveProjects] = useState<Project[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [subfoldersScanned, setSubfoldersScanned] = useState(0);

  const [sourceMode, setSourceModeState] = useState<PlaylistSourceMode>(() =>
    readPlaylistSourceMode(),
  );
  const [autoSync, setAutoSyncState] = useState<boolean>(() => readAutoSyncEnabled());

  const [folderBrowserOpen, setFolderBrowserOpen] = useState(false);
  const [folderTab, setFolderTab] = useState<DriveFolderTab>('shared');
  const [folderSearch, setFolderSearch] = useState('');
  const [folders, setFolders] = useState<DriveFolderItem[]>([]);
  const [isLoadingFolders, setIsLoadingFolders] = useState(false);
  const [foldersError, setFoldersError] = useState<string | null>(null);

  const lastSyncTimestampRef = useRef<number>(0);
  const syncAbortRef = useRef<AbortController | null>(null);
  const foldersAbortRef = useRef<AbortController | null>(null);

  const handleAuthExpired = useCallback((message?: string) => {
    clearAccessToken();
    setAccessToken(null);
    setNeedsAuth(true);
    setIsSyncing(false);
    setIsLoadingFolders(false);
    setAuthNotice(
      message || 'Your Google Drive session expired. Sign in again to keep syncing your folder.',
    );
  }, []);

  const setSourceMode = useCallback((mode: PlaylistSourceMode) => {
    setSourceModeState(mode);
    savePlaylistSourceMode(mode);
  }, []);

  const setAutoSync = useCallback((enabled: boolean) => {
    setAutoSyncState(enabled);
    saveAutoSyncEnabled(enabled);
  }, []);

  const loadFolders = useCallback(
    async (
      tab: DriveFolderTab,
      search: string,
      tokenOverride?: string | null,
    ) => {
      const activeToken = tokenOverride ?? accessToken;
      if (!activeToken) return;

      foldersAbortRef.current?.abort();
      const controller = new AbortController();
      foldersAbortRef.current = controller;

      setIsLoadingFolders(true);
      setFoldersError(null);
      try {
        const items = await listDriveFolders(activeToken, tab, search, controller.signal);
        if (!controller.signal.aborted) {
          setFolders(items);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DriveAuthExpiredError) {
          handleAuthExpired(error.message);
          return;
        }
        setFoldersError(
          error instanceof Error ? error.message : 'Unable to load Google Drive folders.',
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingFolders(false);
        }
      }
    },
    [accessToken, handleAuthExpired],
  );

  const syncFolder = useCallback(
    async (
      folderId: string,
      knownFolderName?: string,
      tokenOverride?: string | null,
      options?: { silent?: boolean; closeBrowserOnSuccess?: boolean },
    ): Promise<boolean> => {
      const activeToken = tokenOverride ?? accessToken;
      if (!activeToken) {
        handleAuthExpired();
        return false;
      }

      syncAbortRef.current?.abort();
      const controller = new AbortController();
      syncAbortRef.current = controller;

      if (!options?.silent) {
        setIsSyncing(true);
      }
      setSyncError(null);

      try {
        const result = await syncDriveFolderVideos(
          activeToken,
          folderId,
          knownFolderName,
          controller.signal,
        );
        if (controller.signal.aborted) return false;

        const saved: SavedDriveFolder = {
          id: result.folder.id,
          name: result.folder.name,
        };
        setConnectedFolder(saved);
        saveDriveFolderPreference(saved);
        setDriveProjects(result.projects);
        setSubfoldersScanned(result.subfoldersScanned);
        setLastSyncedAt(result.syncedAt);
        lastSyncTimestampRef.current = Date.now();

        if (options?.closeBrowserOnSuccess) {
          setFolderBrowserOpen(false);
        }
        return true;
      } catch (error) {
        if (controller.signal.aborted) return false;
        if (error instanceof DriveAuthExpiredError) {
          handleAuthExpired(error.message);
          return false;
        }
        setSyncError(
          error instanceof Error ? error.message : 'Could not sync videos from Google Drive.',
        );
        return false;
      } finally {
        if (!controller.signal.aborted) {
          setIsSyncing(false);
        }
      }
    },
    [accessToken, handleAuthExpired],
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      },
    );
    return () => {
      unsubscribe();
      syncAbortRef.current?.abort();
      foldersAbortRef.current?.abort();
    };
  }, []);

  const handleSignIn = useCallback(async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setSyncError(null);

    try {
      const result = await googleSignIn();
      if (!result) return;

      setUser(result.user);
      setAccessToken(result.accessToken);
      setNeedsAuth(false);

      if (connectedFolder) {
        await syncFolder(connectedFolder.id, connectedFolder.name, result.accessToken, {
          closeBrowserOnSuccess: true,
        });
      } else {
        setFolderBrowserOpen(true);
        await loadFolders('shared', '', result.accessToken);
      }
    } catch (error) {
      const errCode = (error as { code?: string })?.code;
      if (errCode === 'auth/popup-closed-by-user' || errCode === 'auth/cancelled-popup-request') {
        setAuthNotice('Sign-in was cancelled. Click Sign in with Google whenever you are ready.');
      } else if (errCode === 'auth/popup-blocked') {
        setAuthNotice('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else {
        setAuthNotice(
          error instanceof Error
            ? error.message
            : 'Could not complete Google sign-in. Please try again.',
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  }, [connectedFolder, loadFolders, syncFolder]);

  const handleSignOut = useCallback(async () => {
    syncAbortRef.current?.abort();
    foldersAbortRef.current?.abort();
    await logout();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setDriveProjects([]);
    setFolders([]);
    setLastSyncedAt(null);
    setSyncError(null);
    setFoldersError(null);
    setFolderBrowserOpen(false);
    setAuthNotice(null);
  }, []);

  const openFolderBrowser = useCallback(() => {
    setFolderBrowserOpen(true);
    if (accessToken) {
      void loadFolders(folderTab, folderSearch, accessToken);
    }
  }, [accessToken, folderSearch, folderTab, loadFolders]);

  const closeFolderBrowser = useCallback(() => {
    setFolderBrowserOpen(false);
  }, []);

  const selectFolderTab = useCallback(
    (tab: DriveFolderTab) => {
      setFolderTab(tab);
      if (accessToken) {
        void loadFolders(tab, folderSearch, accessToken);
      }
    },
    [accessToken, folderSearch, loadFolders],
  );

  const searchFolders = useCallback(
    (query: string) => {
      setFolderSearch(query);
      if (accessToken) {
        void loadFolders(folderTab, query, accessToken);
      }
    },
    [accessToken, folderTab, loadFolders],
  );

  const selectFolder = useCallback(
    async (folder: DriveFolderItem) => {
      await syncFolder(folder.id, folder.name, accessToken, {
        closeBrowserOnSuccess: true,
      });
    },
    [accessToken, syncFolder],
  );

  const connectFolderByLink = useCallback(
    async (rawLink: string): Promise<{ ok: boolean; error?: string }> => {
      const folderId = extractDriveFolderId(rawLink);
      if (!folderId) {
        return {
          ok: false,
          error: 'Paste a valid Google Drive folder URL (for example, drive.google.com/drive/folders/...) or folder ID.',
        };
      }

      const ok = await syncFolder(folderId, undefined, accessToken, {
        closeBrowserOnSuccess: true,
      });
      return ok ? { ok: true } : { ok: false };
    },
    [accessToken, syncFolder],
  );

  const refreshNow = useCallback(async () => {
    if (!connectedFolder) return;
    await syncFolder(connectedFolder.id, connectedFolder.name, accessToken);
  }, [accessToken, connectedFolder, syncFolder]);

  const disconnectFolder = useCallback(() => {
    syncAbortRef.current?.abort();
    setConnectedFolder(null);
    saveDriveFolderPreference(null);
    setDriveProjects([]);
    setLastSyncedAt(null);
    setSubfoldersScanned(0);
    setSyncError(null);
    setFolderBrowserOpen(true);
    if (accessToken) {
      void loadFolders(folderTab, folderSearch, accessToken);
    }
  }, [accessToken, folderSearch, folderTab, loadFolders]);

  // Automatic background refresh while signed in with a connected folder.
  useEffect(() => {
    if (needsAuth || !accessToken || !connectedFolder || !autoSync) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void syncFolder(connectedFolder.id, connectedFolder.name, accessToken, { silent: true });
      }
    }, AUTO_SYNC_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastSyncTimestampRef.current >= VISIBILITY_DEBOUNCE_MS
      ) {
        void syncFolder(connectedFolder.id, connectedFolder.name, accessToken, { silent: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [needsAuth, accessToken, connectedFolder, autoSync, syncFolder]);

  return {
    isCheckingAuth,
    needsAuth,
    user,
    accessToken,
    isSigningIn,
    authNotice,
    connectedFolder,
    driveProjects,
    isSyncing,
    syncError,
    lastSyncedAt,
    subfoldersScanned,
    sourceMode,
    setSourceMode,
    autoSync,
    setAutoSync,
    folderBrowserOpen,
    openFolderBrowser,
    closeFolderBrowser,
    folderTab,
    selectFolderTab,
    folderSearch,
    searchFolders,
    folders,
    isLoadingFolders,
    foldersError,
    handleSignIn,
    handleSignOut,
    handleAuthExpired,
    selectFolder,
    connectFolderByLink,
    refreshNow,
    disconnectFolder,
  };
}

export type GoogleDriveSyncState = ReturnType<typeof useGoogleDriveSync>;
