import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { saveConsent, useConsent } from '../lib/consent';

/**
 * Aviso de cookies: aparece en la primera visita, pegado al borde inferior.
 * "Solo necesarias" mantiene lo indispensable (el carrito guardado en el navegador).
 */
const CookieConsent = () => {
  const consent = useConsent();

  return (
    <AnimatePresence>
      {!consent && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-title"
          aria-describedby="cookie-body"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', stiffness: 240, damping: 30, delay: 0.6 }}
          className="fixed inset-x-0 bottom-0 z-[60] mx-auto w-full md:max-w-3xl"
        >
          <div className="flex flex-col gap-4 rounded-t-3xl border border-geno-100 bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 shadow-[0_-12px_48px_rgba(2,44,34,0.16)] sm:flex-row sm:items-center sm:gap-6 sm:px-7">
            <div className="flex-1">
              <p id="cookie-title" className="text-[15px] font-semibold tracking-tight text-geno-900">
                Usamos cookies
              </p>
              <p id="cookie-body" className="mt-1 text-sm font-normal leading-relaxed text-geno-muted">
                Las necesarias guardan tu carrito. Con tu permiso, también medimos visitas para mejorar la tienda.
              </p>
            </div>
            <div className="flex gap-2 sm:shrink-0">
              <button
                type="button"
                onClick={() => saveConsent({ analytics: false })}
                className="h-11 flex-1 rounded-full border border-geno-700/20 px-5 text-sm font-semibold text-geno-800 transition-colors hover:border-geno-700 sm:flex-none"
              >
                Solo necesarias
              </button>
              <button
                type="button"
                onClick={() => saveConsent({ analytics: true })}
                className="h-11 flex-1 rounded-full bg-geno-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-geno-800 sm:flex-none"
              >
                Aceptar todas
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
