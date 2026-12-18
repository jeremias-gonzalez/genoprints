import React, { forwardRef, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import VideoSlot from './VideoSlot';

const VideoCard = ({ item, index, total, width }) => (
  <article
    style={{ width }}
    className="shrink-0 rounded-[28px] bg-white p-3 shadow-[0_24px_48px_-28px_rgba(4,120,87,0.4)] ring-1 ring-geno-100 lg:p-4"
  >
    <div data-video className="aspect-video overflow-hidden rounded-[20px] bg-geno-50">
      <VideoSlot src={item.src} poster={item.poster} label={item.title} className="h-full w-full" />
    </div>
    <div className="flex items-start justify-between gap-4 px-2 pb-2 pt-5 lg:px-3">
      <div>
        <h3 className="text-xl font-semibold tracking-tight text-geno-900 lg:text-2xl">{item.title}</h3>
        {item.description && (
          <p className="mt-1.5 max-w-md text-sm font-normal leading-relaxed text-geno-muted lg:text-base">
            {item.description}
          </p>
        )}
      </div>
      <span className="shrink-0 rounded-full bg-geno-50 px-3 py-1 text-sm font-semibold tabular-nums text-geno-700">
        {index + 1}/{total}
      </span>
    </div>
  </article>
);

/**
 * Sección fijada: mientras el usuario baja, las tarjetas avanzan de costado.
 * Al terminar la última tarjeta, la página sigue bajando normalmente.
 */
const HowItWorksScroller = forwardRef(({ items, heading, endRef, id }, ref) => {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const headingRef = useRef(null);
  const [distance, setDistance] = useState(0);
  const [cardWidth, setCardWidth] = useState(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Ancho máximo según el ancho de pantalla.
      const maxByWidth = vw < 640 ? vw * 0.82 : vw < 1024 ? vw * 0.64 : Math.min(vw * 0.56, 820);

      // Alto disponible para la tarjeta: pantalla - navbar - título - márgenes - barra de avance.
      const card = track.firstElementChild;
      const video = card?.querySelector('[data-video]');
      const headingH = headingRef.current?.offsetHeight ?? 0;
      // navbar 80 + título + margen tarjetas + margen y barra de avance (24+4) + padding inferior 24 + aire 16
      const chrome = 80 + headingH + (vw >= 1024 ? 32 : 24) + 28 + 24 + 16;
      let width = maxByWidth;
      if (card && video) {
        const extraH = card.offsetHeight - video.offsetHeight; // título, texto y padding
        const extraW = card.offsetWidth - video.offsetWidth;
        const videoH = vh - chrome - extraH;
        width = Math.max(240, Math.min(maxByWidth, videoH * (16 / 9) + extraW));
      }
      // Umbral para no entrar en un ida y vuelta cuando el texto cambia de renglón.
      setCardWidth((prev) => (prev != null && Math.abs(prev - width) < 6 ? prev : Math.round(width)));
      setDistance(Math.max(0, track.scrollWidth - vw));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const rawX = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);
  const smoothX = useSpring(rawX, { stiffness: 140, damping: 28, mass: 0.4 });
  // Lo maneja el propio scroll del usuario, así que se mantiene con "reducir movimiento";
  // en ese caso solo se quita el suavizado.
  const x = reduceMotion ? rawX : smoothX;
  const progress = useTransform(scrollYProgress, [0.05, 0.95], ['0%', '100%']);

  const setRefs = (node) => {
    sectionRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <section
      ref={setRefs}
      id={id}
      className="relative scroll-mt-0 bg-[linear-gradient(180deg,#ffffff_0%,#ecfdf5_100%)]"
      // Alto = una pantalla + lo que tienen que recorrer las tarjetas de costado.
      style={{ height: `calc(100svh + ${distance}px)` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-6 pt-20">
        <div ref={headingRef} className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          {heading}
        </div>

        <motion.div
          ref={trackRef}
          style={{ x }}
          className="mt-6 flex w-max gap-5 px-5 sm:px-8 lg:mt-8 lg:gap-8 lg:px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]"
        >
          {items.map((item, idx) => (
            <VideoCard key={item.id} item={item} index={idx} total={items.length} width={cardWidth ?? undefined} />
          ))}
        </motion.div>

        <div className="mx-auto mt-6 w-full max-w-7xl px-5 sm:px-8">
          <div className="h-1 w-32 overflow-hidden rounded-full bg-geno-100" aria-hidden="true">
            <motion.div style={{ width: progress }} className="h-full rounded-full bg-geno-500" />
          </div>
        </div>
      </div>
      <div ref={endRef} className="absolute inset-x-0 bottom-0 h-px" aria-hidden="true" />
    </section>
  );
});

HowItWorksScroller.displayName = 'HowItWorksScroller';

export default HowItWorksScroller;
