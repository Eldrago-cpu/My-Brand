import { useEffect, useState } from 'react';

export function useActiveSection(sectionIds: string[], defaultSection = 'home'): string {
  const [activeId, setActiveId] = useState<string>(defaultSection);
  const key = sectionIds.join(',');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    // Track visible pixel height instead of ratio so very tall sections (e.g. #work)
    // stay accurately highlighted while filling the viewport.
    const visibleHeights = new Map<string, number>();

    const selectActive = () => {
      if (window.scrollY < 80) {
        setActiveId('home');
        return;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveId(sectionIds[sectionIds.length - 1] ?? 'contact');
        return;
      }

      let bestId: string | null = null;
      let bestHeight = 0;
      for (const id of sectionIds) {
        const height = visibleHeights.get(id) ?? 0;
        if (height > bestHeight) {
          bestHeight = height;
          bestId = id;
        }
      }

      if (bestId) {
        setActiveId(bestId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleHeights.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRect.height : 0,
          );
        }
        selectActive();
      },
      {
        rootMargin: '-84px 0px -28% 0px',
        threshold: [0, 0.05, 0.15, 0.3, 0.5, 0.75, 1],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    window.addEventListener('scroll', selectActive, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', selectActive);
    };
  }, [key]);

  return activeId;
}
