/**
 * Modelos 3D de los productos (visor 3D + "Ver en tu espacio" con la cámara, dentro de la web).
 *
 * CÓMO AGREGAR UN MODELO
 * Lo normal es subir el .glb desde el CRM (formulario del producto, sección "Modelo 3D"):
 * se guarda en products.model_glb_url / model_placement / model_colors y la tienda lo toma solo.
 *
 * Alternativa manual (sin CRM), por ejemplo para pruebas:
 * 1. Exportá la pieza como .glb (no STL) con las medidas en METROS
 *    (una pieza de 12 cm tiene que medir 0.12 en el archivo).
 * 2. Copiala a /public/models/, por ejemplo /public/models/bandeja-japandi.glb
 * 3. Agregá una entrada abajo usando el id del producto (lo ves en la URL /detalle/<id>).
 *
 * Para probar un .glb sin producto publicado: abrí /prueba-3d (usa /models/prueba.glb)
 * o /prueba-3d?src=/models/otro-archivo.glb
 */

/** Colores de filamento que el cliente puede elegir y ver en el modelo. */
export const filamentColors = [
  { id: 'blanco', name: 'Blanco', hex: '#F2F2EE' },
  { id: 'beige', name: 'Beige', hex: '#D9C7A7' },
  { id: 'chocolate', name: 'Chocolate', hex: '#5B3A29' },
  { id: 'verde', name: 'Verde', hex: '#2F6B4F' },
  { id: 'verde-claro', name: 'Verde claro', hex: '#7FC8A0' },
  { id: 'rojo', name: 'Rojo', hex: '#B3261E' },
  { id: 'negro', name: 'Negro', hex: '#1E1E1E' },
];

/**
 * Configuración por producto.
 *  src:        ruta del .glb (obligatorio)
 *  placement:  'floor' = mesa, estante, escritorio o piso (cualquier superficie horizontal)
 *              'wall'  = pared
 *  colors:     ids de filamentColors que se pueden elegir (si se omite, se ofrecen todos)
 *  colorable:  false si el modelo ya trae sus colores y no se debe teñir
 *  materials:  nombres de materiales del .glb que cambian de color (si se omite, todos)
 *  poster:     imagen que se ve mientras carga (opcional)
 */
export const productModels = {
  // 'id-del-producto': {
  //   src: '/models/bandeja-japandi.glb',
  //   placement: 'floor',
  //   colors: ['verde', 'beige', 'chocolate', 'blanco'],
  // },
};

/** Modelo de la página /prueba-3d. */
export const demoModel = {
  src: '/models/prueba.glb',
  placement: 'floor',
};

/**
 * Devuelve la configuración 3D del producto, o null si todavía no tiene modelo.
 * Prioridad: lo cargado en el CRM (Supabase) y, si no hay, la lista manual de arriba.
 */
export function getProductModel(product) {
  if (!product) return null;
  if (product.modelUrl) {
    return {
      src: product.modelUrl,
      placement: product.modelPlacement || 'floor',
      colors: product.modelColors || undefined,
      colorable: true,
    };
  }
  const config = productModels[product.id];
  if (!config?.src) return null;
  return { placement: 'floor', colorable: true, ...config };
}

/** Colores disponibles para un modelo, en el orden de filamentColors. */
export function getModelColors(model) {
  if (!model || model.colorable === false) return [];
  if (!model.colors?.length) return filamentColors;
  return filamentColors.filter((c) => model.colors.includes(c.id));
}
