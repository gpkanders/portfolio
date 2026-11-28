import { useState, useEffect } from 'react';

//comment
const thumbModules = import.meta.glob('/src/4gallery/*.{jpg,jpeg}', {
  eager: true,
  import: 'default',
  query: '?w=400;700;1000&aspect=1:1&format=webp&as=srcset',
});

const fullModules = import.meta.glob('/src/4gallery/*.{jpg,jpeg}', {
  eager: true,
  import: 'default',
  query: '?w=1600&format=webp',
});

const images = Object.keys(thumbModules).map((path) => ({
  thumbSrc: thumbModules[path],
  fullSrc: fullModules[path],
  alt: path.split('/').pop(),
}));

export default function Gallery() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const isOpen = selectedIndex !== null;

  const showPrev = () => setSelectedIndex((i) => (i - 1 + images.length) % images.length);
  const showNext = () => setSelectedIndex((i) => (i + 1) % images.length);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Preload neighbors so clicking through feels instant
  useEffect(() => {
    if (!isOpen) return;
    [selectedIndex - 1, selectedIndex + 1].forEach((i) => {
      new Image().src = images[(i + images.length) % images.length].fullSrc;
    });
  }, [isOpen, selectedIndex]);

  return (
    <div style={styles.wrapper}>
      <div style={styles.grid}>
        {images.map((img, i) => (
          <div key={img.thumbSrc} style={styles.cell} onClick={() => setSelectedIndex(i)}>
            <img
              srcSet={img.thumbSrc}
              sizes="(max-width: 463px) 100vw, 310px"
              alt={img.alt}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              style={styles.image}
              className="gallery-thumb"
            />
          </div>
        ))}
      </div>

      {/* Expanded view now loads the 1600px version, not the original
          full-resolution file — still far smaller than an unprocessed
          camera JPG, but sharp enough for near-fullscreen display. */}
      <div
        className={`gallery-backdrop ${isOpen ? 'is-active' : ''}`}
        onClick={() => setSelectedIndex(null)}
      >
        {isOpen && (
          <>
            <img
              src={images[selectedIndex].fullSrc}
              alt={images[selectedIndex].alt}
              className="gallery-expanded"
              onClick={(e) => e.stopPropagation()}
            />
            <ArrowButton direction="prev" onClick={showPrev} />
            <ArrowButton direction="next" onClick={showNext} />
          </>
        )}
      </div>

      <style>{`
        .gallery-cell {
          position: relative;
        }
        .gallery-thumb {
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
                      box-shadow 0.25s ease;
        }
        .gallery-thumb:hover {
          transform: scale(1.06);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
        }

        .gallery-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0);
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          transition: background 0.25s ease;
          z-index: 1000;
        }
        .gallery-backdrop.is-active {
          background: rgba(0, 0, 0, 0.85);
          pointer-events: auto;
        }

        .gallery-expanded {
          width: auto;
          height: auto;
          max-width: 85vw;
          max-height: 85vh;
          object-fit: contain;
          border-radius: 8px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
          opacity: 0;
          transform: scale(0.85);
          transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
                      opacity 0.3s ease;
          cursor: default;
        }
        .gallery-backdrop.is-active .gallery-expanded {
          opacity: 1;
          transform: scale(1);
        }

        @media (prefers-reduced-motion: reduce) {
          .gallery-thumb,
          .gallery-backdrop,
          .gallery-expanded {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}

/**
 * @param {'prev' | 'next'} props.direction - side and icon
 */
function ArrowButton({ direction, onClick }) {
  const isPrev = direction === 'prev';
  return (
    <button
      type="button"
      aria-label={isPrev ? 'Previous photo' : 'Next photo'}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`absolute top-1/2 -translate-y-1/2 ${isPrev ? 'left-2 sm:left-6' : 'right-2 sm:right-6'} flex size-11 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-6" aria-hidden="true">
        <path d={isPrev ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
      </svg>
    </button>
  );
}

const styles = {
  wrapper: {
    paddingTop: '80px',
    paddingRight: '24px',
    paddingBottom: '24px',
    paddingLeft: '24px',
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '16px',
  },
  cell: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: '8px',
    aspectRatio: '1 / 1',
    cursor: 'pointer',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
};
