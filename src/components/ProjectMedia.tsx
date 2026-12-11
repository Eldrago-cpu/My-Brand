import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import type { Project } from '../data/projects';
import { formatAspectLabel, isPortraitAspect } from '../utils/portfolio';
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
}

export function ProjectMedia({
  project,
  mode,
  isPreviewActive = false,
  categoryLabel,
}: ProjectMediaProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [inView, setInView] = useState<boolean>(mode === 'case-study');
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [posterStatus, setPosterStatus] = useState<'loading' | 'loaded' | 'error'>(
    project.poster || project.thumbnail ? 'loading' : 'error',
  );
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const stillSrc = project.poster || project.thumbnail || '';
  const aspectLabel = formatAspectLabel(project.aspect);
  const portrait = isPortraitAspect(project.aspect);

  useEffect(() => {
    setVideoReady(false);
    setVideoError(false);
    setIsPlayingPreview(false);
    setPosterStatus(stillSrc ? 'loading' : 'error');
    setInView(mode === 'case-study');
  }, [project.id, stillSrc, mode]);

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
    setRetryKey((k) => k + 1);
  };

  if (mode === 'case-study') {
    const showFallback = !project.video || videoError;

    return (
      <div
        ref={containerRef}
        className="w-full bg-[#0c1829] border border-[#cfe2f3] flex items-center justify-center overflow-hidden"
      >
        <div
          className={`relative w-full overflow-hidden bg-[#10233a] ${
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
              className="h-full w-full object-contain bg-[#0c1829]"
            />
          ) : (
            <div
              role="status"
              className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-[#10233a]"
              style={{
                backgroundImage:
                  'radial-gradient(ellipse 72% 60% at 50% 25%, rgba(56,189,248,0.22) 0%, transparent 72%)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 border border-[#38bdf8]/25"
              />
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#7dd3fc]">
                {aspectLabel} Film Reel
              </span>
              <p className="mt-3 font-serif text-[26px] sm:text-[32px] leading-tight text-[#ffffff]">
                {project.title}
              </p>
              <p className="mt-3 max-w-[34ch] text-[13px] leading-relaxed text-[#bae6fd]">
                This video file is not yet available at{' '}
                <code className="text-[#ffffff]">{project.video || 'the configured path'}</code>.
                Upload the video file to enable full playback.
              </p>
              {project.video && (
                <button
                  type="button"
                  onClick={handleRetryVideo}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 border border-[#7dd3fc]/50 bg-[#0c1829] px-5 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#ffffff] transition-colors hover:border-[#38bdf8] hover:bg-[#0369a1]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry playback</span>
                </button>
              )}
            </div>
          )}

          {stillSrc && posterStatus === 'loading' && (
            <img
              src={stillSrc}
              alt=""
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

  // Card mode: lazy-loaded video preview + daylight sky viewfinder & scarlet hover play accent
  const hasVisiblePoster = stillSrc && posterStatus === 'loaded';
  const showEditorialSlate = !hasVisiblePoster && !videoReady;

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden bg-[#0f2238] border border-[#cfe2f3] transition-colors duration-200 group-hover:border-[#0369a1]"
      style={{ aspectRatio: project.aspect || '16/9' }}
    >
      {/* Sky-blue optical hover scanline */}
      <div
        aria-hidden="true"
        className="optical-scanline pointer-events-none absolute inset-x-0 top-0 z-20 h-16 opacity-0"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(56,189,248,0.28) 50%, transparent 100%)',
        }}
      />

      {/* Precision Viewfinder Corner Brackets (sky blue, snapping inward on hover) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 z-20 h-3.5 w-3.5 border-t-2 border-l-2 border-[#38bdf8] opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 z-20 h-3.5 w-3.5 border-t-2 border-r-2 border-[#38bdf8] opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:-translate-x-0.5 group-hover:translate-y-0.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-20 h-3.5 w-3.5 border-b-2 border-l-2 border-[#38bdf8] opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 z-20 h-3.5 w-3.5 border-b-2 border-r-2 border-[#38bdf8] opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
      />

      {stillSrc && posterStatus !== 'error' && (
        <img
          key={`card-poster-${project.id}`}
          src={stillSrc}
          alt={hasVisiblePoster ? project.title : ''}
          aria-hidden={!hasVisiblePoster}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setPosterStatus('loaded')}
          onError={() => setPosterStatus('error')}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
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
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            isPlayingPreview || (videoReady && !hasVisiblePoster) ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Consistent sky-lit cinema screening slate fallback */}
      {showEditorialSlate && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6 transition-colors duration-200"
          style={{
            background:
              'radial-gradient(ellipse 85% 70% at 80% 18%, rgba(56,189,248,0.28) 0%, rgba(14,165,233,0.12) 45%, transparent 74%), linear-gradient(155deg, #153457 0%, #0e223a 58%, #0a1829 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.15em] uppercase text-[#bae6fd]">
            <span className="truncate">{categoryLabel || 'AI Film'}</span>
            <span className="tabular-nums text-[#7dd3fc] shrink-0">{aspectLabel}</span>
          </div>

          <div className="my-auto flex flex-col items-center justify-center gap-3 text-center">
            <span className="flex h-12 w-12 items-center justify-center border border-[#7dd3fc]/50 bg-[#ffffff]/10 text-[#ffffff] transition-all duration-200 group-hover:border-[#e63228] group-hover:bg-[#e63228] group-hover:text-[#ffffff] group-hover:scale-105">
              <Play className="h-4 w-4 fill-current ml-0.5" />
            </span>
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#e0f2fe] transition-colors">
              Open case study
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.16em] uppercase text-[#bae6fd]">
            <span>AI Video</span>
            <span className="text-[#7dd3fc] group-hover:text-[#ffffff] transition-colors">
              Inspect →
            </span>
          </div>
        </div>
      )}

      {!showEditorialSlate && project.type === 'video' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 bottom-3.5 z-20 flex h-10 w-10 items-center justify-center border border-[#ffffff]/45 bg-[#0c1829]/85 text-[#ffffff] transition-colors duration-200 group-hover:border-[#e63228] group-hover:bg-[#e63228]"
        >
          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
        </span>
      )}
    </div>
  );
}
