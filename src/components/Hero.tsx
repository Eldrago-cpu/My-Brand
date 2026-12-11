import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from 'lucide-react';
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
import { OpticalFieldCanvas } from './OpticalFieldCanvas';

interface HeroProps {
  onSelectProject: (project: Project) => void;
}

const DECK_TABS: Array<{ id: CategoryId; label: string }> = [
  { id: 'storytelling', label: 'Storytelling' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'commercials', label: 'Commercials' },
  { id: 'ugc', label: 'UGC' },
  { id: 'social', label: 'Social' },
];

export function Hero({ onSelectProject }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const [heroPosterFailed, setHeroPosterFailed] = useState(false);

  const [activeProject, setActiveProject] = useState<Project>(
    () => getFeaturedProjectForCategory(PROJECTS, 'storytelling') ?? PROJECTS[0],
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
  const sectionRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const pulseQueueRef = useRef<Array<{ x: number; y: number }>>([]);
  const wakeCanvasRef = useRef<(() => void) | null>(null);

  const showHeroVideo = Boolean(SITE.heroVideo) && !prefersReducedMotion && !heroVideoFailed;
  const showHeroPoster = !showHeroVideo && Boolean(SITE.heroPoster) && !heroPosterFailed;

  const activeCategory = getCategoryById(CATEGORIES, activeProject.category);
  const activeIndex = PROJECTS.findIndex((p) => p.id === activeProject.id);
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
    const match = getFeaturedProjectForCategory(PROJECTS, categoryId);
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

  const handleSectionPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    };
    wakeCanvasRef.current?.();
  };

  const handleSectionPointerLeave = () => {
    pointerRef.current.active = false;
    wakeCanvasRef.current?.();
  };

  const handleSectionPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    pulseQueueRef.current.push({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
    wakeCanvasRef.current?.();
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
      ref={sectionRef}
      id="home"
      aria-label="Introduction"
      onPointerMove={handleSectionPointerMove}
      onPointerLeave={handleSectionPointerLeave}
      onPointerDown={handleSectionPointerDown}
      className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden pt-20 sm:pt-24 lg:pt-28 pb-10 sm:pb-14 tech-grid-bg"
    >
      {/* Screen reader polite announcement for featured reel switching */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Daylight Cloud White to Sky Blue Atmospheric Backdrop + Optical Lattice */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(132deg, #ffffff 0%, #f4f9fe 44%, #e2f1fd 78%, #d2eafc 100%)',
        }}
      >
        {/* Dynamic angled sky-blue architectural studio plane on the right */}
        <div
          className="hidden lg:block absolute top-0 right-0 h-full w-[44%] bg-[#e6f3fd]/85 border-l border-[#cfe2f3]"
          style={{ clipPath: 'polygon(10% 0, 100% 0, 100% 100%, 0 100%)' }}
        />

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
            className="h-full w-full object-cover opacity-20 mix-blend-multiply"
          />
        )}

        {showHeroPoster && (
          <img
            src={SITE.heroPoster}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setHeroPosterFailed(true)}
            className="h-full w-full object-cover opacity-15"
          />
        )}

        <OpticalFieldCanvas
          pointerRef={pointerRef}
          pulseQueueRef={pulseQueueRef}
          wakeRef={wakeCanvasRef}
        />

        {/* Clean daylight fade into next band */}
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background: 'linear-gradient(180deg, rgba(247,250,253,0) 0%, #f7fafd 100%)',
          }}
        />
      </div>

      {/* Main Dynamic Asymmetric Split-Stage Content */}
      <div className="mx-auto lg:my-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 pt-4 sm:pt-6 lg:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-8 sm:gap-10 lg:gap-14 items-center">
          {/* Left Column: Pro AI Video Creator Headline & CTAs */}
          <div className="flex flex-col justify-between py-2">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span aria-hidden="true" className="h-[2px] w-7 bg-[#e63228] shrink-0" />
                <p className="text-[12px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
                  Pro AI Video Creator · Independent AI Creative Production
                </p>
              </div>

              <h1 className="font-serif text-[clamp(52px,8.2vw,132px)] leading-[0.95] tracking-[-0.02em] text-[#0c1829] max-w-[10.5ch]">
                Imagining <em className="italic text-[#0284c7]">beyond</em> the frame
                <span className="text-[#e63228]">.</span>
              </h1>

              <p className="mt-6 sm:mt-7 max-w-[52ch] text-[15px] sm:text-[17px] leading-[1.68] text-[#4b6079]">
                I create cinematic AI-powered films, compelling brand campaigns and digital
                experiences by combining creative direction, visual storytelling and emerging
                production technologies.
              </p>
            </div>

            <div className="mt-8 sm:mt-9 pt-6 sm:pt-7 border-t border-[#cfe2f3] flex flex-wrap items-center gap-3.5">
              <a
                href="#work"
                className="inline-flex min-h-[50px] items-center justify-center bg-[#0c1829] px-7 py-3.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#ffffff] whitespace-nowrap shrink-0 border border-[#0c1829] transition-colors duration-200 hover:bg-[#0369a1] hover:border-[#0369a1]"
              >
                Explore selected work
              </a>
              <a
                href="#contact"
                className="inline-flex min-h-[50px] items-center justify-center bg-[#ffffff] border border-[#0c1829]/30 px-7 py-3.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0c1829] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#c81e17] hover:text-[#c81e17]"
              >
                Let’s work together
              </a>
            </div>
          </div>

          {/* Right Column: Dynamic Offset Director's Reel Deck */}
          <div className="relative">
            {/* Architectural Sky-Blue Offset Backplate for dynamic depth */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -right-3 -bottom-3 inset-0 border border-[#7dd3fc] bg-[#d6ecfc]/70 -z-10"
            />

            <div
              data-testid="hero-reel-deck"
              className="flex flex-col justify-between border border-[#cfe2f3] bg-[#ffffff] p-5 sm:p-6 shadow-[0_20px_50px_-24px_rgba(2,132,199,0.22)]"
            >
              {/* Top Discipline Switcher Bar (WAI-ARIA Tabs Pattern) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#e2eef8]">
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
                        className={`min-h-[40px] px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.11em] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 ${
                          selected
                            ? 'bg-[#0369a1] text-[#ffffff]'
                            : 'text-[#4b6079] hover:text-[#0c1829] hover:bg-[#ebf5fe]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <span className="text-[11px] font-semibold tracking-[0.14em] text-[#4b6079] tabular-nums whitespace-nowrap shrink-0">
                  <span className="text-[#c81e17]">{String(activeIndex + 1).padStart(2, '0')}</span>{' '}
                  / {String(PROJECTS.length).padStart(2, '0')}
                </span>
              </div>

              {/* Associated Tab Panel */}
              <div
                id="hero-reel-panel"
                role="tabpanel"
                aria-labelledby={`hero-tab-${activeProject.category}`}
              >
                {/* Interactive Aspect-Morphing Cinema Viewfinder Stage */}
                <button
                  type="button"
                  onClick={() => onSelectProject(activeProject)}
                  onPointerEnter={handleDeckEnter}
                  onPointerLeave={handleDeckLeave}
                  aria-label={`Open featured reel case study: ${activeProject.title}`}
                  className="group relative my-5 flex h-[260px] sm:h-[304px] w-full items-center justify-center overflow-hidden bg-[#0c1829] border border-[#0c1829] text-left"
                >
                  {/* Optical scanline sweep on hover */}
                  <div
                    aria-hidden="true"
                    className="optical-scanline pointer-events-none absolute inset-x-0 top-0 z-20 h-16 opacity-0"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(56,189,248,0.28) 50%, transparent 100%)',
                    }}
                  />

                  {/* Animated Precision Corner Viewfinder Brackets (Sky Blue) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 left-3 z-20 h-4 w-4 border-t-2 border-l-2 border-[#38bdf8] transition-transform duration-200 group-hover:translate-x-1 group-hover:translate-y-1"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 right-3 z-20 h-4 w-4 border-t-2 border-r-2 border-[#38bdf8] transition-transform duration-200 group-hover:-translate-x-1 group-hover:translate-y-1"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-3 z-20 h-4 w-4 border-b-2 border-l-2 border-[#38bdf8] transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 right-3 z-20 h-4 w-4 border-b-2 border-r-2 border-[#38bdf8] transition-transform duration-200 group-hover:-translate-x-1 group-hover:-translate-y-1"
                  />

                  {/* Aspect-Aware Inner Frame */}
                  <div
                    className={`relative overflow-hidden bg-[#12263f] border border-[#38bdf8]/30 transition-all duration-300 ${
                      isPortrait ? 'h-[86%] aspect-[9/16]' : 'w-[88%] aspect-[16/9]'
                    }`}
                  >
                    {deckStillSrc && deckPosterStatus !== 'error' && (
                      <img
                        key={`poster-${activeProject.id}`}
                        src={deckStillSrc}
                        alt={deckPosterStatus === 'loaded' ? activeProject.title : ''}
                        aria-hidden={deckPosterStatus !== 'loaded'}
                        referrerPolicy="no-referrer"
                        onLoad={() => setDeckPosterStatus('loaded')}
                        onError={() => setDeckPosterStatus('error')}
                        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${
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
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                          deckHovering && deckVideoReady ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    )}

                    {showDeckSlate ? (
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center"
                        style={{
                          backgroundImage:
                            'radial-gradient(ellipse 75% 65% at 50% 30%, rgba(56,189,248,0.22) 0%, transparent 72%)',
                        }}
                      >
                        <span className="flex h-11 w-11 items-center justify-center bg-[#ffffff] text-[#0c1829] transition-all duration-200 group-hover:scale-110 group-hover:bg-[#e63228] group-hover:text-[#ffffff]">
                          <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                        </span>
                        <span className="mt-3 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#bae6fd] tabular-nums">
                          {formatAspectLabel(activeProject.aspect)} Frame
                        </span>
                      </div>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 flex h-9 w-9 items-center justify-center border border-[#ffffff]/50 bg-[#0c1829]/80 text-[#ffffff] transition-colors duration-200 group-hover:border-[#e63228] group-hover:bg-[#e63228]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                      </span>
                    )}
                  </div>
                </button>

                {/* Active Project Metadata + Reel Stepper Controls */}
                <div className="pt-4 border-t border-[#e2eef8] flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#0369a1] truncate">
                        {activeCategory?.shortLabel ?? 'Film'}
                        <span aria-hidden="true" className="mx-1.5 text-[#c81e17]">
                          /
                        </span>
                        <span className="tabular-nums text-[#4b6079]">
                          {formatAspectLabel(activeProject.aspect)}
                        </span>
                      </p>
                      <p className="mt-1 font-serif text-[28px] leading-tight text-[#0c1829] truncate">
                        {activeProject.title}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-[#4b6079] line-clamp-2">
                        {activeProject.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          switchDeckProject(getPreviousProject(PROJECTS, activeProject.id))
                        }
                        aria-label="Previous featured project"
                        className="inline-flex h-11 w-11 items-center justify-center border border-[#cfe2f3] bg-[#f7fafd] text-[#0c1829] transition-colors hover:border-[#0369a1] hover:bg-[#ebf5fe] hover:text-[#0369a1]"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          switchDeckProject(getNextProject(PROJECTS, activeProject.id))
                        }
                        aria-label="Next featured project"
                        className="inline-flex h-11 w-11 items-center justify-center border border-[#cfe2f3] bg-[#f7fafd] text-[#0c1829] transition-colors hover:border-[#0369a1] hover:bg-[#ebf5fe] hover:text-[#0369a1]"
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProject(activeProject)}
                    className="inline-flex min-h-[44px] w-full items-center justify-between border border-[#cfe2f3] bg-[#ebf5fe] px-4 py-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0c1829] transition-colors duration-200 hover:border-[#0369a1] hover:bg-[#0369a1] hover:text-[#ffffff]"
                  >
                    <span>Open case study</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Scroll cue + Role Line */}
      <div className="mx-auto mt-8 lg:mt-10 w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 flex items-center justify-between gap-6">
        <a
          href="#work"
          className="inline-flex min-h-[44px] items-center gap-3.5 text-[11px] font-semibold tracking-[0.26em] uppercase text-[#4b6079] hover:text-[#0369a1] transition-colors"
        >
          <span
            aria-hidden="true"
            className="block h-[1.5px] w-12 bg-[#e63228] scroll-indicator-line"
          />
          <span>Scroll</span>
        </a>

        <p className="hidden sm:block text-[12px] font-medium tracking-[0.06em] text-[#4b6079]">
          {SITE.roleLine}
        </p>
      </div>
    </section>
  );
}
