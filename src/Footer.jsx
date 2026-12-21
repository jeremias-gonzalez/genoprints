import React from 'react';
import { Link } from 'react-router-dom';

const navLinks = [
  { label: 'Cómo funciona', href: '/#como-funciona' },
  { label: 'Primer lanzamiento', href: '/#lanzamiento' },
  { label: 'Todos los productos', href: '/productos' },
  { label: 'Videos', href: '/#videos' },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || '5493580000000').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    '¡Hola GENO PRINTS! Quiero hacer una consulta.'
  )}`;

  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#a7f3d0_7%,#10b981_14%,#047857_30%,#064e3b_100%)] pt-28 text-white">
      {/* Brillo suave que une el verde con el blanco de arriba */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[120%] -translate-x-1/2 rounded-[100%] bg-white/50 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="pb-14 pt-10">
          <p className="display-lg max-w-3xl">
            <span className="block font-bold">¿Tenés una idea?</span>
            <span className="block font-light text-white/85">La imprimimos con vos.</span>
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-geno-800 transition-colors hover:bg-geno-50"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
              <path d="M12.03 2C6.52 2 2.06 6.45 2.06 11.97c0 1.77.47 3.48 1.35 5L2 22.13l5.28-1.38a9.92 9.92 0 0 0 4.75 1.22c5.52 0 9.97-4.45 9.97-9.97S17.55 2 12.03 2Zm5.81 14.13c-.25.7-1.44 1.34-2 1.42-.53.08-1.2.11-1.94-.13-.45-.14-1.03-.33-1.77-.65-3.1-1.35-5.14-4.5-5.3-4.7-.15-.2-1.26-1.69-1.26-3.22s.8-2.28 1.08-2.6c.28-.3.61-.38.81-.38l.58.01c.19 0 .44-.08.69.53.25.6.86 2.1.94 2.25.08.16.12.34.02.55-.11.2-.16.34-.32.53-.15.19-.33.42-.47.56-.15.16-.31.33-.14.64.17.31.78 1.28 1.67 2.08 1.16 1.03 2.13 1.35 2.44 1.5.31.16.48.13.67-.08.19-.2.77-.89.97-1.2.2-.31.4-.26.69-.16.28.11 1.8.85 2.1 1 .32.16.52.24.6.36.07.12.07.73-.18 1.44Z" />
            </svg>
            Escribinos por WhatsApp
          </a>
        </div>

        <div className="grid grid-cols-1 gap-10 border-t border-white/20 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/logo_transparente.png"
                alt="Geno Prints"
                className="h-12 w-auto object-contain brightness-0 invert"
              />
              <span className="text-lg font-bold tracking-tight">GENO PRINTS</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm font-normal leading-relaxed text-white/75">
              Piezas impresas en 3D con terminación a mano. Comprás online y coordinamos la entrega
              con vos.
            </p>
          </div>

          <nav aria-label="Secciones de la tienda">
            <h3 className="text-sm font-semibold text-white">Tienda</h3>
            <ul className="mt-4 space-y-3 text-sm font-normal text-white/75">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-semibold text-white">Contacto</h3>
            <ul className="mt-4 space-y-3 text-sm font-normal text-white/75">
              <li>Río Cuarto, Córdoba, Argentina</li>
              <li>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/15 py-8 text-xs font-normal text-white/60 sm:flex-row sm:justify-between">
          <p>© {currentYear} GENO PRINTS. Todos los derechos reservados.</p>
          <p>Hecho en Río Cuarto, capa por capa.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
