import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  ExternalLink,
  Folder,
  FolderOpen,
  Link2,
  LogOut,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type { GoogleDriveSyncState } from '../hooks/useGoogleDriveSync';
import {
  DEFAULT_DRIVE_FOLDER,
  getDriveFolderUrl,
  type PlaylistSourceMode,
} from '../utils/googleDrive';
import { GoogleSignInButton } from './GoogleSignInButton';

interface DriveSyncPanelProps {
  sync: GoogleDriveSyncState;
  newDriveCount: number;
  archiveCount: number;
}

function formatSyncTime(iso: string | null): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

function formatFolderDate(iso?: string): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

export function DriveSyncPanel({
  sync,
  newDriveCount,
  archiveCount,
}: DriveSyncPanelProps) {
  const [linkInput, setLinkInput] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(sync.folderSearch);

  const formattedTime = formatSyncTime(sync.lastSyncedAt);

  const handleLinkSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLinkError(null);
    const result = await sync.connectFolderByLink(linkInput);
    if (result.ok) {
      setLinkInput('');
    } else if (result.error) {
      setLinkError(result.error);
    }
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    sync.searchFolders(searchInput);
  };

  const sourceOptions: Array<{ id: PlaylistSourceMode; label: string; count: number }> = [
    {
      id: 'combined',
      label: 'All films',
      count: archiveCount + newDriveCount,
    },
    {
      id: 'drive',
      label: 'Google Drive folder',
      count: sync.driveProjects.length,
    },
    {
      id: 'archive',
      label: 'Curated archive',
      count: archiveCount,
    },
  ];

  return (
    <section
      aria-label="Google Drive playlist sync"
      data-testid="drive-sync-panel"
      className="mt-10 border border-[var(--line)] bg-[var(--surface)]"
    >
      {/* Checking Auth State */}
      {sync.isCheckingAuth && (
        <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
          <div className="space-y-2 w-full max-w-[420px]">
            <div className="h-5 w-48 bg-[var(--surface-sky)] animate-pulse" />
            <div className="h-4 w-72 bg-[var(--surface-sky)] animate-pulse" />
          </div>
          <div className="h-11 w-44 bg-[var(--surface-sky)] animate-pulse shrink-0" />
        </div>
      )}

      {/* Signed-Out Connect Panel */}
      {!sync.isCheckingAuth && sync.needsAuth && (
        <div className="px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0 max-w-[68ch]">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] font-medium text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                  <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Google Drive</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>Read-only folder sync</span>
              </div>

              <div className="mt-1 flex flex-col sm:flex-row sm:items-baseline gap-x-3 gap-y-1">
                <h3 className="font-serif text-[1.35rem] sm:text-[1.5rem] leading-[1.15] text-[var(--text)] shrink-0">
                  {sync.connectedFolder
                    ? sync.connectedFolder.name
                    : 'Connect shared Drive folder'}
                </h3>
                <p className="text-[0.875rem] leading-[1.5] text-[var(--text-muted)]">
                  {sync.connectedFolder
                    ? 'Sign in with Google to load its videos and sync new uploads automatically.'
                    : 'Sign in with Google to browse shared folders and sync new uploads automatically.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {sync.connectedFolder && (
                <a
                  href={getDriveFolderUrl(sync.connectedFolder.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2 text-[0.875rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span>Open folder</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <GoogleSignInButton
                onClick={sync.handleSignIn}
                loading={sync.isSigningIn}
                label="Sign in with Google"
              />
            </div>
          </div>

          {sync.authNotice && (
            <div
              role="alert"
              className="mt-3.5 flex items-start gap-2.5 border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[0.875rem] text-[var(--text)]"
            >
              <AlertCircle
                className="h-4 w-4 text-[var(--mark)] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span>{sync.authNotice}</span>
            </div>
          )}
        </div>
      )}

      {/* Signed-In Workspace Bar */}
      {!sync.isCheckingAuth && !sync.needsAuth && (
        <div>
          <div className="p-5 sm:p-6 lg:px-7">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] font-medium text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                    <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Google Drive connected</span>
                  </span>
                  {sync.user?.email && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[260px]">{sync.user.email}</span>
                    </>
                  )}
                  {sync.connectedFolder && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {sync.driveProjects.length}{' '}
                        {sync.driveProjects.length === 1 ? 'video' : 'videos'} in folder
                      </span>
                    </>
                  )}
                  {formattedTime && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Updated {formattedTime}</span>
                    </>
                  )}
                </div>

                <h3 className="mt-1.5 font-serif text-[1.5rem] sm:text-[1.75rem] leading-[1.12] text-[var(--text)] truncate">
                  {sync.connectedFolder
                    ? sync.connectedFolder.name
                    : 'Select your shared video folder'}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {sync.connectedFolder && (
                  <button
                    type="button"
                    onClick={() => void sync.refreshNow()}
                    disabled={sync.isSyncing}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--line-ui)] bg-[var(--bg)] px-4 py-2 text-[0.875rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${sync.isSyncing ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{sync.isSyncing ? 'Syncing…' : 'Sync now'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={
                    sync.folderBrowserOpen ? sync.closeFolderBrowser : sync.openFolderBrowser
                  }
                  aria-expanded={sync.folderBrowserOpen}
                  className={`inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-[0.875rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    sync.folderBrowserOpen
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--surface)]'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--line-ui)]'
                  }`}
                >
                  <Folder className="h-4 w-4" aria-hidden="true" />
                  <span>{sync.connectedFolder ? 'Change folder' : 'Browse folders'}</span>
                </button>

                {sync.connectedFolder && (
                  <button
                    type="button"
                    aria-pressed={sync.autoSync}
                    onClick={() => sync.setAutoSync(!sync.autoSync)}
                    className={`inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-[0.875rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      sync.autoSync
                        ? 'border-[var(--line-ui)] bg-[var(--surface-sky)] text-[var(--text)]'
                        : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    <span>Auto-sync: {sync.autoSync ? 'On' : 'Off'}</span>
                  </button>
                )}

                {sync.connectedFolder && (
                  <a
                    href={getDriveFolderUrl(sync.connectedFolder.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[0.875rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>Open folder</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => void sync.handleSignOut()}
                  aria-label="Sign out of Google Drive"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[0.875rem] font-medium text-[var(--text-muted)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[var(--mark)] hover:text-[var(--mark)]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>

            {/* Source View Switcher when a Drive folder is connected */}
            {sync.connectedFolder && (
              <div className="mt-5 pt-4 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div
                  role="group"
                  aria-label="Choose playlist video source"
                  className="inline-flex flex-wrap items-center gap-1 border border-[var(--line)] bg-[var(--bg)] p-1 self-start"
                >
                  {sourceOptions.map((option) => {
                    const active = sync.sourceMode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => sync.setSourceMode(option.id)}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                          active
                            ? 'bg-[var(--text)] text-[var(--surface)]'
                            : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <span>{option.label}</span>
                        <span className="tabular-nums opacity-80">{option.count}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[0.8125rem] text-[var(--text-muted)]">
                  {sync.subfoldersScanned > 0
                    ? `Scanning folder and ${sync.subfoldersScanned} ${sync.subfoldersScanned === 1 ? 'subfolder' : 'subfolders'} automatically.`
                    : 'New videos uploaded to this Drive folder appear here automatically.'}
                </p>
              </div>
            )}

            {/* Loading Skeleton during initial folder sync */}
            {sync.isSyncing && sync.driveProjects.length === 0 && (
              <div
                aria-busy="true"
                aria-label="Loading videos from Google Drive"
                className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4"
              >
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3"
                  >
                    <div className="h-24 w-full bg-[var(--surface-sky)] animate-pulse" />
                    <div className="h-4 w-2/3 bg-[var(--surface-sky)] animate-pulse" />
                    <div className="h-3.5 w-1/2 bg-[var(--surface-sky)] animate-pulse" />
                  </div>
                ))}
              </div>
            )}

            {/* Sync Error Banner */}
            {sync.syncError && (
              <div
                role="alert"
                className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[0.875rem] text-[var(--text)]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="h-4 w-4 text-[var(--mark)] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{sync.syncError}</span>
                </div>
                {sync.connectedFolder && (
                  <button
                    type="button"
                    onClick={() => void sync.refreshNow()}
                    className="inline-flex min-h-[40px] items-center justify-center border border-[var(--line-ui)] bg-[var(--surface)] px-3.5 py-1.5 text-[0.8125rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    Retry sync
                  </button>
                )}
              </div>
            )}

            {/* Real Empty State when connected folder has 0 video files */}
            {sync.connectedFolder &&
              !sync.isSyncing &&
              !sync.syncError &&
              sync.driveProjects.length === 0 && (
                <div className="mt-4 border border-[var(--line)] bg-[var(--bg)] px-4 py-4 text-[0.875rem] text-[var(--text-muted)]">
                  No video files were found in{' '}
                  <span className="font-medium text-[var(--text)]">
                    “{sync.connectedFolder.name}”
                  </span>{' '}
                  yet. Upload an MP4 or MOV video to this Google Drive folder and click{' '}
                  <span className="font-medium text-[var(--text)]">Sync now</span>.
                </div>
              )}
          </div>

          {/* Expandable Google Drive Folder Picker */}
          {sync.folderBrowserOpen && (
            <div
              data-testid="drive-folder-browser"
              className="border-t border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6 lg:px-7 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-serif text-[1.35rem] leading-tight text-[var(--text)]">
                    Choose a Google Drive folder
                  </h4>
                  <p className="mt-1 text-[0.875rem] text-[var(--text-muted)]">
                    Pick a folder from Shared with me or My Drive, or paste a Google Drive folder
                    link below.
                  </p>
                </div>

                {sync.connectedFolder && (
                  <button
                    type="button"
                    onClick={sync.closeFolderBrowser}
                    aria-label="Close folder picker"
                    className="inline-flex min-h-[40px] items-center gap-1.5 self-start sm:self-auto border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[0.8125rem] font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    <span>Close</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Paste Folder Link Form */}
              <form
                onSubmit={handleLinkSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
              >
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="drive-folder-link"
                    className="block text-[0.8125rem] font-medium text-[var(--text-muted)]"
                  >
                    Paste Google Drive folder link or ID
                  </label>
                  <div className="relative mt-1.5">
                    <Link2
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      id="drive-folder-link"
                      type="text"
                      value={linkInput}
                      onChange={(event) => {
                        setLinkInput(event.target.value);
                        if (linkError) setLinkError(null);
                      }}
                      placeholder="https://drive.google.com/drive/folders/..."
                      className="w-full min-h-[44px] border border-[var(--line-ui)] bg-[var(--surface)] pl-10 pr-4 py-2 text-[0.9375rem] text-[var(--text)] placeholder:text-[var(--text-muted)]/70"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={sync.isSyncing}
                  className="inline-flex min-h-[44px] items-center justify-center bg-[var(--accent)] px-5 py-2 text-[0.875rem] font-medium text-[var(--surface)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  Connect link
                </button>
              </form>

              {linkError && (
                <p role="alert" className="text-[0.875rem] text-[var(--mark)]">
                  {linkError}
                </p>
              )}

              {/* Shared With Me / My Drive Tabs + Search */}
              <div className="pt-4 border-t border-[var(--line)]">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Google Drive folder source"
                    className="inline-flex items-center border border-[var(--line)] bg-[var(--surface)] p-1 self-start"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={sync.folderTab === 'shared'}
                      onClick={() => sync.selectFolderTab('shared')}
                      className={`min-h-[40px] px-3.5 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                        sync.folderTab === 'shared'
                          ? 'bg-[var(--accent)] text-[var(--surface)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      Shared with me
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={sync.folderTab === 'my-drive'}
                      onClick={() => sync.selectFolderTab('my-drive')}
                      className={`min-h-[40px] px-3.5 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                        sync.folderTab === 'my-drive'
                          ? 'bg-[var(--accent)] text-[var(--surface)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      My Drive
                    </button>
                  </div>

                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex items-center gap-2 w-full md:w-auto md:min-w-[300px]"
                  >
                    <label htmlFor="drive-folder-search" className="sr-only">
                      Search Google Drive folders
                    </label>
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        id="drive-folder-search"
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="Filter folders by name"
                        className="w-full min-h-[44px] border border-[var(--line)] bg-[var(--surface)] pl-9 pr-3 py-2 text-[0.875rem] text-[var(--text)] placeholder:text-[var(--text-muted)]/70"
                      />
                    </div>
                    <button
                      type="submit"
                      className="min-h-[44px] border border-[var(--line-ui)] bg-[var(--surface)] px-4 py-2 text-[0.8125rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      Search
                    </button>
                  </form>
                </div>

                {/* Folder List States */}
                <div className="mt-4">
                  {sync.isLoadingFolders && (
                    <div
                      aria-busy="true"
                      aria-label="Loading Google Drive folders"
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                    >
                      {[0, 1, 2].map((idx) => (
                        <div
                          key={idx}
                          className="border border-[var(--line)] bg-[var(--surface)] p-4 space-y-2"
                        >
                          <div className="h-4 w-3/4 bg-[var(--surface-sky)] animate-pulse" />
                          <div className="h-3.5 w-1/2 bg-[var(--surface-sky)] animate-pulse" />
                        </div>
                      ))}
                    </div>
                  )}

                  {!sync.isLoadingFolders && sync.foldersError && (
                    <div
                      role="alert"
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[var(--line)] bg-[var(--surface)] p-4 text-[0.875rem] text-[var(--text)]"
                    >
                      <span>{sync.foldersError}</span>
                      <button
                        type="button"
                        onClick={() => sync.selectFolderTab(sync.folderTab)}
                        className="min-h-[40px] border border-[var(--line-ui)] px-3.5 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap shrink-0 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {!sync.isLoadingFolders &&
                    !sync.foldersError &&
                    sync.folders.length === 0 && (
                      <div className="border border-[var(--line)] bg-[var(--surface)] p-5 text-[0.875rem] text-[var(--text-muted)]">
                        {sync.folderTab === 'shared'
                          ? 'No shared folders found for this account yet. You can also paste the shared folder link above or switch to My Drive.'
                          : 'No folders found in My Drive matching this filter.'}
                      </div>
                    )}

                  {!sync.isLoadingFolders &&
                    !sync.foldersError &&
                    sync.folders.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {sync.folders.map((folder) => {
                          const isSelected = sync.connectedFolder?.id === folder.id;
                          const dateLabel = formatFolderDate(folder.modifiedTime);
                          return (
                            <button
                              key={folder.id}
                              type="button"
                              onClick={() => void sync.selectFolder(folder)}
                              disabled={sync.isSyncing}
                              className={`group flex items-start justify-between gap-3 border p-4 text-left transition-colors duration-150 ${
                                isSelected
                                  ? 'border-[var(--accent)] bg-[var(--surface-sky)]'
                                  : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-ui)]'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <Folder
                                    className={`h-4 w-4 shrink-0 ${
                                      isSelected
                                        ? 'text-[var(--accent)]'
                                        : 'text-[var(--text-muted)] group-hover:text-[var(--accent)]'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span className="font-medium text-[0.9375rem] text-[var(--text)] truncate">
                                    {folder.name}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-[0.8125rem] text-[var(--text-muted)] truncate">
                                  {folder.ownerName
                                    ? `${folder.ownerName}${dateLabel ? ` · ${dateLabel}` : ''}`
                                    : dateLabel || 'Google Drive folder'}
                                </p>
                              </div>

                              {isSelected && (
                                <Check
                                  className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5"
                                  aria-label="Connected folder"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
                  {sync.connectedFolder?.id !== DEFAULT_DRIVE_FOLDER.id ? (
                    <button
                      type="button"
                      onClick={() => void sync.selectFolder(DEFAULT_DRIVE_FOLDER)}
                      className="min-h-[40px] px-2 text-[0.8125rem] font-medium text-[var(--accent)] hover:underline"
                    >
                      Use default shared folder
                    </button>
                  ) : (
                    <span />
                  )}

                  {sync.connectedFolder && (
                    <button
                      type="button"
                      onClick={sync.disconnectFolder}
                      className="min-h-[40px] px-2 text-[0.8125rem] font-medium text-[var(--text-muted)] hover:text-[var(--mark)]"
                    >
                      Disconnect current folder
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
