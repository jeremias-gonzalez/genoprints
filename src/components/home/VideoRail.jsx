import React from 'react';
import { motion } from 'framer-motion';
import VideoSlot from './VideoSlot';

/**
 * Fila de videos 16:9 que se desliza con el dedo en mobile (scroll-snap)
 * y se acomoda en grilla en desktop.
 * numbered: muestra el paso cuando los videos son un recorrido en orden.
 */
const VideoRail = ({ items, numbered = false }) => (
  <div className="snap-row -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
    {items.map((item, idx) => (
      <motion.article
        key={item.id}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="w-[85%] shrink-0 snap-center sm:w-[60%] lg:w-auto"
      >
        <div className="aspect-video overflow-hidden rounded-2xl bg-geno-50 ring-1 ring-geno-100">
          <VideoSlot src={item.src} poster={item.poster} label={item.title} className="h-full w-full" />
        </div>
        <div className="mt-4 flex gap-3">
          {numbered && (
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-geno-700 text-xs font-semibold text-white">
              {idx + 1}
            </span>
          )}
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-geno-900">{item.title}</h3>
            {item.description && (
              <p className="mt-1 text-sm font-normal leading-relaxed text-geno-muted">{item.description}</p>
            )}
          </div>
        </div>
      </motion.article>
    ))}
  </div>
);

export default VideoRail;
