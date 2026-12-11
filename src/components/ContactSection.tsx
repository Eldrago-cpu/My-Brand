import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { CONTACT } from '../data/projects';
import { buildMailtoHref } from '../utils/portfolio';
import { copyTextToClipboard } from '../utils/dom';

interface ContactSectionProps {
  selectedServices: string[];
  onRemoveService: (serviceTitle: string) => void;
  onClearServices: () => void;
}

export function ContactSection({
  selectedServices,
  onRemoveService,
  onClearServices,
}: ContactSectionProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timerRef = useRef<number | null>(null);

  const mailtoHref = buildMailtoHref(CONTACT.email, selectedServices);

  const handleCopyEmail = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const succeeded = await copyTextToClipboard(CONTACT.email);
    setCopyStatus(succeeded ? 'copied' : 'failed');
    timerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      timerRef.current = null;
    }, 2600);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden border-t border-[#bae6fd] py-16 sm:py-24 lg:py-28"
      style={{
        background: 'linear-gradient(155deg, #ebf5fe 0%, #d6ecfc 62%, #c7e4fb 100%)',
      }}
    >
      {/* Subtle architectural sky-white diagonal highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[34%] bg-[#ffffff]/45"
        style={{ clipPath: 'polygon(22% 0, 100% 0, 100% 100%, 0% 100%)' }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <p className="mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#0369a1]">
          <span aria-hidden="true" className="h-[2px] w-4 bg-[#e63228]" />
          <span>Contact</span>
        </p>

        <h2
          id="contact-heading"
          className="font-serif text-[clamp(44px,7.2vw,108px)] leading-[1.0] tracking-[-0.015em] text-[#0c1829] max-w-[13ch]"
        >
          Have an idea worth bringing to <em className="italic text-[#0284c7]">life</em>
          <span className="text-[#e63228]">?</span>
        </h2>

        <p className="mt-6 max-w-[54ch] text-[15px] sm:text-[17px] leading-[1.68] text-[#1e334a]">
          Whether you’re developing a brand campaign, producing a cinematic AI film or looking for
          fresh creative direction, let’s make something remarkable.
        </p>

        {selectedServices.length > 0 && (
          <div className="mt-7 border-y border-[#93c5fd] bg-[#ffffff]/80 px-5 py-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0369a1]">
                <span aria-hidden="true" className="h-[2px] w-3 bg-[#e63228]" />
                <span>Selected scope</span>
              </span>
              <button
                type="button"
                onClick={onClearServices}
                className="min-h-[36px] px-2 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4b6079] hover:text-[#c81e17] transition-colors"
              >
                Clear all
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] font-medium text-[#0c1829]">
              {selectedServices.map((service) => (
                <span key={service} className="inline-flex items-center gap-1">
                  <span>{service}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveService(service)}
                    aria-label={`Remove ${service} from enquiry`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center text-[#4b6079] hover:text-[#c81e17]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <a
            href={mailtoHref}
            className="inline-flex min-h-[50px] items-center justify-center bg-[#0c1829] px-7 py-3.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#ffffff] whitespace-nowrap shrink-0 border border-[#0c1829] transition-colors duration-200 hover:bg-[#0369a1] hover:border-[#0369a1]"
          >
            Start a conversation
          </a>

          {CONTACT.links.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center gap-2 border border-[#0c1829]/25 bg-[#ffffff] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0c1829] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#0369a1] hover:text-[#0369a1]"
            >
              <span>{link.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-[#93c5fd]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#0369a1]">
              Direct email
            </span>
            <a
              href={mailtoHref}
              className="inline-flex min-h-[44px] items-center font-serif text-[26px] sm:text-[30px] leading-none text-[#0c1829] hover:text-[#0369a1] transition-colors"
            >
              {CONTACT.email}
            </a>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#93c5fd] bg-[#ffffff] px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#0c1829] transition-colors hover:border-[#0369a1] hover:text-[#0369a1]"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#c81e17]" aria-hidden="true" />
                  <span className="text-[#0369a1]">Email copied</span>
                </>
              ) : copyStatus === 'failed' ? (
                <span className="text-[#c81e17]">Copy unavailable · Select email</span>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy email</span>
                </>
              )}
            </button>

            <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {copyStatus === 'copied'
                ? `${CONTACT.email} copied to clipboard.`
                : copyStatus === 'failed'
                  ? `Unable to copy automatically. Email address is ${CONTACT.email}.`
                  : ''}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
