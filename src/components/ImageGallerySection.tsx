import { useState } from 'react';
import { X } from 'lucide-react';
import type { PortfolioImage } from '../data/projects';

interface ImageGallerySectionProps {
  images: PortfolioImage[];
}

export function ImageGallerySection({ images }: ImageGallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [lightboxImage, setLightboxImage] = useState<PortfolioImage | null>(null);

  if (images.length === 0) {
    return null;
  }

  const categories = ['all', ...Array.from(new Set(images.map((item) => item.category)))];
  const visibleImages =
    activeCategory === 'all'
      ? images
      : images.filter((item) => item.category === activeCategory);

  return (
    <section
      id="images"
      aria-labelledby="images-heading"
      className="border-t border-[var(--line)] bg-[var(--bg)] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <h2
          id="images-heading"
          className="font-serif text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.04] text-[var(--text)] max-w-[15ch]"
        >
          Stills with intent
        </h2>
        <p className="mt-5 max-w-[54ch] text-[1rem] leading-[1.65] text-[var(--text-muted)]">
          Photorealistic imagery, product visualisation, fashion editorials, character design,
          advertising visuals, brand graphics and social designs.
        </p>

        {categories.length > 2 && (
          <div
            role="group"
            aria-label="Filter still images"
            className="mt-8 flex flex-wrap gap-2.5"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
                className={`min-h-[44px] px-4 py-2 text-[0.875rem] font-medium border transition-colors ${
                  activeCategory === cat
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--surface)]'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 columns-1 sm:columns-2 lg:columns-3 gap-6">
          {visibleImages.map((image, index) => (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => setLightboxImage(image)}
              aria-label={`Enlarge: ${image.alt}`}
              className="group mb-6 block w-full break-inside-avoid text-left"
            >
              <div
                className="overflow-hidden bg-[var(--surface)] border border-[var(--line)]"
                style={{ aspectRatio: image.aspect || '1/1' }}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  width={1200}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-2.5 text-[0.8125rem] font-medium text-[var(--text-muted)]">
                {image.category}
              </p>
            </button>
          ))}
        </div>
      </div>

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt}
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--surface-cinema)]/85 p-6"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close image viewer"
            className="fixed top-5 right-5 inline-flex min-h-[44px] items-center gap-2 border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-[0.875rem] font-medium text-[var(--text)] hover:border-[var(--mark)] hover:text-[var(--mark)]"
          >
            <span>Close</span>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <img
            src={lightboxImage.src}
            alt={lightboxImage.alt}
            width={1600}
            height={1200}
            referrerPolicy="no-referrer"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90svh] max-w-full object-contain"
          />
        </div>
      )}
    </section>
  );
}
