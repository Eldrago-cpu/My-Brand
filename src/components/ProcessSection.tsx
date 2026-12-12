import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PROCESS_STAGES } from '../data/projects';

export function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stageButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeStage = PROCESS_STAGES[activeIndex] ?? PROCESS_STAGES[0];
  const progressScale = (activeIndex + 1) / PROCESS_STAGES.length;

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = -1;
    if (event.key === 'ArrowRight') {
      nextIdx = (idx + 1) % PROCESS_STAGES.length;
    } else if (event.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + PROCESS_STAGES.length) % PROCESS_STAGES.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = PROCESS_STAGES.length - 1;
    }

    if (nextIdx >= 0) {
      event.preventDefault();
      setActiveIndex(nextIdx);
      stageButtonRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="bg-[var(--bg)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2
            id="process-heading"
            className="font-serif text-[clamp(2.35rem,5.2vw,4.5rem)] leading-[1.04] text-[var(--text)] max-w-[16ch]"
          >
            Five stages from concept to delivery.
          </h2>

          <div className="flex items-center gap-2 self-start lg:self-end">
            <button
              type="button"
              onClick={() =>
                setActiveIndex((i) => (i - 1 + PROCESS_STAGES.length) % PROCESS_STAGES.length)
              }
              aria-label="Previous process stage"
              className="inline-flex h-11 w-11 items-center justify-center border border-[var(--line-ui)] bg-[var(--surface)] text-[var(--text)] transition-colors duration-150 hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--surface)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => (i + 1) % PROCESS_STAGES.length)}
              aria-label="Next process stage"
              className="inline-flex h-11 w-11 items-center justify-center border border-[var(--line-ui)] bg-[var(--surface)] text-[var(--text)] transition-colors duration-150 hover:bg-[var(--accent)] hover:border-[var(--accent)] hover:text-[var(--surface)]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Sequential Stage Progress Rail */}
        <div className="mt-12 relative h-[2px] w-full bg-[var(--line)]" aria-hidden="true">
          <div
            className="h-[2px] w-full bg-[var(--accent)] origin-left transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${progressScale})` }}
          />
        </div>

        {/* 5 Real Sequential Production Stages (step numbers preserved per Rule 10 for true sequences) */}
        <ol className="grid grid-cols-1 lg:grid-cols-5 border-x border-b border-[var(--line)] bg-[var(--surface)]">
          {PROCESS_STAGES.map((stage, idx) => {
            const isActive = idx === activeIndex;
            const isCompleted = idx < activeIndex;
            const stepNum = idx + 1;

            return (
              <li
                key={stage.number}
                className="border-b lg:border-b-0 lg:border-r border-[var(--line)] last:border-b-0 lg:last:border-r-0"
              >
                <button
                  ref={(el) => {
                    stageButtonRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(event) => handleStageKeyDown(event, idx)}
                  className={`flex h-full w-full flex-col items-start p-6 sm:p-7 text-left transition-colors duration-200 ${
                    isActive
                      ? 'bg-[var(--surface-sky)]'
                      : 'bg-[var(--surface)] hover:bg-[var(--bg)]'
                  }`}
                >
                  <div className="flex w-full items-baseline justify-between gap-3">
                    <span
                      className={`font-serif text-[2.25rem] leading-none tabular-nums transition-colors duration-150 ${
                        isActive || isCompleted ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {stepNum}
                    </span>
                    <span
                      className={`text-[0.8125rem] font-medium ${
                        isActive ? 'text-[var(--mark)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {isActive ? 'Current' : isCompleted ? 'Completed' : 'Next'}
                    </span>
                  </div>

                  <h3 className="mt-4 font-sans text-[1.0625rem] font-semibold leading-snug text-[var(--text)]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-[0.9375rem] leading-[1.5] text-[var(--text-muted)]">
                    {stage.description}
                  </p>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Active Stage Focal Summary + Pipeline Diagram */}
        <div
          data-testid="process-stage-focus"
          aria-live="polite"
          className="mt-6 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-center border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8"
        >
          <div>
            <p className="text-[0.875rem] font-medium text-[var(--text-muted)] tabular-nums">
              Step {activeIndex + 1} of {PROCESS_STAGES.length}
            </p>
            <h3 className="mt-1.5 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-[var(--text)]">
              {activeStage.title}
            </h3>
            <p className="mt-2.5 max-w-[58ch] text-[1rem] leading-[1.55] text-[var(--text-muted)]">
              {activeStage.description}
            </p>
          </div>

          <div className="w-full" aria-hidden="true">
            <svg viewBox="0 0 420 84" className="w-full h-auto" fill="none">
              <line x1="28" y1="42" x2="392" y2="42" stroke="var(--line)" strokeWidth="2" />
              <line
                x1="28"
                y1="42"
                x2={28 + activeIndex * 91}
                y2="42"
                stroke="var(--accent)"
                strokeWidth="2.5"
              />
              {PROCESS_STAGES.map((stage, idx) => {
                const cx = 28 + idx * 91;
                const active = idx === activeIndex;
                const reached = idx <= activeIndex;
                return (
                  <g key={stage.number}>
                    {active && (
                      <circle
                        cx={cx}
                        cy={42}
                        r={18}
                        stroke="var(--accent)"
                        strokeOpacity="0.35"
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={42}
                      r={active ? 10 : 7}
                      fill={
                        active ? 'var(--mark)' : reached ? 'var(--accent)' : 'var(--surface)'
                      }
                      stroke={
                        active ? 'var(--mark)' : reached ? 'var(--accent)' : 'var(--line-ui)'
                      }
                      strokeWidth="1.75"
                    />
                    <text
                      x={cx}
                      y={76}
                      textAnchor="middle"
                      fill={active ? 'var(--text)' : 'var(--text-muted)'}
                      fontWeight={active ? '600' : '500'}
                      fontSize="12"
                      fontFamily="var(--font-sans)"
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
