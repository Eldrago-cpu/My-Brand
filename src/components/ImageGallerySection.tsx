import { useState } from 'react';
import { X } from 'lucide-react';
import type { PortfolioImage } from '../data/projects';

interface ImageGallerySectionProps {
  images: PortfolioImage[];
}

export function ImageGallerySection({ images }: ImageGallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [lightboxImage, setLightboxImage] = useState<PortfolioImage | null>(null);

  // Remain completely hidden while no real still images are configured.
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
      className="border-t border-[#cfe2f3] bg-[#f7fafd] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <p className="mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#0284c7]">
          <span aria-hidden="true" className="h-[2px] w-4 bg-[#e63228]" />
          <span>Visual Design &amp; Image Creation</span>
        </p>
        <h2
          id="images-heading"
          className="font-serif text-[clamp(38px,5.8vw,82px)] leading-[1.02] text-[#0c1829] max-w-[15ch]"
        >
          Stills with <em className="italic text-[#0284c7]">intent</em>
          <span className="text-[#e63228]">.</span>
        </h2>
        <p className="mt-5 max-w-[54ch] text-[15px] sm:text-[16px] leading-[1.65] text-[#4b6079]">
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
                className={`min-h-[40px] px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase border transition-colors ${
                  activeCategory === cat
                    ? 'border-[#0284c7] bg-[#0284c7] text-[#ffffff]'
                    : 'border-[#cfe2f3] bg-[#ffffff] text-[#4b6079] hover:border-[#0284c7] hover:text-[#0c1829]'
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
                className="overflow-hidden bg-[#ffffff] border border-[#cfe2f3]"
                style={{ aspectRatio: image.aspect || '1/1' }}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-2.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#4b6079]">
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
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0c1829]/85 p-6"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close image viewer"
            className="fixed top-5 right-5 inline-flex min-h-[44px] items-center gap-2 border border-[#cfe2f3] bg-[#ffffff] px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#0c1829] hover:border-[#e63228] hover:text-[#e63228]"
          >
            <span>Close</span>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <img
            src={lightboxImage.src}
            alt={lightboxImage.alt}
            referrerPolicy="no-referrer"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90svh] max-w-full object-contain"
          />
        </div>
      )}
    </section>
  );
}
