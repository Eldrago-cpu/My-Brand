import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { CATEGORIES, type Project } from '../data/projects';
import {
  formatAspectLabel,
  getCategoryById,
  getNextProject,
  getPreviousProject,
  getVisibleCaseStudySections,
} from '../utils/portfolio';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { ProjectMedia } from './ProjectMedia';

interface CaseStudyModalProps {
  project: Project | null;
  allProjects: Project[];
  onClose: () => void;
  onSelectProject: (project: Project) => void;
}

export function CaseStudyModal({
  project,
  allProjects,
  onClose,
  onSelectProject,
}: CaseStudyModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = Boolean(project);
  const prevProject = project ? getPreviousProject(allProjects, project.id) : null;
  const nextProject = project ? getNextProject(allProjects, project.id) : null;

  useFocusTrap({
    active: isOpen,
    containerRef: dialogRef,
    initialFocusRef: closeButtonRef,
    onEscape: onClose,
  });

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Allow Left/Right arrow navigation between case studies when focus is not inside <video>
  useEffect(() => {
    if (!project) return;
    const onArrowNav = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'VIDEO' || target.tagName === 'INPUT')) return;
      if (event.key === 'ArrowRight' && nextProject && nextProject.id !== project.id) {
        onSelectProject(nextProject);
      } else if (event.key === 'ArrowLeft' && prevProject && prevProject.id !== project.id) {
        onSelectProject(prevProject);
      }
    };
    window.addEventListener('keydown', onArrowNav);
    return () => window.removeEventListener('keydown', onArrowNav);
  }, [project, prevProject, nextProject, onSelectProject]);

  useEffect(() => {
    if (project && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0 });
    }
  }, [project?.id]);

  if (!project) return null;

  const category = getCategoryById(CATEGORIES, project.category);
  const visible = getVisibleCaseStudySections(project);
  const projectIndex = allProjects.findIndex((item) => item.id === project.id);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0c1829]/75 p-0 sm:p-6 lg:p-10"
    >
      <div
        ref={scrollContainerRef}
        className="relative h-full sm:h-auto sm:max-h-[92svh] w-full max-w-[1160px] overflow-y-auto bg-[#ffffff] border-0 sm:border border-[#cfe2f3] shadow-[0_32px_80px_-24px_rgba(12,24,41,0.45)]"
      >
        {/* Sticky modal header bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#cfe2f3] bg-[#f7fafd] px-5 sm:px-10 py-4">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0369a1] truncate">
            <span aria-hidden="true" className="h-[2px] w-3 bg-[#e63228] shrink-0" />
            <span className="truncate">{category?.title ?? 'Selected Work'}</span>
            {projectIndex >= 0 && (
              <>
                <span aria-hidden="true" className="text-[#738aa3]">
                  ·
                </span>
                <span className="tabular-nums text-[#4b6079]">
                  {String(projectIndex + 1).padStart(2, '0')} /{' '}
                  {String(allProjects.length).padStart(2, '0')}
                </span>
              </>
            )}
            {project.year && (
              <>
                <span aria-hidden="true" className="text-[#738aa3]">
                  ·
                </span>
                <span className="tabular-nums text-[#4b6079]">{project.year}</span>
              </>
            )}
            <span aria-hidden="true" className="text-[#738aa3]">
              ·
            </span>
            <span className="tabular-nums text-[#4b6079]">
              {formatAspectLabel(project.aspect)}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#cfe2f3] bg-[#ffffff] px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0c1829] whitespace-nowrap shrink-0 transition-colors hover:border-[#c81e17] hover:text-[#c81e17]"
          >
            <span>Close</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Case study body */}
        <article className="px-5 sm:px-10 lg:px-14 py-8 sm:py-12">
          <h2
            id="case-study-title"
            className="font-serif text-[clamp(34px,5vw,66px)] leading-[1.02] text-[#0c1829]"
          >
            {project.title}
          </h2>
          <p className="mt-4 max-w-[58ch] text-[15px] sm:text-[17px] leading-[1.68] text-[#4b6079]">
            {project.description}
          </p>

          {/* Playable Video Player with Controls & Graceful Fallback */}
          <div className="mt-8">
            <ProjectMedia project={project} mode="case-study" />
          </div>

          {/* Conditional Editorial Case Study Sections (render ONLY when populated) */}
          {visible.concept && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[#cfe2f3] pt-7">
              <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
                The Concept
              </h3>
              <p className="text-[15px] leading-[1.72] text-[#243b53]">{project.concept}</p>
            </div>
          )}

          {visible.direction && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[#cfe2f3] pt-7">
              <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
                Creative Direction
              </h3>
              <p className="text-[15px] leading-[1.72] text-[#243b53]">{project.direction}</p>
            </div>
          )}

          {visible.role && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[#cfe2f3] pt-7">
              <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
                My Contributions
              </h3>
              <ul className="space-y-2 text-[15px] text-[#243b53]">
                {project.role.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {visible.process && project.process && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[#cfe2f3] pt-7">
              <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
                Production Process
              </h3>
              <ol className="space-y-3 text-[15px] text-[#243b53]">
                {project.process.map((step, index) => (
                  <li key={`${step}-${index}`} className="flex gap-4">
                    <span className="font-serif text-[20px] leading-none text-[#0369a1] tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {visible.tools && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[#cfe2f3] pt-7">
              <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
                Tools &amp; Technology
              </h3>
              <p className="text-[15px] text-[#243b53]">{project.tools.join(' · ')}</p>
            </div>
          )}

          {visible.gallery && project.gallery && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 border-t border-[#cfe2f3] pt-7">
              <h3 className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
                Final Output
              </h3>
              <div className="space-y-4">
                {project.gallery.map((src, index) => (
                  <img
                    key={`${src}-${index}`}
                    src={src}
                    alt={`${project.title} frame ${index + 1}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full border border-[#cfe2f3] object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Previous & Next Project Navigation */}
          {nextProject && nextProject.id !== project.id && (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 md:gap-8 items-center border-t border-[#cfe2f3] pt-8">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
                <span aria-hidden="true" className="h-[2px] w-3 bg-[#e63228]" />
                <span>Next Project</span>
              </span>
              <div className="flex flex-wrap items-center justify-between gap-3">
                {prevProject && prevProject.id !== project.id && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(prevProject)}
                    className="group inline-flex min-h-[48px] items-center gap-2.5 border border-[#cfe2f3] bg-[#f7fafd] px-5 py-3 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#0c1829] transition-colors duration-200 hover:border-[#0369a1] hover:text-[#0369a1]"
                  >
                    <ArrowLeft
                      className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
                      aria-hidden="true"
                    />
                    <span>{prevProject.title}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onSelectProject(nextProject)}
                  className="group inline-flex min-h-[48px] items-center gap-3 border border-[#0c1829] bg-[#0c1829] px-6 py-3 text-[12px] font-semibold tracking-[0.16em] uppercase text-[#ffffff] transition-colors duration-200 hover:border-[#0369a1] hover:bg-[#0369a1]"
                >
                  <span>{nextProject.title}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
