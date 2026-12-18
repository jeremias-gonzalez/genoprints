import { useEffect, useState } from 'react';

const STORAGE_KEY = 'genoprints_cookie_consent_v1';
const EVENT = 'genoprints:consent';

export function readConsent() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Guarda la elección. "necessary" siempre es true: el carrito se guarda en el navegador.
 */
export function saveConsent({ analytics }) {
  const value = { necessary: true, analytics: Boolean(analytics), date: new Date().toISOString() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Sin almacenamiento disponible: la elección dura solo esta visita.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
  return value;
}

/** Devuelve la elección actual (o null si todavía no eligió) y se actualiza al elegir. */
export function useConsent() {
  const [consent, setConsent] = useState(readConsent);

  useEffect(() => {
    const onChange = (e) => setConsent(e.detail);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);

  return consent;
}
