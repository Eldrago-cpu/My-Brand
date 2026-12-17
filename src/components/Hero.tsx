import { useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { CATEGORIES, PROJECTS, SITE, type CategoryId, type Project } from '../data/projects';
import {
  formatAspectLabel,
  getCategoryById,
  getFeaturedProjectForCategory,
  getNextProject,
  getPreviousProject,
  isPortraitAspect,
} from '../utils/portfolio';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface HeroProps {
  projects?: Project[];
  onSelectProject: (project: Project) => void;
}

const DECK_TABS: Array<{ id: CategoryId; label: string }> = [
  { id: 'storytelling', label: 'Storytelling' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'commercials', label: 'Commercials' },
  { id: 'ugc', label: 'UGC' },
  { id: 'social', label: 'Social' },
];

export function Hero({ projects = PROJECTS, onSelectProject }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const [heroPosterFailed, setHeroPosterFailed] = useState(false);

  const deckProjects = projects.length > 0 ? projects : PROJECTS;
  const [activeProject, setActiveProject] = useState<Project>(
    () => getFeaturedProjectForCategory(deckProjects, 'storytelling') ?? deckProjects[0],
  );
  const [deckPosterStatus, setDeckPosterStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading',
  );
  const [deckVideoReady, setDeckVideoReady] = useState(false);
  const [deckVideoError, setDeckVideoError] = useState(false);
  const [deckHovering, setDeckHovering] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const deckVideoRef = useRef<HTMLVideoElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const showHeroVideo = Boolean(SITE.heroVideo) && !prefersReducedMotion && !heroVideoFailed;
  const showHeroPoster = !showHeroVideo && Boolean(SITE.heroPoster) && !heroPosterFailed;

  const activeCategory = getCategoryById(CATEGORIES, activeProject.category);
  const activeIndex = Math.max(
    0,
    deckProjects.findIndex((p) => p.id === activeProject.id),
  );
  const isPortrait = isPortraitAspect(activeProject.aspect);

  const switchDeckProject = (next: Project | null) => {
    if (!next || next.id === activeProject.id) return;
    setActiveProject(next);
    setDeckPosterStatus(next.poster || next.thumbnail ? 'loading' : 'error');
    setDeckVideoReady(false);
    setDeckVideoError(false);
    const cat = getCategoryById(CATEGORIES, next.category);
    setAnnouncement(`Previewing ${next.title}, ${cat?.shortLabel ?? 'Film'}`);
  };

  const handleSelectDiscipline = (categoryId: CategoryId) => {
    const match = getFeaturedProjectForCategory(deckProjects, categoryId);
    switchDeckProject(match);
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx = -1;
    if (event.key === 'ArrowRight') {
      nextIdx = (currentIdx + 1) % DECK_TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIdx = (currentIdx - 1 + DECK_TABS.length) % DECK_TABS.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = DECK_TABS.length - 1;
    }

    if (nextIdx >= 0) {
      event.preventDefault();
      handleSelectDiscipline(DECK_TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const handleDeckEnter = () => {
    setDeckHovering(true);
    const video = deckVideoRef.current;
    if (video && !prefersReducedMotion && !deckVideoError) {
      video.play().catch(() => {});
    }
  };

  const handleDeckLeave = () => {
    setDeckHovering(false);
    const video = deckVideoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
  };

  const deckStillSrc = activeProject.poster || activeProject.thumbnail || '';
  const showDeckSlate = deckPosterStatus !== 'loaded' && !deckVideoReady;

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative min-h-[96svh] flex flex-col justify-between overflow-hidden bg-[var(--bg)] pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-16"
    >
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Flat daylight architectural split backdrop + quiet muted looping hero film */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {showHeroVideo && (
          <video
            src={SITE.heroVideo}
            poster={!heroPosterFailed ? SITE.heroPoster : undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setHeroVideoFailed(true)}
            className="h-full w-full object-cover opacity-[0.09]"
          />
        )}

        {showHeroPoster && (
          <img
            src={SITE.heroPoster}
            alt=""
            width={1280}
            height={720}
            referrerPolicy="no-referrer"
            onError={() => setHeroPosterFailed(true)}
            className="h-full w-full object-cover opacity-[0.08]"
          />
        )}

        {/* Calm flat Sky Wash right architectural plane (no gradients) */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[44%] bg-[var(--surface-sky)]" />
      </div>

      <div className="mx-auto lg:my-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-14 pt-4 sm:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-16 items-center">
          {/* Left Column: Editorial Headline, concrete intro & single primary CTA */}
          <div className="flex flex-col justify-between">
            <div>
              <h1 className="font-serif text-[clamp(3.15rem,7.2vw,6.75rem)] leading-[1.0] tracking-[-0.025em] text-[var(--text)] max-w-[10.5ch]">
                Imagining{' '}
                <span className="frame-mark italic font-normal">beyond</span>{' '}
                the frame.
              </h1>

              <p className="mt-7 max-w-[48ch] text-[1.0625rem] sm:text-[1.125rem] leading-[1.55] text-[var(--text-muted)]">
                I create cinematic AI-powered films, compelling brand campaigns and digital
                experiences by combining creative direction, visual storytelling and emerging
                production technologies.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#work"
                className="inline-flex min-h-[48px] items-center justify-center bg-[var(--accent)] px-7 py-3 text-[0.9375rem] font-medium text-[var(--surface)] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[var(--accent-hover)]"
              >
                Explore selected work
              </a>
              <a
                href="#contact"
                className="inline-flex min-h-[48px] items-center justify-center bg-[var(--surface)] border border-[var(--line-ui)] px-7 py-3 text-[0.9375rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[var(--text)]"
              >
                Let’s work together
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Screening Reel Deck */}
          <div
            data-testid="hero-reel-deck"
            className="flex flex-col justify-between border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6"
          >
            {/* WAI-ARIA Tabs Pattern */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--line)]">
              <div
                role="tablist"
                aria-label="Preview reel by discipline"
                className="flex flex-wrap items-center gap-1"
              >
                {DECK_TABS.map((tab, idx) => {
                  const selected = activeProject.category === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      id={`hero-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls="hero-reel-panel"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => handleSelectDiscipline(tab.id)}
                      onKeyDown={(event) => handleTabKeyDown(event, idx)}
                      className={`min-h-[44px] px-3 py-2 text-[0.8125rem] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                        selected
                          ? 'bg-[var(--accent)] text-[var(--surface)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-sky)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <span className="text-[0.8125rem] font-medium text-[var(--text-muted)] tabular-nums whitespace-nowrap shrink-0">
                <span className="text-[var(--mark)]">{activeIndex + 1}</span> / {deckProjects.length}
              </span>
            </div>

            {/* Associated Tab Panel */}
            <div
              id="hero-reel-panel"
              role="tabpanel"
              aria-labelledby={`hero-tab-${activeProject.category}`}
            >
              <button
                type="button"
                onClick={() => onSelectProject(activeProject)}
                onPointerEnter={handleDeckEnter}
                onPointerLeave={handleDeckLeave}
                aria-label={`Open featured reel case study: ${activeProject.title}`}
                className="group relative my-5 flex h-[264px] sm:h-[312px] w-full items-center justify-center overflow-hidden bg-[var(--surface-cinema)] text-left"
              >
                {/* Filmmaker Corner Viewfinder Registration Ticks (<=8px transform, 200ms) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-3 z-20 h-3.5 w-3.5 border-t-2 border-l-2 border-[var(--on-dark-muted)] transition-transform duration-200 group-hover:translate-x-1 group-hover:translate-y-1"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 z-20 h-3.5 w-3.5 border-t-2 border-r-2 border-[var(--on-dark-muted)] transition-transform duration-200 group-hover:-translate-x-1 group-hover:translate-y-1"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-3 z-20 h-3.5 w-3.5 border-b-2 border-l-2 border-[var(--on-dark-muted)] transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 z-20 h-3.5 w-3.5 border-b-2 border-r-2 border-[var(--on-dark-muted)] transition-transform duration-200 group-hover:-translate-x-1 group-hover:-translate-y-1"
                />

                {/* Aspect-Aware Screening Frame */}
                <div
                  className={`relative overflow-hidden bg-[var(--surface-cinema)] ${
                    isPortrait ? 'h-[88%] aspect-[9/16]' : 'w-[90%] aspect-[16/9]'
                  }`}
                >
                  {deckStillSrc && deckPosterStatus !== 'error' && (
                    <img
                      key={`poster-${activeProject.id}`}
                      src={deckStillSrc}
                      alt={deckPosterStatus === 'loaded' ? activeProject.title : ''}
                      width={isPortrait ? 720 : 1280}
                      height={isPortrait ? 1280 : 720}
                      aria-hidden={deckPosterStatus !== 'loaded'}
                      referrerPolicy="no-referrer"
                      onLoad={() => setDeckPosterStatus('loaded')}
                      onError={() => setDeckPosterStatus('error')}
                      className={`h-full w-full object-cover transition-opacity duration-200 ${
                        deckPosterStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}

                  {activeProject.video && !deckVideoError && (
                    <video
                      key={`video-${activeProject.id}`}
                      ref={deckVideoRef}
                      src={activeProject.video}
                      poster={deckPosterStatus === 'loaded' ? deckStillSrc : undefined}
                      muted
                      loop
                      playsInline
                      preload="none"
                      aria-hidden="true"
                      onLoadedData={() => setDeckVideoReady(true)}
                      onError={() => setDeckVideoError(true)}
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                        deckHovering && deckVideoReady ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}

                  {showDeckSlate ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-[var(--surface-cinema)]">
                      <span className="flex h-11 w-11 items-center justify-center bg-[var(--surface)] text-[var(--text)] transition-colors duration-200 group-hover:bg-[var(--mark)] group-hover:text-[var(--surface)]">
                        <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                      </span>
                      <span className="mt-3 text-[0.8125rem] font-medium text-[var(--on-dark-muted)] tabular-nums">
                        {formatAspectLabel(activeProject.aspect)} Frame
                      </span>
                    </div>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 flex h-10 w-10 items-center justify-center bg-[var(--surface-cinema)] text-[var(--on-dark)] transition-colors duration-200 group-hover:bg-[var(--mark)] group-hover:text-[var(--surface)]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                    </span>
                  )}
                </div>
              </button>

              {/* Active Project Caption + Stepper Controls */}
              <div className="pt-4 border-t border-[var(--line)] flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[0.8125rem] font-medium text-[var(--text-muted)]">
                      <span>{activeCategory?.shortLabel ?? 'Film'}</span>{' '}
                      <span className="ml-2.5 tabular-nums">
                        {formatAspectLabel(activeProject.aspect)}
                      </span>
                    </p>
                    <p className="mt-1 font-serif text-[1.625rem] leading-tight text-[var(--text)] truncate">
                      {activeProject.title}
                    </p>
                    <p className="mt-1 text-[0.9375rem] leading-[1.45] text-[var(--text-muted)] line-clamp-2">
                      {activeProject.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        switchDeckProject(getPreviousProject(deckProjects, activeProject.id))
                      }
                      aria-label="Previous featured project"
                      className="inline-flex h-11 w-11 items-center justify-center border border-[var(--line-ui)] bg-[var(--surface)] text-[var(--text)] transition-colors duration-150 hover:border-[var(--text)] hover:bg-[var(--surface-sky)]"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        switchDeckProject(getNextProject(deckProjects, activeProject.id))
                      }
                      aria-label="Next featured project"
                      className="inline-flex h-11 w-11 items-center justify-center border border-[var(--line-ui)] bg-[var(--surface)] text-[var(--text)] transition-colors duration-150 hover:border-[var(--text)] hover:bg-[var(--surface-sky)]"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProject(activeProject)}
                  className="inline-flex min-h-[44px] w-full items-center justify-between border border-[var(--line)] bg-[var(--surface-sky)] px-4 py-2.5 text-[0.875rem] font-medium text-[var(--text)] transition-colors duration-200 hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--surface)]"
                >
                  <span>Watch case study</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Wayfinding & Role Caption */}
      <div className="mx-auto mt-10 w-full max-w-[1440px] px-4 sm:px-8 lg:px-14 flex items-center justify-between gap-6">
        <a
          href="#work"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-[0.875rem] font-medium text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--text)]"
        >
          <ArrowDown className="h-4 w-4 text-[var(--mark)]" aria-hidden="true" />
          <span>Scroll to selected work</span>
        </a>

        <p className="hidden sm:block text-[0.875rem] text-[var(--text-muted)]">{SITE.roleLine}</p>
      </div>
    </section>
  );
}
