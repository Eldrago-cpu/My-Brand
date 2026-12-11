import { useState } from 'react';
import { ArrowRight, ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import { CATEGORIES, type Project } from '../data/projects';
import {
  filterProjects,
  formatAspectLabel,
  getCategoryById,
  getCategoryCounts,
  isPortraitAspect,
  type FilterValue,
  type WorkViewMode,
} from '../utils/portfolio';
import { updateSpotlightCoords } from '../utils/dom';
import { ProjectMedia } from './ProjectMedia';

interface WorkSectionProps {
  projects: Project[];
  activeFilter: FilterValue;
  onFilterChange: (filter: FilterValue) => void;
  onSelectProject: (project: Project) => void;
}

function getGridSpanClass(layout: Project['layout'], isFiltered: boolean): string {
  if (isFiltered) {
    return layout === 'f' || layout === 'h' ? 'md:col-span-6' : 'md:col-span-4';
  }
  switch (layout) {
    case 'f':
      return 'md:col-span-12';
    case 'w':
      return 'md:col-span-7';
    case 's':
      return 'md:col-span-5';
    case 'h':
      return 'md:col-span-6';
    case 't':
    default:
      return 'md:col-span-4';
  }
}

/**
 * Computes true center-column editorial stagger for 3-column ('t') rows when unfiltered.
 */
function getCenterStaggerIds(visibleProjects: Project[], isFiltered: boolean): Set<string> {
  const staggered = new Set<string>();
  if (isFiltered) return staggered;

  let tRunCount = 0;
  for (const project of visibleProjects) {
    if (project.layout === 't') {
      if (tRunCount % 3 === 1) {
        staggered.add(project.id);
      }
      tRunCount += 1;
    } else {
      tRunCount = 0;
    }
  }
  return staggered;
}

export function WorkSection({
  projects,
  activeFilter,
  onFilterChange,
  onSelectProject,
}: WorkSectionProps) {
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<WorkViewMode>('grid');
  const [indexPreviewId, setIndexPreviewId] = useState<string>(projects[0]?.id ?? '');

  const visibleProjects = filterProjects(projects, activeFilter);
  const counts = getCategoryCounts(projects, CATEGORIES);
  const isFiltered = activeFilter !== 'all';
  const centerStaggerIds = getCenterStaggerIds(visibleProjects, isFiltered);

  const activeIndexProject =
    visibleProjects.find((item) => item.id === indexPreviewId) ?? visibleProjects[0] ?? null;

  const activeFilterLabel =
    activeFilter === 'all'
      ? 'all categories'
      : (getCategoryById(CATEGORIES, activeFilter)?.shortLabel ?? activeFilter);

  const filterButtons: Array<{ id: FilterValue; label: string }> = [
    { id: 'all', label: 'All' },
    ...CATEGORIES.map((category) => ({
      id: category.id as FilterValue,
      label: category.shortLabel,
    })),
  ];

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[#f7fafd] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#0369a1]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#e63228]" />
              <span>Selected Work</span>
            </p>
            <h2
              id="work-heading"
              className="font-serif text-[clamp(38px,5.8vw,82px)] leading-[1.02] text-[#0c1829] max-w-[15ch]"
            >
              Films, campaigns &amp; <em className="italic text-[#0284c7]">worlds</em>
              <span className="text-[#e63228]">.</span>
            </h2>
          </div>

          <p className="max-w-[46ch] text-[15px] sm:text-[16px] leading-[1.65] text-[#4b6079]">
            Think. Direct. Produce. Each project below opens into a case study covering the idea,
            the direction and the production behind it.
          </p>
        </div>

        {/* Screen-reader live filter status */}
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          Showing {visibleProjects.length}{' '}
          {visibleProjects.length === 1 ? 'project' : 'projects'} in {activeFilterLabel}.
        </p>

        {/* Filter Bar + Interactive View Mode Switcher */}
        <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-6 border-b border-[#cfe2f3]">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {filterButtons.map((btn) => {
              const pressed = activeFilter === btn.id;
              const count = counts[btn.id] ?? 0;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={pressed}
                  aria-label={`${btn.label} (${count} ${count === 1 ? 'project' : 'projects'})`}
                  onClick={() => onFilterChange(btn.id)}
                  className={`min-h-[42px] px-3 py-2 text-[11px] font-semibold tracking-[0.11em] uppercase whitespace-nowrap shrink-0 border transition-colors duration-150 ${
                    pressed
                      ? 'border-[#0369a1] bg-[#0369a1] text-[#ffffff]'
                      : 'border-[#cfe2f3] bg-[#ffffff] text-[#4b6079] hover:border-[#0369a1] hover:text-[#0c1829]'
                  }`}
                >
                  <span>{btn.label}</span>{' '}
                  <span aria-hidden="true" className="ml-1 tabular-nums text-[10px] opacity-85">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bento Grid / Director's Index Toggle */}
          <div
            role="group"
            aria-label="Switch project layout"
            className="inline-flex self-start lg:self-auto border border-[#cfe2f3] bg-[#ffffff] p-1 shrink-0"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`inline-flex min-h-[40px] items-center gap-2 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.13em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#0c1829] text-[#ffffff]'
                  : 'text-[#4b6079] hover:text-[#0c1829]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bento Grid</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'index'}
              onClick={() => setViewMode('index')}
              className={`inline-flex min-h-[40px] items-center gap-2 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.13em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                viewMode === 'index'
                  ? 'bg-[#0c1829] text-[#ffffff]'
                  : 'text-[#4b6079] hover:text-[#0c1829]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Director’s Index</span>
            </button>
          </div>
        </div>

        {/* View 1: Dynamic Staggered Editorial Bento Grid */}
        {visibleProjects.length > 0 && viewMode === 'grid' && (
          <div
            data-testid="work-grid"
            className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-x-6 lg:gap-x-8 gap-y-10 lg:gap-y-12 items-start"
          >
            {visibleProjects.map((project, idx) => {
              const category = getCategoryById(CATEGORIES, project.category);
              const categoryShort = category?.shortLabel ?? 'Film';
              const spanClass = getGridSpanClass(project.layout, isFiltered);
              const isFeaturedSplit = !isFiltered && project.layout === 'f';
              const offsetClass = centerStaggerIds.has(project.id) ? 'md:mt-6' : '';

              return (
                <article key={project.id} className={`${spanClass} ${offsetClass}`}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    onPointerMove={updateSpotlightCoords}
                    onPointerEnter={() => setHoveredProjectId(project.id)}
                    onPointerLeave={() =>
                      setHoveredProjectId((current) => (current === project.id ? null : current))
                    }
                    onFocus={() => setHoveredProjectId(project.id)}
                    onBlur={() =>
                      setHoveredProjectId((current) => (current === project.id ? null : current))
                    }
                    aria-label={`Open case study: ${project.title}`}
                    className="spotlight-card group block w-full border border-[#cfe2f3] bg-[#ffffff] p-4 sm:p-5 text-left shadow-[0_14px_34px_-24px_rgba(12,24,41,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0369a1] hover:shadow-[0_24px_48px_-24px_rgba(2,132,199,0.26)]"
                  >
                    {isFeaturedSplit ? (
                      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.38fr_0.62fr] gap-6 lg:gap-8 items-center">
                        <ProjectMedia
                          project={project}
                          mode="card"
                          isPreviewActive={hoveredProjectId === project.id}
                          categoryLabel={categoryShort}
                        />

                        <div className="flex flex-col justify-between h-full py-1 lg:py-3">
                          <div>
                            <div className="flex items-center justify-between gap-3">
                              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0369a1]">
                                <span aria-hidden="true" className="h-[2px] w-3.5 bg-[#e63228]" />
                                <span>Featured Film</span>
                              </span>
                              <span className="text-[11px] font-semibold text-[#0369a1] group-hover:text-[#c81e17] tabular-nums transition-colors">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                            </div>

                            <h3 className="mt-4 font-serif text-[clamp(30px,3vw,44px)] leading-[1.06] text-[#0c1829] transition-colors duration-200 group-hover:text-[#0369a1]">
                              {project.title}
                            </h3>

                            <p className="mt-3 text-[12px] font-semibold tracking-[0.14em] uppercase text-[#4b6079]">
                              {categoryShort}
                              <span aria-hidden="true" className="mx-2 text-[#9bb8d3]">
                                ·
                              </span>
                              <span className="tabular-nums">{formatAspectLabel(project.aspect)}</span>
                            </p>

                            <p className="mt-4 text-[15px] leading-[1.68] text-[#4b6079]">
                              {project.description}
                            </p>
                          </div>

                          <div className="mt-7 pt-5 border-t border-[#e2eef8] inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0369a1] group-hover:text-[#c81e17] transition-colors">
                            <span>Open case study</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative z-10">
                        <ProjectMedia
                          project={project}
                          mode="card"
                          isPreviewActive={hoveredProjectId === project.id}
                          categoryLabel={categoryShort}
                        />

                        {/* Metadata stacked cleanly above title so long titles never truncate */}
                        <div className="mt-4 flex items-center justify-between gap-3 px-0.5">
                          <span className="text-[11px] font-semibold text-[#0369a1] group-hover:text-[#c81e17] tabular-nums shrink-0 transition-colors">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-[11px] font-semibold tracking-[0.13em] uppercase text-[#4b6079] truncate">
                            {categoryShort}
                            <span aria-hidden="true" className="mx-1.5 text-[#9bb8d3]">
                              ·
                            </span>
                            <span className="tabular-nums">{formatAspectLabel(project.aspect)}</span>
                          </span>
                        </div>

                        <h3 className="mt-1.5 px-0.5 font-serif text-[clamp(24px,2.2vw,31px)] leading-[1.12] text-[#0c1829] transition-colors duration-200 group-hover:text-[#0369a1]">
                          {project.title}
                        </h3>

                        <p className="mt-2 px-0.5 max-w-[54ch] text-[14px] leading-[1.6] text-[#4b6079]">
                          {project.description}
                        </p>
                      </div>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {/* View 2: Interactive Director's Index with Live Morphing Preview Monitor */}
        {visibleProjects.length > 0 && viewMode === 'index' && (
          <div
            data-testid="work-index"
            className="mt-8 grid grid-cols-1 lg:grid-cols-[1.28fr_0.72fr] gap-8 lg:gap-12 items-start"
          >
            <div className="border-t border-[#cfe2f3] bg-[#ffffff]">
              {visibleProjects.map((project, idx) => {
                const category = getCategoryById(CATEGORIES, project.category);
                const isActive = activeIndexProject?.id === project.id;

                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project)}
                    onPointerEnter={() => setIndexPreviewId(project.id)}
                    onFocus={() => setIndexPreviewId(project.id)}
                    aria-label={`Open case study: ${project.title}`}
                    className={`group flex w-full items-center justify-between gap-4 border-b border-[#cfe2f3] px-3 sm:px-5 py-5 text-left transition-colors duration-150 ${
                      isActive ? 'bg-[#ebf5fe]' : 'hover:bg-[#f7fafd]'
                    }`}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span
                        className={`text-[12px] font-semibold tabular-nums shrink-0 ${
                          isActive ? 'text-[#c81e17]' : 'text-[#4b6079]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3
                          className={`font-serif text-[26px] sm:text-[32px] leading-tight truncate transition-colors ${
                            isActive ? 'text-[#0369a1]' : 'text-[#0c1829] group-hover:text-[#0369a1]'
                          }`}
                        >
                          {project.title}
                        </h3>
                        <p className="mt-1 text-[13px] text-[#4b6079] truncate">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden sm:inline text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4b6079]">
                        {category?.shortLabel ?? 'Film'}
                        <span aria-hidden="true" className="mx-1.5 text-[#9bb8d3]">
                          ·
                        </span>
                        <span className="tabular-nums">{formatAspectLabel(project.aspect)}</span>
                      </span>
                      <ArrowUpRight
                        className={`h-4 w-4 transition-transform duration-150 ${
                          isActive
                            ? 'text-[#c81e17] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#4b6079]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sticky Live Preview Monitor with Sky-Blue Architectural Backplate */}
            {activeIndexProject && (
              <div className="hidden lg:block sticky top-24">
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 -bottom-3 h-full w-full border border-[#bae6fd] bg-[#d6ecfc]"
                  />
                  <div className="relative border border-[#cfe2f3] bg-[#ffffff] p-5 shadow-[0_24px_48px_-28px_rgba(12,24,41,0.2)]">
                    <div className="mb-4 flex items-center justify-between text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4b6079]">
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true" className="h-[2px] w-3 bg-[#e63228]" />
                        <span>Preview Monitor</span>
                      </span>
                      <span className="text-[#0369a1] tabular-nums">
                        {formatAspectLabel(activeIndexProject.aspect)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(activeIndexProject)}
                      aria-label={`Open previewed case study: ${activeIndexProject.title}`}
                      className="group block w-full text-left"
                    >
                      <div className="flex h-[340px] items-center justify-center bg-[#0c1829] border border-[#cfe2f3] p-4">
                        <div
                          className={
                            isPortraitAspect(activeIndexProject.aspect)
                              ? 'h-full aspect-[9/16]'
                              : 'w-full aspect-[16/9]'
                          }
                        >
                          <ProjectMedia
                            project={activeIndexProject}
                            mode="card"
                            isPreviewActive={true}
                            categoryLabel={
                              getCategoryById(CATEGORIES, activeIndexProject.category)?.shortLabel
                            }
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex items-baseline justify-between gap-3">
                        <p className="font-serif text-[26px] text-[#0c1829] group-hover:text-[#0369a1] transition-colors">
                          {activeIndexProject.title}
                        </p>
                        <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#0369a1] group-hover:text-[#c81e17] whitespace-nowrap shrink-0 transition-colors">
                          Open →
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#4b6079]">
                        {activeIndexProject.description}
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {visibleProjects.length === 0 && (
          <div className="mt-12 border border-[#cfe2f3] bg-[#ffffff] p-10 text-center">
            <p className="font-serif text-[26px] text-[#0c1829]">
              No projects in this category yet.
            </p>
            <button
              type="button"
              onClick={() => onFilterChange('all')}
              className="mt-4 min-h-[44px] px-4 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#0369a1] hover:underline"
            >
              Show all projects
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
