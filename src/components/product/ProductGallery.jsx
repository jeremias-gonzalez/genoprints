import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

const Chevron = ({ dir }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
);

const SWIPE_PX = 60;

/**
 * Galería de fotos: deslizar con el dedo, flechas del teclado, miniaturas y
 * foto ampliada con zoom (clic para acercar, mover el mouse para recorrerla).
 */
const ProductGallery = ({ images, name, aspectClass }) => {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(null); // { x, y } en % cuando está acercada
  const count = images.length;
  const go = useCallback(
    (step) => {
      if (count < 2) return;
      setZoom(null);
      setIndex((i) => (i + step + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (!lightbox) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, go]);

  const onDragEnd = (_, info) => {
    if (info.offset.x < -SWIPE_PX) go(1);
    else if (info.offset.x > SWIPE_PX) go(-1);
  };

  const src = images[index];
  // Desktop: tres miniaturas en columna. Con más de tres fotos, la ventana se corre
  // para que la foto que se ve siempre esté entre las tres.
  const VISIBLE = 3;
  const start = Math.min(Math.max(index - 1, 0), Math.max(count - VISIBLE, 0));
  const thumbs = images.slice(start, start + VISIBLE).map((img, k) => ({ img, i: start + k }));
  const hasThumbs = count > 1;

  const arrowClass =
    'absolute top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-geno-900 ring-1 ring-geno-100 transition-colors hover:bg-geno-700 hover:text-white focus-visible:outline-2 focus-visible:outline-geno-700';

  return (
    <div className={hasThumbs ? 'sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,3.4fr)] sm:gap-3' : ''}>
      {hasThumbs && (
        <div className="hidden sm:grid sm:grid-rows-3 sm:gap-3" role="tablist" aria-label="Elegir foto">
          {thumbs.map(({ img, i }, k) => {
            const hiddenAfter = k === VISIBLE - 1 ? count - (start + VISIBLE) : 0;
            return (
              <button
                key={img + i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Ver foto ${i + 1} de ${count}`}
                onClick={() => {
                  setZoom(null);
                  setIndex(i);
                }}
                className={`relative min-h-0 overflow-hidden rounded-[14px] bg-geno-50 transition-[box-shadow,opacity] ${
                  i === index ? 'ring-2 ring-geno-700 ring-offset-2' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />
                {hiddenAfter > 0 && (
                  <span className="absolute bottom-2 right-2 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-geno-900">
                    +{hiddenAfter}
                  </span>
                )}
              </button>
            );
          })}
          {/* Si hay 2 fotos, completa la columna para que mantenga la altura */}
          {Array.from({ length: Math.max(VISIBLE - thumbs.length, 0) }).map((_, k) => (
            <span key={`empty-${k}`} aria-hidden="true" />
          ))}
        </div>
      )}
      <div
        className={`relative ${aspectClass} w-full overflow-hidden rounded-[20px] bg-white`}
        tabIndex={0}
        role="region"
        aria-roledescription="galería"
        aria-label={`Fotos de ${name}`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(-1);
          if (e.key === 'ArrowRight') go(1);
          if (e.key === 'Enter') setLightbox(true);
        }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img
            key={src}
            src={src}
            alt={count > 1 ? `${name}, foto ${index + 1} de ${count}` : name}
            draggable={false}
            drag={count > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={onDragEnd}
            onTap={() => setLightbox(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 h-full w-full cursor-zoom-in touch-pan-y select-none object-cover"
          />
        </AnimatePresence>

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} className={`${arrowClass} left-3 hidden sm:flex`} aria-label="Foto anterior">
              <Chevron dir="left" />
            </button>
            <button type="button" onClick={() => go(1)} className={`${arrowClass} right-3 hidden sm:flex`} aria-label="Foto siguiente">
              <Chevron dir="right" />
            </button>
            {/* Puntos en mobile: muestran cuántas fotos hay y cuál se ve */}
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 sm:hidden" aria-hidden="true">
              {images.map((img, i) => (
                <span key={img + i} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-geno-700' : 'w-1.5 bg-geno-900/20'}`} />
              ))}
            </div>
          </>
        )}
      </div>
      {lightbox &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-white"
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ampliada de ${name}`}
          >
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-3 sm:px-6">
              <span className="text-sm text-geno-muted">
                {count > 1 ? `${index + 1} de ${count}` : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  setZoom(null);
                  setLightbox(false);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full text-geno-900 hover:bg-geno-50"
                aria-label="Cerrar foto ampliada"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-6 w-6" aria-hidden="true">
                  <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <motion.div
              className="relative h-full w-full overflow-hidden"
              drag={count > 1 && !zoom ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={onDragEnd}
              onMouseMove={(e) => {
                if (!zoom) return;
                const r = e.currentTarget.getBoundingClientRect();
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onClick={(e) => {
                if (zoom) return setZoom(null);
                const r = e.currentTarget.getBoundingClientRect();
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
            >
              <img
                src={src}
                alt={name}
                draggable={false}
                style={zoom ? { transform: 'scale(2.2)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
                className={`h-full w-full select-none object-contain px-4 py-16 transition-transform duration-200 sm:px-20 ${
                  zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />
            </motion.div>

            {count > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} className={`${arrowClass} left-4`} aria-label="Foto anterior">
                  <Chevron dir="left" />
                </button>
                <button type="button" onClick={() => go(1)} className={`${arrowClass} right-4`} aria-label="Foto siguiente">
                  <Chevron dir="right" />
                </button>
              </>
            )}
            <p className="absolute inset-x-0 bottom-4 text-center text-xs text-geno-muted">
              {zoom ? 'Tocá de nuevo para alejar' : 'Tocá la foto para acercarla'}
            </p>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ProductGallery;
