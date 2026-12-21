import { getModelColors, getProductModel } from '../data/productModels';

/** Precio que se muestra: el de la primera variante, o el del producto. */
export function displayPrice(item) {
  const v = item.variants?.[0];
  return v?.promotionalPrice || v?.originalPrice || item.price || 0;
}

/** Colores que ofrece un producto (los cargados en el CRM o los de su modelo 3D). */
export function productColors(item) {
  return getModelColors(getProductModel(item));
}
