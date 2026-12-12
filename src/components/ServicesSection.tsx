import { ArrowRight, Check, Plus } from 'lucide-react';
import { SERVICES } from '../data/projects';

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
      className="bg-[var(--surface)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2
            id="services-heading"
            className="font-serif text-[clamp(2.35rem,5.2vw,4.5rem)] leading-[1.04] text-[var(--text)] max-w-[16ch]"
          >
            Production services
          </h2>

          <p className="max-w-[46ch] text-[1rem] sm:text-[1.0625rem] leading-[1.55] text-[var(--text-muted)]">
            Select any capabilities below to shape your brief and carry them straight into an
            enquiry.
          </p>
        </div>

        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {selectedServices.length === 0
            ? 'No services currently selected.'
            : `${selectedServices.length} ${selectedServices.length === 1 ? 'service' : 'services'} selected for brief.`}
        </p>

        {/* Clean 3x3 Capabilities Matrix (no decorative 01-09 numbers, no radial spotlights) */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICES.map((service) => {
            const isSelected = selectedServices.includes(service.title);

            return (
              <button
                key={service.number}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${isSelected ? 'Remove' : 'Select'} ${service.title}`}
                onClick={() => onToggleService(service.title)}
                className={`group flex min-h-[224px] flex-col justify-between border p-7 text-left transition-colors duration-150 ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--surface-sky)]'
                    : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-ui)] hover:bg-[var(--surface)]'
                }`}
              >
                <div className="w-full">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-serif text-[clamp(1.45rem,2vw,1.8rem)] leading-[1.15] text-[var(--text)]">
                      {service.title}
                    </h3>
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border transition-colors duration-150 ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--surface)]'
                          : 'border-[var(--line-ui)] bg-[var(--surface)] text-[var(--text-muted)] group-hover:border-[var(--text)] group-hover:text-[var(--text)]'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </div>

                  <p className="mt-3 text-[0.9375rem] leading-[1.55] text-[var(--text-muted)]">
                    {service.description}
                  </p>
                </div>

                <span
                  className={`mt-6 inline-flex items-center gap-2 text-[0.875rem] font-medium transition-colors duration-150 ${
                    isSelected
                      ? 'text-[var(--mark)]'
                      : 'text-[var(--accent)] group-hover:text-[var(--accent-hover)]'
                  }`}
                >
                  <span>{isSelected ? 'Added to brief' : 'Add to brief'}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Scope Action Strip */}
        {selectedServices.length > 0 && (
          <div
            data-testid="services-brief-bar"
            className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[var(--accent)] bg-[var(--surface-sky)] px-6 py-5"
          >
            <div className="min-w-0">
              <p className="text-[0.875rem] font-medium text-[var(--accent)] tabular-nums">
                {selectedServices.length}{' '}
                {selectedServices.length === 1 ? 'service selected' : 'services selected'}
              </p>
              <p className="mt-1 text-[0.9375rem] font-medium text-[var(--text)] truncate">
                {selectedServices.join(', ')}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onClearServices}
                className="min-h-[44px] px-4 py-2 text-[0.875rem] font-medium text-[var(--text-muted)] hover:text-[var(--mark)] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onProceedToContact}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--accent)] px-5 py-2 text-[0.875rem] font-medium text-[var(--surface)] transition-colors duration-150 hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
              >
                <span>Carry to enquiry</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
