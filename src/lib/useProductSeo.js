import { useEffect } from 'react';

const SITE = 'Geno Prints';

function setMeta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  const created = !el;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  const previous = el.getAttribute('content');
  el.setAttribute('content', value);
  return () => {
    if (created) el.remove();
    else if (previous != null) el.setAttribute('content', previous);
  };
}

function summary(text, max = 155) {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/**
 * Título, descripción y datos de producto para buscadores (schema.org Product).
 * Google ejecuta JavaScript y lee estos datos. Las vistas previas de WhatsApp e Instagram
 * no ejecutan JavaScript: para esas hace falta generar las etiquetas en el servidor.
 */
export function useProductSeo(product, price, inStock) {
  useEffect(() => {
    if (!product) return undefined;
    const title = `${product.name} | ${SITE}`;
    const description =
      summary(product.description) || `${product.name}, impreso en 3D en Río Cuarto. Pedilo online en ${SITE}.`;

    const prevTitle = document.title;
    document.title = title;
    const restores = [
      setMeta('name', 'description', description),
      setMeta('property', 'og:title', title),
      setMeta('property', 'og:description', description),
      setMeta('property', 'og:image', product.mainImage || ''),
      setMeta('property', 'og:type', 'product'),
    ];

    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: description,
      image: product.images,
      brand: { '@type': 'Brand', name: SITE },
      offers: {
        '@type': 'Offer',
        url: window.location.href,
        priceCurrency: 'ARS',
        price: Number(price || 0),
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
      },
    });
    document.head.appendChild(ld);

    return () => {
      document.title = prevTitle;
      restores.forEach((fn) => fn());
      ld.remove();
    };
  }, [product, price, inStock]);
}
