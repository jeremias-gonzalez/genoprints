import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Cartel corto pegado al borde de la pantalla (no flota):
 *  - from="bottom": entra de abajo hacia arriba, apoyado en el borde inferior.
 *  - from="top": entra de arriba hacia abajo, apoyado debajo del navbar.
 * tone="vivid" es el verde intenso para el aviso del lanzamiento.
 */
const ScrollPrompt = ({ open, from = 'bottom', tone = 'soft', title, body, cta, onAction, onClose }) => {
  const isBottom = from === 'bottom';
  const vivid = tone === 'vivid';
  const offset = isBottom ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key={title}
          role="status"
          aria-live="polite"
          initial={{ y: offset, opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: offset, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 32 }}
          className={`fixed inset-x-0 z-40 mx-auto w-full md:max-w-xl ${
            isBottom ? 'bottom-0' : 'top-20'
          }`}
        >
          <div
            className={`flex items-center gap-4 px-5 py-4 sm:px-6 ${
              isBottom
                ? 'rounded-t-3xl pb-[max(1rem,env(safe-area-inset-bottom))]'
                : 'rounded-b-3xl'
            } ${
              vivid
                ? 'bg-[linear-gradient(120deg,#10b981_0%,#059669_55%,#047857_100%)] text-white shadow-[0_-10px_40px_rgba(16,185,129,0.35)]'
                : 'border border-geno-100 bg-[linear-gradient(120deg,#ffffff_0%,#ecfdf5_100%)] text-geno-900 shadow-[0_-10px_40px_rgba(2,44,34,0.12)]'
            }`}
          >
            <motion.span
              aria-hidden="true"
              animate={{ y: isBottom ? [0, 4, 0] : [0, -4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                vivid ? 'bg-white/20' : 'bg-geno-700 text-white'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m0 0-6-6m6 6 6-6" />
              </svg>
            </motion.span>

            <button type="button" onClick={onAction} className="min-w-0 flex-1 text-left">
              <span className="block text-[15px] font-semibold leading-snug tracking-tight">{title}</span>
              <span className={`block text-sm font-normal ${vivid ? 'text-white/85' : 'text-geno-muted'}`}>
                {body}
              </span>
            </button>

            {cta && (
              <button
                type="button"
                onClick={onAction}
                className={`hidden h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors sm:inline-flex sm:items-center ${
                  vivid ? 'bg-white text-geno-800 hover:bg-geno-50' : 'bg-geno-700 text-white hover:bg-geno-800'
                }`}
              >
                {cta}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar aviso"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                vivid ? 'hover:bg-white/15' : 'text-geno-muted hover:bg-geno-50'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default ScrollPrompt;
