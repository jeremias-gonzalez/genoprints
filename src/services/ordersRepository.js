import { supabase } from '../lib/supabase';

/**
 * Crea un pedido de la tienda en el CRM.
 *
 * Usa la función segura create_store_order de Supabase: el visitante no tiene permisos
 * sobre las tablas de pedidos, y los precios los calcula la base (lo que mande el
 * navegador se ignora). Devuelve { code, total }.
 */
export async function createStoreOrder({ cart, customer, website = '' }) {
  const items = cart.map((item) => ({
    product_id: item.id,
    variant_id: item.variantId || null,
    quantity: item.quantity,
    color: item.color || null,
  }));

  const { data, error } = await supabase.rpc('create_store_order', {
    p_customer: {
      name: customer.name,
      phone: customer.phone,
      email: customer.email || null,
      delivery: customer.delivery,
      address: customer.delivery === 'shipping' ? customer.address : null,
      notes: customer.notes || null,
    },
    p_items: items,
    p_website: website,
  });

  if (error) {
    throw new Error(orderErrorMessage(error.message));
  }
  return data;
}

const ERRORS = {
  invalid_name: 'Escribí tu nombre.',
  invalid_phone: 'Revisá el teléfono: tiene que tener al menos 8 números.',
  invalid_email: 'Revisá el email.',
  invalid_address: 'Escribí la dirección de envío.',
  invalid_delivery: 'Elegí retiro o envío.',
  invalid_items: 'Tu carrito tiene un producto que no pudimos leer. Quitalo y volvé a agregarlo.',
  invalid_quantity: 'Cada producto puede pedirse de 1 a 100 unidades.',
  product_unavailable: 'Uno de los productos ya no está disponible. Quitalo del carrito y volvé a intentar.',
  variant_unavailable: 'Una de las opciones elegidas ya no está disponible. Quitala del carrito y volvé a intentar.',
  too_many_orders: 'Ya recibimos varios pedidos con este teléfono. Esperá unos minutos y volvé a intentar.',
  invalid_request: 'No pudimos procesar el pedido. Volvé a intentar.',
};

function orderErrorMessage(raw = '') {
  const key = Object.keys(ERRORS).find((k) => raw.includes(k));
  return key ? ERRORS[key] : 'No pudimos enviar el pedido. Revisá tu conexión y volvé a intentar.';
}
