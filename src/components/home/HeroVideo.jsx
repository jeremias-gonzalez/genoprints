import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import VideoSlot from './VideoSlot';
import { heroCopy, heroVideos } from '../../data/homeContent';

function useIsDesktop() {
  const query = '(min-width: 768px)';
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setIsDesktop(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

const ease = [0.22, 1, 0.36, 1];

/** Texto del banner: va siempre sobre la franja verde, en blanco. */
const HeroCopy = ({ onExplore }) => (
  <div className="max-w-2xl">
    <motion.h1
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease }}
      className="display-xl text-white"
    >
      <span className="block font-bold">{heroCopy.titleStrong}</span>
      {/* pb evita que el degradado del texto corte los descendentes */}
      <span className="block bg-[linear-gradient(90deg,#ffffff_0%,#d1fae5_45%,#6ee7b7_100%)] bg-clip-text pb-[0.08em] font-light text-transparent">
        {heroCopy.titleLight}
      </span>
    </motion.h1>
    <motion.p
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.15, ease }}
      className="mt-5 max-w-lg text-base font-normal leading-relaxed text-white/85 sm:text-lg"
    >
      {heroCopy.subtitle}
    </motion.p>
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.3, ease }}
      className="mt-8"
    >
      <button
        type="button"
        onClick={onExplore}
        className="inline-flex h-12 items-center rounded-full bg-white px-7 text-sm font-semibold text-geno-800 shadow-lg shadow-black/10 transition-colors hover:bg-geno-50"
      >
        Ver cómo funciona
      </button>
    </motion.div>
  </div>
);

/**
 * Banner principal. El fondo va de blanco (debajo del navbar) a verde (donde está el texto)
 * y vuelve a blanco para unirse con la sección de abajo.
 * Desktop: video a pantalla completa. Mobile: video 16:9 y el texto debajo.
 */
const HeroVideo = ({ onExplore }) => {
  const isDesktop = useIsDesktop();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  if (isDesktop) {
    return (
      <section ref={ref} id="inicio" className="relative h-[100svh] min-h-[680px] overflow-hidden bg-white">
        {/* El video empieza debajo del navbar para que no se peguen */}
        <motion.div style={{ scale }} className="absolute inset-x-0 bottom-0 top-20 origin-top">
          <VideoSlot
            src={heroVideos.desktop}
            poster={heroVideos.poster}
            label="Video principal de GenoPrints"
            className="h-full w-full"
            tone="brand"
            priority
            placeholderAlign="corner"
          />
        </motion.div>
        {/* Blanco arriba, velo verde en el centro para leer el texto, blanco abajo */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-20 bg-[linear-gradient(180deg,#ffffff_0%,rgba(255,255,255,0)_16%,rgba(4,120,87,0.35)_38%,rgba(4,120,87,0.35)_70%,rgba(255,255,255,0)_88%,#ffffff_100%)]" />
        <motion.div
          style={{ y: copyY, opacity: copyOpacity }}
          className="absolute inset-x-0 bottom-0 top-20 mx-auto flex max-w-7xl items-center px-8 pt-10 lg:px-10"
        >
          <HeroCopy onExplore={onExplore} />
        </motion.div>
      </section>
    );
  }

  return (
    <section ref={ref} id="inicio" className="pt-20">
      {/* Separación: de blanco a verde antes del video */}
      <div className="h-8 bg-[linear-gradient(180deg,#ffffff_0%,#6ee7b7_100%)]" aria-hidden="true" />
      <div className="relative aspect-video w-full overflow-hidden bg-geno-500">
        <VideoSlot
          src={heroVideos.mobile}
          poster={heroVideos.poster}
          label="Video principal de GenoPrints"
          className="h-full w-full"
          tone="brand-mobile"
          priority
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-[linear-gradient(180deg,#6ee7b7_0%,rgba(110,231,183,0)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(180deg,rgba(4,120,87,0)_0%,#047857_100%)]" />
      </div>
      <div className="bg-[linear-gradient(180deg,#047857_0%,#047857_55%,#10b981_74%,#a7f3d0_90%,#ffffff_100%)] px-5 pb-28 pt-8">
        <HeroCopy onExplore={onExplore} />
      </div>
    </section>
  );
};

export default HeroVideo;
