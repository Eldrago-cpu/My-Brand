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
      className="border-t border-[#cfe2f3] bg-[#f7fafd] py-20 sm:py-28 lg:py-32 tech-grid-bg"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#0369a1]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#e63228]" />
              <span>Process</span>
            </p>
            <h2
              id="process-heading"
              className="font-serif text-[clamp(38px,5.8vw,82px)] leading-[1.02] text-[#0c1829] max-w-[15ch]"
            >
              From imagination to <em className="italic text-[#0284c7]">execution</em>
              <span className="text-[#e63228]">.</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-end">
            <button
              type="button"
              onClick={() =>
                setActiveIndex((i) => (i - 1 + PROCESS_STAGES.length) % PROCESS_STAGES.length)
              }
              aria-label="Previous process stage"
              className="inline-flex h-11 w-11 items-center justify-center border border-[#cfe2f3] bg-[#ffffff] text-[#0c1829] transition-colors hover:border-[#0369a1] hover:bg-[#0369a1] hover:text-[#ffffff]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => (i + 1) % PROCESS_STAGES.length)}
              aria-label="Next process stage"
              className="inline-flex h-11 w-11 items-center justify-center border border-[#cfe2f3] bg-[#ffffff] text-[#0c1829] transition-colors hover:border-[#0369a1] hover:bg-[#0369a1] hover:text-[#ffffff]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Interactive Stage Progress Rail */}
        <div className="mt-12 relative h-[2px] w-full bg-[#cfe2f3]" aria-hidden="true">
          <div
            className="h-[2px] w-full bg-[#0369a1] origin-left transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${progressScale})` }}
          />
        </div>

        {/* 5 Interactive Stage Selectors (deliberate click + arrow-key activation) */}
        <ol className="grid grid-cols-1 lg:grid-cols-5 border-x border-b border-[#cfe2f3] bg-[#ffffff]">
          {PROCESS_STAGES.map((stage, idx) => {
            const isActive = idx === activeIndex;
            const isCompleted = idx < activeIndex;

            return (
              <li
                key={stage.number}
                className="border-b lg:border-b-0 lg:border-r border-[#cfe2f3] last:border-b-0 lg:last:border-r-0"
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
                      ? 'bg-[#ebf5fe]'
                      : 'bg-[#ffffff] hover:bg-[#f7fafd]'
                  }`}
                >
                  <div className="flex w-full items-baseline justify-between gap-3">
                    <span
                      className={`font-serif text-[40px] leading-none tabular-nums transition-colors ${
                        isActive
                          ? 'text-[#0369a1]'
                          : isCompleted
                            ? 'text-[#0369a1]'
                            : 'text-[#4b6079]'
                      }`}
                    >
                      {stage.number}
                    </span>
                    <span
                      className={`text-[11px] font-semibold tracking-[0.16em] uppercase ${
                        isActive ? 'text-[#c81e17]' : 'text-[#4b6079]'
                      }`}
                    >
                      {isActive ? 'Active' : isCompleted ? 'Passed' : 'Next'}
                    </span>
                  </div>

                  <h3 className="mt-4 font-sans text-[17px] font-semibold leading-snug text-[#0c1829]">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.65] text-[#4b6079]">
                    {stage.description}
                  </p>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Interactive Stage Focal Blueprint Bar */}
        <div
          data-testid="process-stage-focus"
          aria-live="polite"
          className="mt-6 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-center border border-[#cfe2f3] bg-[#ffffff] p-6 sm:p-8 shadow-[0_18px_40px_-28px_rgba(2,132,199,0.22)]"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1] tabular-nums">
              <span aria-hidden="true" className="h-[2px] w-3 bg-[#e63228]" />
              <span>Stage {activeStage.number} of 05</span>
            </p>
            <h3 className="mt-2 font-serif text-[clamp(28px,3vw,42px)] leading-tight text-[#0c1829]">
              {activeStage.title}
            </h3>
            <p className="mt-2.5 max-w-[58ch] text-[15px] leading-[1.68] text-[#1e334a]">
              {activeStage.description}
            </p>
          </div>

          {/* Crisp SVG Pipeline Node Diagram */}
          <div className="w-full" aria-hidden="true">
            <svg viewBox="0 0 420 84" className="w-full h-auto" fill="none">
              <line x1="28" y1="42" x2="392" y2="42" stroke="#cfe2f3" strokeWidth="2" />
              <line
                x1="28"
                y1="42"
                x2={28 + activeIndex * 91}
                y2="42"
                stroke="#0369a1"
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
                        r={19}
                        stroke="#0369a1"
                        strokeOpacity="0.35"
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={42}
                      r={active ? 11 : 7}
                      fill={active ? '#e63228' : reached ? '#0369a1' : '#ffffff'}
                      stroke={active ? '#e63228' : reached ? '#0369a1' : '#738aa3'}
                      strokeWidth="1.75"
                    />
                    <text
                      x={cx}
                      y={76}
                      textAnchor="middle"
                      fill={active ? '#0c1829' : '#4b6079'}
                      fontWeight={active ? '700' : '600'}
                      fontSize="11"
                      fontFamily="Manrope, sans-serif"
                      letterSpacing="0.14em"
                    >
                      {stage.number}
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
