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
      className="bg-[var(--surface-sky)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-14">
        <h2
          id="contact-heading"
          className="font-serif text-[clamp(2.6rem,6.4vw,5.75rem)] leading-[1.0] tracking-[-0.02em] text-[var(--text)] max-w-[13ch]"
        >
          Have an idea worth bringing to{' '}
          <span className="whitespace-nowrap">
            <span className="frame-mark italic font-normal">life</span>?
          </span>
        </h2>

        <p className="mt-6 max-w-[52ch] text-[1.0625rem] sm:text-[1.125rem] leading-[1.55] text-[var(--text-muted)]">
          Planning a brand campaign, an AI short film, or a new visual direction? Write directly
          and let’s build it.
        </p>

        {selectedServices.length > 0 && (
          <div className="mt-8 border border-[var(--line)] bg-[var(--surface)] px-5 py-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[0.875rem] font-medium text-[var(--text-muted)]">
                Selected brief scope
              </span>
              <button
                type="button"
                onClick={onClearServices}
                className="min-h-[44px] px-2 text-[0.875rem] font-medium text-[var(--text-muted)] hover:text-[var(--mark)] transition-colors duration-150"
              >
                Clear all
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.9375rem] font-medium text-[var(--text)]">
              {selectedServices.map((service) => (
                <span key={service} className="inline-flex items-center gap-1">
                  <span>{service}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveService(service)}
                    aria-label={`Remove ${service} from enquiry`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--text-muted)] hover:text-[var(--mark)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-9 flex flex-wrap items-center gap-3.5">
          <a
            href={mailtoHref}
            className="inline-flex min-h-[48px] items-center justify-center bg-[var(--accent)] px-7 py-3 text-[0.9375rem] font-medium text-[var(--surface)] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[var(--accent-hover)]"
          >
            Start a conversation
          </a>

          {CONTACT.links.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 border border-[var(--line-ui)] bg-[var(--surface)] px-6 py-3 text-[0.9375rem] font-medium text-[var(--text)] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[var(--text)]"
            >
              <span>{link.label}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <span className="text-[0.875rem] font-medium text-[var(--text-muted)]">Email</span>
            <a
              href={mailtoHref}
              className="inline-flex min-h-[44px] items-center font-serif text-[1.625rem] sm:text-[1.95rem] leading-none text-[var(--text)] hover:text-[var(--accent)] transition-colors duration-150"
            >
              {CONTACT.email}
            </a>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--line-ui)] bg-[var(--surface)] px-4 py-2 text-[0.875rem] font-medium text-[var(--text)] transition-colors duration-150 hover:border-[var(--text)]"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span className="text-[var(--accent)]">Email copied</span>
                </>
              ) : copyStatus === 'failed' ? (
                <span className="text-[var(--mark)]">Copy unavailable, select email</span>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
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
