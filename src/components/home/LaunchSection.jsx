import React, { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../CartContext';
import { formatPrice } from '../../services/productsRepository';
import VideoSlot from './VideoSlot';

const ease = [0.22, 1, 0.36, 1];

const LaunchSkeleton = () => (
  <div className="grid animate-pulse items-center gap-10 lg:grid-cols-2">
    <div className="aspect-square rounded-[2rem] bg-white/60" />
    <div className="space-y-4">
      <div className="h-6 w-40 rounded-full bg-white/60" />
      <div className="h-14 w-3/4 rounded-2xl bg-white/60" />
      <div className="h-5 w-2/3 rounded-xl bg-white/60" />
      <div className="h-12 w-48 rounded-full bg-white/60" />
    </div>
  </div>
);

/**
 * Producto estrella: el que tenga store_featured en el CRM (o el primero publicado).
 */
const LaunchSection = forwardRef(({ product, loading, error, onRetry }, ref) => {
  const { addToCart } = useCart();
  const isEmpty = !loading && !error && !product;

  let content;
  if (loading) {
    content = <LaunchSkeleton />;
  } else if (error) {
    content = (
      <div className="mx-auto max-w-lg text-center">
        <p className="display-md font-semibold text-geno-900">No pudimos cargar el lanzamiento.</p>
        <p className="mt-3 text-geno-muted">Revisá tu conexión y volvé a intentar.</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 h-11 rounded-full bg-geno-700 px-6 text-sm font-semibold text-white hover:bg-geno-800"
        >
          Reintentar
        </button>
      </div>
    );
  } else if (!product) {
    content = (
      <div className="mx-auto max-w-xl text-center">
        <p className="display-lg font-bold text-white">Muy pronto.</p>
        <p
          className="display-md mt-14 font-light text-white"
          style={{ textShadow: '0 1px 14px rgba(2,44,34,0.22)' }}
        >
          Estamos terminando la primera pieza.
        </p>
        <p
          className="mt-4 text-lg font-medium text-white"
          style={{ textShadow: '0 1px 12px rgba(2,44,34,0.22)' }}
        >
          Escribinos por WhatsApp y te avisamos apenas esté disponible.
        </p>
      </div>
    );
  } else {
    const variant = product.variants[0] || null;
    const price = variant?.promotionalPrice || variant?.originalPrice || product.price;

    content = (
      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1, ease }}
          className="relative aspect-square overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_80px_-30px_rgba(4,120,87,0.45)]"
        >
          {product.videoUrl ? (
            <VideoSlot src={product.videoUrl} label={product.name} className="h-full w-full" />
          ) : (
            <img src={product.mainImage} alt={product.name} className="h-full w-full object-cover" />
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, delay: 0.1, ease }}
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-geno-500 px-4 py-1.5 text-xs font-bold tracking-[0.14em] text-white shadow-[0_8px_24px_rgba(16,185,129,0.4)]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden="true" />
            PRIMER LANZAMIENTO
          </span>
          <h2 className="display-lg mt-6 font-bold text-geno-900">{product.name}</h2>
          {product.description ? (
            <p className="mt-4 max-w-md text-lg font-light leading-relaxed text-geno-muted">
              {product.description}
            </p>
          ) : (
            <p className="mt-4 max-w-md text-lg font-light leading-relaxed text-geno-muted">
              Impreso en 3D en nuestro taller, con terminación a mano.
            </p>
          )}

          <p className="mt-8 text-4xl font-semibold tracking-tight text-geno-900">{formatPrice(price)}</p>
          {product.wholesalePrice > 0 && product.wholesaleMinQty > 0 && (
            <p className="mt-1 text-sm text-geno-muted">
              {formatPrice(product.wholesalePrice)} c/u comprando {product.wholesaleMinQty} o más
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => addToCart(product, 1, variant)}
              className="h-12 rounded-full bg-geno-700 px-7 text-sm font-semibold text-white shadow-lg shadow-geno-700/25 transition-colors hover:bg-geno-800"
            >
              Agregar al carrito
            </button>
            <Link
              to={`/detalle/${product.id}`}
              className="inline-flex h-12 items-center rounded-full border border-geno-700/25 bg-white px-7 text-sm font-semibold text-geno-800 transition-colors hover:border-geno-700"
            >
              Ver detalle
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <section
      ref={ref}
      id="lanzamiento"
      className={`relative scroll-mt-20 overflow-hidden px-5 sm:px-8 ${isEmpty
          ? // Separado de la sección anterior: arranca en el mismo blanco verdoso y baja de a poco a verde
          'pb-24 pt-44 lg:pb-28 lg:pt-56 bg-[linear-gradient(180deg,#ecfdf5_0%,#ecfdf5_20%,#a7f3d0_42%,#10b981_62%,#059669_82%,#047857_100%)]'
          : 'py-24 lg:py-32 bg-[linear-gradient(180deg,#ecfdf5_0%,#d1fae5_30%,#a7f3d0_60%,#ecfdf5_100%)]'
        }`}
    >
      <div className="mx-auto max-w-7xl">{content}</div>
    </section>
  );
});

LaunchSection.displayName = 'LaunchSection';

export default LaunchSection;
