import { ArrowRight, Check, Plus } from 'lucide-react';
import { SERVICES } from '../data/projects';
import { updateSpotlightCoords } from '../utils/dom';

interface ServicesSectionProps {
  selectedServices: string[];
  onToggleService: (serviceTitle: string) => void;
  onProceedToContact: () => void;
  onClearServices: () => void;
}

export function ServicesSection({
  selectedServices,
  onToggleService,
  onProceedToContact,
  onClearServices,
}: ServicesSectionProps) {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="border-t border-[#cfe2f3] bg-[#ffffff] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#0369a1]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#e63228]" />
              <span>Services</span>
            </p>
            <h2
              id="services-heading"
              className="font-serif text-[clamp(38px,5.8vw,82px)] leading-[1.02] text-[#0c1829] max-w-[15ch]"
            >
              A creative production <em className="italic text-[#0284c7]">partner</em>
              <span className="text-[#e63228]">.</span>
            </h2>
          </div>

          <p className="max-w-[44ch] text-[15px] leading-[1.65] text-[#4b6079]">
            Select one or more capabilities below to shape your project brief, then carry your
            selection directly into an enquiry.
          </p>
        </div>

        {/* Screen-reader live selection summary */}
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {selectedServices.length === 0
            ? 'No services currently selected.'
            : `${selectedServices.length} ${selectedServices.length === 1 ? 'service' : 'services'} selected for brief.`}
        </p>

        {/* Interactive 3x3 Pointer-Spotlight Services Matrix */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#cfe2f3] border border-[#cfe2f3]">
          {SERVICES.map((service) => {
            const isSelected = selectedServices.includes(service.title);

            return (
              <button
                key={service.number}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${isSelected ? 'Remove' : 'Select'} ${service.title}`}
                onClick={() => onToggleService(service.title)}
                onPointerMove={updateSpotlightCoords}
                className={`spotlight-card group flex min-h-[248px] flex-col justify-between p-7 sm:p-8 text-left transition-colors duration-200 ${
                  isSelected ? 'bg-[#ebf5fe]' : 'bg-[#ffffff] hover:bg-[#f7fafd]'
                }`}
              >
                <div className="relative z-10 w-full">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`text-[11px] font-semibold tracking-[0.2em] tabular-nums transition-colors ${
                        isSelected ? 'text-[#c81e17]' : 'text-[#0369a1]'
                      }`}
                    >
                      {service.number}
                    </span>
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center border transition-colors ${
                        isSelected
                          ? 'border-[#c81e17] bg-[#c81e17] text-[#ffffff]'
                          : 'border-[#cfe2f3] bg-[#f7fafd] text-[#4b6079] group-hover:border-[#0369a1] group-hover:text-[#0369a1]'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-[clamp(24px,2.2vw,30px)] leading-[1.12] text-[#0c1829]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.62] text-[#4b6079]">
                    {service.description}
                  </p>
                </div>

                <span
                  className={`relative z-10 mt-8 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                    isSelected ? 'text-[#c81e17]' : 'text-[#0369a1]'
                  }`}
                >
                  <span>{isSelected ? 'Selected for brief' : 'Add to enquiry'}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Scope Action Strip when services are selected */}
        {selectedServices.length > 0 && (
          <div
            data-testid="services-brief-bar"
            className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#0369a1] bg-[#ebf5fe] px-6 py-4 shadow-[0_14px_30px_-20px_rgba(2,132,199,0.28)]"
          >
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0369a1] tabular-nums">
                <span aria-hidden="true" className="h-[2px] w-3 bg-[#e63228]" />
                <span>
                  {selectedServices.length}{' '}
                  {selectedServices.length === 1 ? 'service selected' : 'services selected'}
                </span>
              </p>
              <p className="mt-1 text-[14px] font-medium text-[#0c1829] truncate">
                {selectedServices.join(' · ')}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onClearServices}
                className="min-h-[44px] px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4b6079] hover:text-[#c81e17] transition-colors whitespace-nowrap shrink-0"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onProceedToContact}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#0c1829] px-5 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#ffffff] transition-colors hover:bg-[#0369a1] whitespace-nowrap shrink-0"
              >
                <span>Proceed to enquiry</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
