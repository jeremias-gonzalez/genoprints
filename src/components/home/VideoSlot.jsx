import React, { useEffect, useRef, useState } from 'react';

/**
 * Video que se reproduce solo cuando está a la vista (silenciado y en loop).
 * Si el archivo todavía no existe, muestra un espacio "Video pendiente" con la ruta esperada.
 */
const VideoSlot = ({
  src,
  poster,
  label,
  className = '',
  fit = 'cover',
  tone = 'light',
  priority = false,
  placeholderAlign = 'center',
}) => {
  const videoRef = useRef(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [failed]);

  if (failed) {
    const dark = tone === 'dark' || tone === 'brand' || tone === 'brand-mobile';
    const backgrounds = {
      // Verde de marca que se funde en blanco (banner principal).
      brand:
        'bg-[linear-gradient(180deg,#ffffff_0%,#6ee7b7_12%,#10b981_24%,#047857_42%,#047857_68%,#10b981_84%,#d1fae5_94%,#ffffff_100%)] text-white',
      'brand-mobile': 'bg-[linear-gradient(180deg,#6ee7b7_0%,#10b981_40%,#047857_100%)] text-white',
      dark: 'bg-[radial-gradient(120%_90%_at_20%_10%,#10b981_0%,#047857_45%,#022c22_100%)] text-white',
      light: 'bg-[linear-gradient(160deg,#ecfdf5_0%,#d1fae5_55%,#a7f3d0_100%)] text-geno-800',
    };
    return (
      <div
        className={`relative flex flex-col gap-2 overflow-hidden ${
          placeholderAlign === 'corner'
            ? 'items-end justify-center pr-8 text-right lg:pr-10'
            : 'items-center justify-center text-center'
        } ${backgrounds[tone] || backgrounds.light} ${className}`}
        role="img"
        aria-label={label ? `${label}: video pendiente` : 'Video pendiente'}
      >
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-full ${
            dark ? 'bg-white/15' : 'bg-white/70'
          }`}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-6 w-6" aria-hidden="true">
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.03-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
          </svg>
        </span>
        <span className="text-sm font-semibold">Video pendiente</span>
        {src && (
          <span className={`px-4 text-xs font-normal ${dark ? 'text-white/70' : 'text-geno-muted'}`}>
            {src}
          </span>
        )}
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      className={`${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`}
      src={src}
      poster={poster || undefined}
      muted
      loop
      playsInline
      preload={priority ? 'auto' : 'metadata'}
      aria-label={label}
      onError={() => setFailedSrc(src)}
    />
  );
};

export default VideoSlot;
