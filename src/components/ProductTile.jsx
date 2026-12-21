import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../services/productsRepository';
import { displayPrice, productColors } from '../lib/productHelpers';

/**
 * Producto en la grilla del catálogo. Toda la tarjeta lleva al detalle.
 */
const ProductTile = ({ item }) => {
  const colors = productColors(item);
  const inStock = (item.stock ?? 0) > 0;

  return (
    <Link
      to={`/detalle/${item.id}`}
      className="group block rounded-[18px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-geno-700"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-geno-50">
        <img
          src={item.mainImage}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {item.modelUrl && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-geno-900">
            Ver en 3D
          </span>
        )}
      </div>
      <div className="mt-3 space-y-1 px-0.5">
        <h3 className="text-[15px] font-semibold leading-snug text-geno-900 group-hover:text-geno-700">
          {item.name}
        </h3>
        <p className="text-[15px] text-geno-900">{formatPrice(displayPrice(item))}</p>
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[13px] text-geno-muted">
            {inStock ? 'Lista para entregar' : 'Se imprime a pedido'}
          </span>
          {colors.length > 0 && (
            <span className="flex -space-x-1" aria-label={`${colors.length} colores`}>
              {colors.slice(0, 5).map((c) => (
                <span
                  key={c.id}
                  title={c.name}
                  style={{ backgroundColor: c.hex }}
                  className="h-3.5 w-3.5 rounded-full ring-2 ring-white"
                />
              ))}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductTile;
