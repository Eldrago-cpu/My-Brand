import { useEffect } from 'react';
import {
  SPOTLIGHT_SELECTOR,
  classifySpotlightSurface,
  computeRelativePointer,
  computeSpotlightRadius,
  getSpotlightKind,
  lerp,
} from '../utils/spotlight';

const LERP_FACTOR = 0.24;
const SETTLE_THRESHOLD = 0.35;

export function PointerSpotlight() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointerQuery.matches) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let activeEl: HTMLElement | null = null;
    let rafId: number | null = null;

    let pointerClientX = 0;
    let pointerClientY = 0;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let currentOx = 0;
    let currentOy = 0;
    let targetOx = 0;
    let targetOy = 0;

    const applyCoords = (el: HTMLElement, x: number, y: number, ox: number, oy: number) => {
      el.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
      el.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
      el.style.setProperty('--spot-ox', `${ox.toFixed(1)}px`);
      el.style.setProperty('--spot-oy', `${oy.toFixed(1)}px`);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const step = () => {
      rafId = null;
      if (!activeEl) return;

      if (reducedMotionQuery.matches) {
        currentX = targetX;
        currentY = targetY;
        currentOx = targetOx;
        currentOy = targetOy;
        applyCoords(activeEl, currentX, currentY, currentOx, currentOy);
        return;
      }

      currentX = lerp(currentX, targetX, LERP_FACTOR);
      currentY = lerp(currentY, targetY, LERP_FACTOR);
      currentOx = lerp(currentOx, targetOx, LERP_FACTOR);
      currentOy = lerp(currentOy, targetOy, LERP_FACTOR);
      applyCoords(activeEl, currentX, currentY, currentOx, currentOy);

      const remaining =
        Math.abs(targetX - currentX) +
        Math.abs(targetY - currentY) +
        Math.abs(targetOx - currentOx) +
        Math.abs(targetOy - currentOy);

      if (remaining > SETTLE_THRESHOLD) {
        rafId = window.requestAnimationFrame(step);
      } else {
        currentX = targetX;
        currentY = targetY;
        currentOx = targetOx;
        currentOy = targetOy;
        applyCoords(activeEl, currentX, currentY, currentOx, currentOy);
      }
    };

    const scheduleStep = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const deactivate = () => {
      stopLoop();
      if (activeEl) {
        activeEl.setAttribute('data-spotlight', 'idle');
        activeEl = null;
      }
    };

    const resolveTarget = (rawTarget: EventTarget | null): HTMLElement | null => {
      if (!(rawTarget instanceof Element)) return null;
      const candidate = rawTarget.closest(SPOTLIGHT_SELECTOR);
      if (!(candidate instanceof HTMLElement)) return null;
      if (candidate.classList.contains('sr-only') || candidate.hasAttribute('data-no-spotlight')) {
        return null;
      }
      return candidate;
    };

    const activate = (el: HTMLElement, clientX: number, clientY: number) => {
      if (activeEl && activeEl !== el) {
        activeEl.setAttribute('data-spotlight', 'idle');
      }

      const style = window.getComputedStyle(el);
      if (style.position === 'static') {
        el.setAttribute('data-spotlight-pos', 'rel');
      }

      const kind = getSpotlightKind(el.tagName);
      const { tone, surface } =
        kind === 'heading'
          ? { tone: 'light' as const, surface: 'transparent' as const }
          : classifySpotlightSurface(style.backgroundColor);

      const rect = el.getBoundingClientRect();
      const radius = computeSpotlightRadius(rect.width, rect.height, kind);
      const rel = computeRelativePointer(clientX, clientY, rect);

      el.setAttribute('data-spotlight-kind', kind);
      el.setAttribute('data-spotlight-tone', tone);
      el.setAttribute('data-spotlight-surface', surface);
      el.style.setProperty('--spot-r', `${radius}px`);

      // Initialize at exact entry point so the light blooms where the cursor enters
      currentX = rel.x;
      currentY = rel.y;
      targetX = rel.x;
      targetY = rel.y;
      currentOx = rel.nx * 10;
      currentOy = rel.ny * 8;
      targetOx = currentOx;
      targetOy = currentOy;
      applyCoords(el, currentX, currentY, currentOx, currentOy);

      el.setAttribute('data-spotlight', 'active');
      activeEl = el;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        return;
      }

      pointerClientX = event.clientX;
      pointerClientY = event.clientY;

      const candidate = resolveTarget(event.target);
      if (!candidate) {
        deactivate();
        return;
      }

      if (candidate !== activeEl) {
        activate(candidate, event.clientX, event.clientY);
        return;
      }

      const rect = activeEl.getBoundingClientRect();
      const rel = computeRelativePointer(event.clientX, event.clientY, rect);
      targetX = rel.x;
      targetY = rel.y;
      targetOx = rel.nx * 10;
      targetOy = rel.ny * 8;
      scheduleStep();
    };

    const handleScroll = () => {
      if (!activeEl) return;
      const underPointer = document.elementFromPoint(pointerClientX, pointerClientY);
      const candidate = resolveTarget(underPointer);
      if (!candidate || candidate !== activeEl) {
        deactivate();
        return;
      }
      const rect = activeEl.getBoundingClientRect();
      const rel = computeRelativePointer(pointerClientX, pointerClientY, rect);
      targetX = rel.x;
      targetY = rel.y;
      targetOx = rel.nx * 10;
      targetOy = rel.ny * 8;
      scheduleStep();
    };

    const handlePointerLeave = () => {
      deactivate();
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      deactivate();
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return null;
}
