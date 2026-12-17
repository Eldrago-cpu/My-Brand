import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ExternalLink,
  FolderOpen,
  Link2,
  RefreshCw,
  X,
} from 'lucide-react';
import type { GoogleDriveSyncState } from '../hooks/useGoogleDriveSync';
import {
  DEFAULT_DRIVE_FOLDER,
  getDriveFolderUrl,
  type PlaylistSourceMode,
} from '../utils/googleDrive';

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

export function DriveSyncPanel({
  sync,
  newDriveCount,
  archiveCount,
}: DriveSyncPanelProps) {
  const [linkInput, setLinkInput] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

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
      aria-label="Live Google Drive playlist sync"
      data-testid="drive-sync-panel"
      className="mt-10 border border-[var(--line)] bg-[var(--surface)]"
    >
      <div className="p-5 sm:p-6 lg:px-7">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] font-medium text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Live Google Drive folder</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {sync.isInitialLoading
                  ? 'Checking folder…'
                  : `${sync.driveProjects.length} ${sync.driveProjects.length === 1 ? 'video' : 'videos'} in Drive`}
              </span>
              {!sync.isInitialLoading && newDriveCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--text)] tabular-nums">
                    {newDriveCount} new integrated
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

            <h3 className="mt-1.5 font-serif text-[1.45rem] sm:text-[1.7rem] leading-[1.15] text-[var(--text)] break-words">
              {sync.connectedFolder.name}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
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

            <button
              type="button"
              onClick={sync.toggleFolderEditor}
              aria-expanded={sync.folderEditorOpen}
              className={`inline-flex min-h-[44px] items-center gap-2 border px-3.5 py-2 text-[0.875rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                sync.folderEditorOpen
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--surface)]'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--line-ui)]'
              }`}
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span>Change folder</span>
            </button>

            <a
              href={getDriveFolderUrl(sync.connectedFolder.id)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[0.875rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>Open folder</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Source Switcher + Live Sync Explanation */}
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
              ? `Auto-updating live from this folder and ${sync.subfoldersScanned} ${sync.subfoldersScanned === 1 ? 'subfolder' : 'subfolders'} — no sign-in needed.`
              : 'Drop or remove videos in this public Google Drive folder to update this page live — no sign-in needed.'}
          </p>
        </div>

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
            <button
              type="button"
              onClick={() => void sync.refreshNow()}
              className="inline-flex min-h-[40px] items-center justify-center border border-[var(--line-ui)] bg-[var(--surface)] px-3.5 py-1.5 text-[0.8125rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Retry sync
            </button>
          </div>
        )}
      </div>

      {/* Expandable Public Folder Link Switcher */}
      {sync.folderEditorOpen && (
        <div
          data-testid="drive-folder-editor"
          className="border-t border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6 lg:px-7 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h4 className="font-serif text-[1.25rem] leading-tight text-[var(--text)]">
                Switch public Google Drive folder
              </h4>
              <p className="mt-1 text-[0.875rem] text-[var(--text-muted)]">
                Paste any Google Drive folder link shared with “Anyone with the link can view”.
              </p>
            </div>
            <button
              type="button"
              onClick={sync.closeFolderEditor}
              aria-label="Close folder switcher"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[0.8125rem] font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <span>Close</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <form
            onSubmit={handleLinkSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <div className="flex-1 min-w-0">
              <label
                htmlFor="drive-folder-link"
                className="block text-[0.8125rem] font-medium text-[var(--text-muted)]"
              >
                Google Drive folder URL or ID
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
              Connect folder
            </button>
          </form>

          {linkError && (
            <p role="alert" className="text-[0.875rem] text-[var(--mark)]">
              {linkError}
            </p>
          )}

          {sync.connectedFolder.id !== DEFAULT_DRIVE_FOLDER.id && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => void sync.resetToDefaultFolder()}
                className="min-h-[40px] text-[0.8125rem] font-medium text-[var(--accent)] hover:underline"
              >
                Restore default folder ({DEFAULT_DRIVE_FOLDER.name})
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
