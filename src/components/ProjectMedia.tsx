import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Loader2, Play, RotateCcw } from 'lucide-react';
import type { Project } from '../data/projects';
import { formatAspectLabel, isPortraitAspect } from '../utils/portfolio';
import {
  DIRECT_STREAM_MAX_BYTES,
  getDrivePreviewEmbedUrl,
} from '../utils/googleDrive';
import {
  DriveAuthExpiredError,
  fetchDriveVideoBlobUrl,
} from '../services/googleDriveApi';
import { useReducedMotion } from '../hooks/useReducedMotion';

// Coordinate desktop hover previews so at most one card video plays at a time.
let activePreviewVideo: HTMLVideoElement | null = null;

function registerActivePreview(video: HTMLVideoElement) {
  if (activePreviewVideo && activePreviewVideo !== video) {
    activePreviewVideo.pause();
  }
  activePreviewVideo = video;
}

interface ProjectMediaProps {
  project: Project;
  mode: 'card' | 'case-study';
  isPreviewActive?: boolean;
  categoryLabel?: string;
  aspectOverride?: string;
  driveAccessToken?: string | null;
  onDriveAuthExpired?: (message?: string) => void;
}

export function ProjectMedia({
  project,
  mode,
  isPreviewActive = false,
  categoryLabel,
  aspectOverride,
  driveAccessToken = null,
  onDriveAuthExpired,
}: ProjectMediaProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const isDriveVideo = Boolean(project.driveFileId);
  const preferDriveIframe =
    isDriveVideo &&
    (!driveAccessToken ||
      (project.fileSizeBytes !== undefined && project.fileSizeBytes > DIRECT_STREAM_MAX_BYTES));

  const [inView, setInView] = useState<boolean>(mode === 'case-study');
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [posterStatus, setPosterStatus] = useState<'loading' | 'loaded' | 'error'>(
    project.poster || project.thumbnail ? 'loading' : 'error',
  );
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const [drivePlaybackMode, setDrivePlaybackMode] = useState<'direct' | 'embed'>(() =>
    preferDriveIframe ? 'embed' : 'direct',
  );
  const [driveBlobUrl, setDriveBlobUrl] = useState<string | null>(null);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveStreamError, setDriveStreamError] = useState<string | null>(null);

  const stillSrc = project.poster || project.thumbnail || '';
  const aspectLabel = formatAspectLabel(project.aspect);
  const portrait = isPortraitAspect(project.aspect);
  const imgWidth = portrait ? 720 : 1280;
  const imgHeight = portrait ? 1280 : 720;

  useEffect(() => {
    setVideoReady(false);
    setVideoError(false);
    setIsPlayingPreview(false);
    setPosterStatus(stillSrc ? 'loading' : 'error');
    setInView(mode === 'case-study');
    setDrivePlaybackMode(preferDriveIframe ? 'embed' : 'direct');
    setDriveStreamError(null);
  }, [project.id, stillSrc, mode, preferDriveIframe]);

  // Fetch authenticated video stream into an in-memory Blob URL for Drive videos in case-study mode.
  useEffect(() => {
    if (
      mode !== 'case-study' ||
      !project.driveFileId ||
      drivePlaybackMode !== 'direct' ||
      !driveAccessToken
    ) {
      setDriveBlobUrl(null);
      setDriveLoading(false);
      return;
    }

    const controller = new AbortController();
    let activeObjectUrl: string | null = null;
    setDriveLoading(true);
    setDriveStreamError(null);
    setVideoError(false);

    fetchDriveVideoBlobUrl(driveAccessToken, project.driveFileId, controller.signal)
      .then((objectUrl) => {
        if (controller.signal.aborted) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        activeObjectUrl = objectUrl;
        setDriveBlobUrl(objectUrl);
        setDriveLoading(false);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setDriveLoading(false);
        if (error instanceof DriveAuthExpiredError) {
          onDriveAuthExpired?.(error.message);
          setDrivePlaybackMode('embed');
          return;
        }
        setDriveStreamError(
          error instanceof Error ? error.message : 'Unable to stream directly from Google Drive.',
        );
        // Automatically fall back to Google Drive's adaptive embed player.
        setDrivePlaybackMode('embed');
      });

    return () => {
      controller.abort();
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
      }
    };
  }, [
    mode,
    project.driveFileId,
    drivePlaybackMode,
    driveAccessToken,
    retryKey,
    onDriveAuthExpired,
  ]);

  useEffect(() => {
    if (mode !== 'card' || inView) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [mode, inView]);

  useEffect(() => {
    if (mode !== 'card') return;
    const video = videoRef.current;
    if (!video || !project.video || videoError || !inView) return;

    const canHoverDesktop =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (isPreviewActive && !prefersReducedMotion && canHoverDesktop) {
      registerActivePreview(video);
      video
        .play()
        .then(() => setIsPlayingPreview(true))
        .catch(() => setIsPlayingPreview(false));
    } else {
      if (!video.paused) {
        video.pause();
      }
      setIsPlayingPreview(false);
    }
  }, [mode, isPreviewActive, prefersReducedMotion, project.video, videoError, inView]);

  useEffect(() => {
    return () => {
      const video = videoRef.current;
      if (video && activePreviewVideo === video) {
        video.pause();
        activePreviewVideo = null;
      }
    };
  }, []);

  const handleRetryVideo = () => {
    setVideoError(false);
    setVideoReady(false);
    setDriveStreamError(null);
    setRetryKey((k) => k + 1);
  };

  if (mode === 'case-study') {
    if (project.driveFileId) {
      const embedUrl = getDrivePreviewEmbedUrl(project.driveFileId);
      const showDirectVideo = drivePlaybackMode === 'direct' && Boolean(driveBlobUrl) && !videoError;

      return (
        <div ref={containerRef} className="w-full">
          <div className="w-full bg-[var(--surface-cinema)] flex items-center justify-center overflow-hidden">
            <div
              className={`relative w-full overflow-hidden bg-[var(--surface-cinema)] ${
                portrait
                  ? 'max-w-[320px] sm:max-w-[360px] mx-auto my-4 sm:my-5'
                  : 'w-full max-h-[64svh]'
              }`}
              style={{ aspectRatio: project.aspect || '16/9' }}
            >
              {drivePlaybackMode === 'direct' && driveLoading && (
                <div
                  role="status"
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[var(--surface-cinema)]"
                >
                  <Loader2
                    className="h-6 w-6 animate-spin text-[var(--on-dark)]"
                    aria-hidden="true"
                  />
                  <p className="text-[0.875rem] font-medium text-[var(--on-dark-muted)]">
                    Loading video from Google Drive…
                  </p>
                </div>
              )}

              {showDirectVideo && driveBlobUrl && (
                <video
                  key={`${project.id}-blob-${retryKey}`}
                  ref={videoRef}
                  src={driveBlobUrl}
                  poster={posterStatus !== 'error' && stillSrc ? stillSrc : undefined}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={`${project.title} video player`}
                  onLoadedData={() => setVideoReady(true)}
                  onError={() => {
                    setVideoError(true);
                    setDrivePlaybackMode('embed');
                  }}
                  className="h-full w-full object-contain bg-[var(--surface-cinema)]"
                />
              )}

              {drivePlaybackMode === 'embed' && (
                <iframe
                  key={`${project.id}-embed-${retryKey}`}
                  src={embedUrl}
                  title={`${project.title} Google Drive video player`}
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  className="h-full w-full border-0 bg-[var(--surface-cinema)]"
                />
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[0.8125rem] text-[var(--text-muted)]">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                {drivePlaybackMode === 'direct'
                  ? 'Direct Google Drive stream'
                  : 'Google Drive adaptive player'}
              </span>
              {driveStreamError && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Switched to Drive player</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {driveAccessToken && (
                <button
                  type="button"
                  onClick={() =>
                    setDrivePlaybackMode((current) => (current === 'direct' ? 'embed' : 'direct'))
                  }
                  className="min-h-[36px] border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[0.8125rem] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {drivePlaybackMode === 'direct' ? 'Use Drive player' : 'Use direct stream'}
                </button>
              )}

              {project.driveWebViewLink && (
                <a
                  href={project.driveWebViewLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-[0.8125rem] font-medium text-[var(--accent)] hover:text-[var(--mark)]"
                >
                  <span>Open in Google Drive</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      );
    }

    const showFallback = !project.video || videoError;

    return (
      <div
        ref={containerRef}
        className="w-full bg-[var(--surface-cinema)] flex items-center justify-center overflow-hidden"
      >
        <div
          className={`relative w-full overflow-hidden bg-[var(--surface-cinema)] ${
            portrait ? 'max-w-[300px] sm:max-w-[330px] mx-auto my-4 sm:my-5' : 'w-full max-h-[64svh]'
          }`}
          style={{ aspectRatio: project.aspect || '16/9' }}
        >
          {!showFallback ? (
            <video
              key={`${project.id}-${retryKey}`}
              ref={videoRef}
              src={project.video}
              poster={posterStatus !== 'error' && stillSrc ? stillSrc : undefined}
              controls
              playsInline
              preload="metadata"
              aria-label={`${project.title} video player`}
              onLoadedData={() => setVideoReady(true)}
              onError={() => setVideoError(true)}
              className="h-full w-full object-contain bg-[var(--surface-cinema)]"
            />
          ) : (
            <div
              role="status"
              className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-[var(--surface-cinema)]"
            >
              <span className="text-[0.8125rem] font-medium text-[var(--on-dark-muted)] tabular-nums">
                {aspectLabel} Film Reel
              </span>
              <p className="mt-3 font-serif text-[1.75rem] sm:text-[2rem] leading-tight text-[var(--on-dark)]">
                {project.title}
              </p>
              <p className="mt-3 max-w-[36ch] text-[0.9375rem] leading-[1.5] text-[var(--on-dark-muted)]">
                This video could not be loaded right now. Try reloading playback below.
              </p>
              {project.video && (
                <button
                  type="button"
                  onClick={handleRetryVideo}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 border border-[var(--on-dark-muted)] bg-[var(--surface-cinema)] px-5 py-2 text-[0.875rem] font-medium text-[var(--on-dark)] transition-colors duration-200 hover:bg-[var(--accent)] hover:border-[var(--accent)]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry playback</span>
                </button>
              )}
            </div>
          )}

          {stillSrc && posterStatus === 'loading' && (
            <img
              src={stillSrc}
              alt=""
              width={imgWidth}
              height={imgHeight}
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onLoad={() => setPosterStatus('loaded')}
              onError={() => setPosterStatus('error')}
              className="sr-only"
            />
          )}
        </div>
      </div>
    );
  }

  const hasVisiblePoster = stillSrc && posterStatus === 'loaded';
  const showEditorialSlate = !hasVisiblePoster && !videoReady;

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden bg-[var(--surface-cinema)]"
      style={{ aspectRatio: aspectOverride || project.aspect || '16/9' }}
    >
      {/* Crisp filmmaker corner crop brackets on hover (opacity + <=4px transform, 200ms) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 z-20 h-3.5 w-3.5 border-t-2 border-l-2 border-[var(--on-dark)] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 z-20 h-3.5 w-3.5 border-t-2 border-r-2 border-[var(--on-dark)] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-20 h-3.5 w-3.5 border-b-2 border-l-2 border-[var(--on-dark)] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 z-20 h-3.5 w-3.5 border-b-2 border-r-2 border-[var(--on-dark)] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />

      {stillSrc && posterStatus !== 'error' && (
        <img
          key={`card-poster-${project.id}`}
          src={stillSrc}
          alt={hasVisiblePoster ? project.title : ''}
          width={imgWidth}
          height={imgHeight}
          aria-hidden={!hasVisiblePoster}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setPosterStatus('loaded')}
          onError={() => setPosterStatus('error')}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            hasVisiblePoster ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {project.video && inView && !videoError && (
        <video
          key={`card-video-${project.id}`}
          ref={videoRef}
          src={project.video}
          poster={hasVisiblePoster ? stillSrc : undefined}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onLoadedData={() => setVideoReady(true)}
          onError={() => setVideoError(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            isPlayingPreview || (videoReady && !hasVisiblePoster) ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {showEditorialSlate && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6 bg-[var(--surface-cinema)]"
        >
          <div className="flex items-center justify-between gap-2 text-[0.8125rem] font-medium text-[var(--on-dark-muted)]">
            <span className="truncate">{categoryLabel || 'AI Film'}</span>
            <span className="tabular-nums shrink-0">{aspectLabel}</span>
          </div>

          <div className="my-auto flex flex-col items-center justify-center gap-3 text-center">
            <span className="flex h-12 w-12 items-center justify-center border border-[var(--on-dark-muted)] bg-[var(--surface-cinema)] text-[var(--on-dark)] transition-colors duration-200 group-hover:border-[var(--mark)] group-hover:bg-[var(--mark)] group-hover:text-[var(--surface)]">
              <Play className="h-4 w-4 fill-current ml-0.5" />
            </span>
            <span className="text-[0.8125rem] font-medium text-[var(--on-dark)]">
              Watch film
            </span>
          </div>

          <div className="flex items-center justify-between text-[0.8125rem] font-medium text-[var(--on-dark-muted)]">
            <span>AI Video</span>
            <span>Open →</span>
          </div>
        </div>
      )}

      {!showEditorialSlate && project.type === 'video' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 z-20 flex h-10 w-10 items-center justify-center bg-[var(--surface-cinema)] text-[var(--on-dark)] transition-colors duration-200 group-hover:bg-[var(--mark)] group-hover:text-[var(--surface)]"
        >
          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
        </span>
      )}
    </div>
  );
}
