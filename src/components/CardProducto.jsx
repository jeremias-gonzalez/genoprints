import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@heroui/react';
import { motion } from 'framer-motion';
import { useCart } from './CartContext';
import { formatPrice } from '../services/productsRepository';

const CardProducto = ({ item, index = 0 }) => {
  const { addToCart } = useCart();
  const hasVariants = item.variants && item.variants.length > 0;
  const defaultVariant = hasVariants ? item.variants[0] : null;
  const displayPrice =
    defaultVariant?.promotionalPrice || defaultVariant?.originalPrice || item.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
      className="group relative flex flex-col h-full rounded-3xl bg-white border border-emerald-100/90 shadow-sm hover:shadow-xl hover:shadow-emerald-900/10 hover:border-emerald-300 transition-all duration-300 overflow-hidden"
    >
      {/* Image Container */}
      <Link to={`/detalle/${item.id}`} className="relative block aspect-[4/4.3] overflow-hidden bg-gradient-to-b from-emerald-50/40 to-white">
        <img
          src={item.mainImage}
          alt={item.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Subtle gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
          {item.isCombo ? (
            <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
              Combo
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-emerald-900 border border-emerald-100 text-[10px] font-bold uppercase tracking-wider shadow-sm">
              Impresión 3D
            </span>
          )}

          {item.modelUrl ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-700 text-white text-[10px] font-semibold shadow-sm">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3 w-3" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z M4 7.5l8 4.5 8-4.5 M12 12v9" />
              </svg>
              Ver en tu espacio
            </span>
          ) : item.images.length > 1 && (
            <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[10px] font-semibold">
              +{item.images.length} fotos
            </span>
          )}
        </div>

        {/* Hover quick view pill */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <span className="px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-emerald-950 text-xs font-bold shadow-lg whitespace-nowrap">
            Ver detalle →
          </span>
        </div>
      </Link>

      {/* Info & CTA */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3 bg-white">
        <div>
          <Link to={`/detalle/${item.id}`}>
            <h3 className="font-bold text-emerald-950 text-base leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
              {item.name}
            </h3>
          </Link>
          {item.description && (
            <p className="text-xs text-zinc-500 line-clamp-2 mt-1 leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-emerald-50 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              {hasVariants && (
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                  {item.variants.length} {item.variants.length === 1 ? 'opción' : 'opciones'}
                </span>
              )}
              <span className="text-xl font-black tracking-tight text-emerald-950">
                {formatPrice(displayPrice)}
              </span>
            </div>
            {item.wholesalePrice > 0 && item.wholesaleMinQty > 0 && (
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Mayorista x{item.wholesaleMinQty}+
              </span>
            )}
          </div>

          <Button
            onPress={() => addToCart(item, 1, defaultVariant)}
            className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white font-bold text-sm h-11 rounded-2xl shadow-md shadow-emerald-600/15 active:scale-[0.98] transition-all"
          >
            Agregar al carrito
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default CardProducto;
