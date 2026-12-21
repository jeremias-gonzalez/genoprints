/**
 * Textos del detalle de producto.
 *
 * REVISAR: son textos de partida. Cambialos por tus plazos, medios de pago y políticas reales.
 * Lo que está acá se muestra en todos los productos.
 */

/** Días hábiles que tarda un pedido que se imprime a pedido (producto sin stock). */
export const productionDays = { min: 3, max: 5 };

/** Material que se muestra en la ficha cuando el producto no indica otro. */
export const defaultMaterial = 'PLA mate';

/** Entrega y pago, junto al botón de compra. */
export const purchaseInfo = [
  {
    id: 'pickup',
    title: 'Retiro sin cargo en Río Cuarto',
    text: 'Te avisamos cuando está lista para retirar.',
  },
  {
    id: 'shipping',
    title: 'Envíos a todo el país',
    text: 'El costo depende del destino. Te lo pasamos antes de confirmar.',
  },
  {
    id: 'payment',
    title: 'Pagás cuando confirmamos el pedido',
    text: 'Transferencia, Mercado Pago o efectivo al retirar.',
  },
];

/** Preguntas frecuentes, se muestran debajo de la descripción. */
export const productFaq = [
  {
    q: '¿Puedo pedirla en otro color?',
    a: 'Sí. Elegí uno de los colores disponibles o escribilo en las notas del pedido y te confirmamos si tenemos ese filamento.',
  },
  {
    q: '¿Cuánto tarda?',
    a: `Si está lista para entregar, la coordinamos en el día. Si se imprime a pedido, tarda entre ${productionDays.min} y ${productionDays.max} días hábiles desde que confirmamos el pago.`,
  },
  {
    q: '¿Cómo la cuido?',
    a: 'Limpiala con un paño húmedo, sin alcohol ni solventes. El PLA no es apto para lavavajillas ni para dejar al sol o cerca de una fuente de calor.',
  },
  {
    q: '¿Hacen pedidos por cantidad?',
    a: 'Sí. Para regalos empresariales, eventos o reventa armamos un precio según la cantidad. Escribinos en las notas del pedido.',
  },
  {
    q: '¿Qué pasa si llega con un defecto?',
    a: 'Revisamos cada pieza antes de entregarla. Si encontrás un defecto de impresión, avisanos dentro de los 7 días y la reimprimimos sin cargo.',
  },
];
