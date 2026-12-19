import { supabase } from '../lib/supabase';

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1631541909061-71e349d1f203?auto=format&fit=crop&w=900&q=80';

/**
 * Formats an ARS currency value cleanly.
 */
export function formatPrice(value) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

/**
 * Normalizes a raw Supabase product row into the storefront Product shape.
 */
function mapProductRow(row) {
  const sortedGallery = Array.isArray(row.product_images)
    ? [...row.product_images]
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((img) => img.src)
        .filter(Boolean)
    : [];

  const images = [];
  if (row.image_url) {
    images.push(row.image_url);
  }
  for (const src of sortedGallery) {
    if (!images.includes(src)) {
      images.push(src);
    }
  }
  if (images.length === 0) {
    images.push(PLACEHOLDER_IMAGE);
  }

  const variants = Array.isArray(row.product_variants)
    ? row.product_variants.map((v) => ({
        id: v.id,
        sku: v.sku || '',
        attributes: v.attributes || 'Estándar',
        originalPrice: v.original_price != null ? Number(v.original_price) : null,
        promotionalPrice: v.promotional_price != null ? Number(v.promotional_price) : null,
        stockAvailable: v.stock_available != null ? Number(v.stock_available) : null,
        stockManagement: Boolean(v.stock_management),
      }))
    : [];

  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    price: Number(row.final_price || 0),
    wholesalePrice: row.wholesale_price != null ? Number(row.wholesale_price) : null,
    wholesaleMinQty:
      row.wholesale_minimum_quantity != null ? Number(row.wholesale_minimum_quantity) : null,
    stock: Number(row.quantity || 0),
    isCombo: Boolean(row.is_combo),
    isFeatured: Boolean(row.store_featured),
    sortOrder: row.store_sort_order != null ? Number(row.store_sort_order) : null,
    videoUrl: row.store_video_url || null,
    // Modelo 3D cargado desde el CRM (bucket product_models)
    modelUrl: row.model_glb_url || null,
    modelPlacement: row.model_placement === 'wall' ? 'wall' : 'floor',
    modelColors: Array.isArray(row.model_colors) ? row.model_colors : null,
    createdAt: row.created_at,
    mainImage: images[0],
    images,
    variants,
  };
}

const PRODUCT_SELECT = `
  id,
  name,
  description,
  final_price,
  wholesale_price,
  wholesale_minimum_quantity,
  image_url,
  quantity,
  is_combo,
  show_in_store,
  created_at,
  store_featured,
  store_sort_order,
  store_video_url,
  model_glb_url,
  model_placement,
  model_colors,
  product_images ( id, src, position, alt ),
  product_variants ( id, sku, attributes, original_price, promotional_price, stock_available, stock_management )
`;

/**
 * Fetches all products marked show_in_store = true from the CRM's Supabase.
 * Only public columns are selectable by the anon role (costs are hidden by grants).
 */
export async function fetchStoreProducts() {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('show_in_store', true)
    .order('store_sort_order', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data || []).map(mapProductRow);
}

/**
 * Splits the catalog into the launch product (store_featured, or the first one)
 * and the rest of the products.
 */
export function splitLaunchProduct(products) {
  if (!products.length) return { launch: null, rest: [] };
  const launch = products.find((p) => p.isFeatured) || products[0];
  return { launch, rest: products.filter((p) => p.id !== launch.id) };
}

/**
 * Fetches a single published product by ID.
 */
export async function fetchStoreProductById(id) {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('id', id)
    .eq('show_in_store', true)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapProductRow(data) : null;
}

function getWhatsAppNumber() {
  const raw = import.meta.env.VITE_WHATSAPP_NUMBER || '5493580000000';
  return raw.replace(/\D/g, '');
}

/**
 * Builds the pre-filled WhatsApp checkout URL for the full cart.
 */
export function buildWhatsAppOrderUrl({ items, total, customerName = '', notes = '' }) {
  const phone = getWhatsAppNumber();
  const lines = items.map((item) => {
    const variantTxt = item.variantLabel ? ` [${item.variantLabel}]` : '';
    const lineTotal = formatPrice(item.price * item.quantity);
    return `• *${item.name}*${variantTxt} x${item.quantity} — ${lineTotal}`;
  });

  const parts = [
    '¡Hola *GENO PRINTS*! 👋 Quiero realizar el siguiente pedido desde la tienda online:',
    '',
    ...lines,
    '',
    `*Total estimado:* ${formatPrice(total)}`,
  ];

  if (customerName.trim()) {
    parts.push(`*Nombre:* ${customerName.trim()}`);
  }
  if (notes.trim()) {
    parts.push(`*Notas / Detalles:* ${notes.trim()}`);
  }

  parts.push('', '¿Me confirman disponibilidad y coordinamos el envío/retiro? ¡Gracias!');

  return `https://wa.me/${phone}?text=${encodeURIComponent(parts.join('\n'))}`;
}

/**
 * Builds a direct WhatsApp inquiry/order URL for a single product.
 */
export function buildWhatsAppProductUrl(product, quantity = 1, variant = null, color = null) {
  const unitPrice =
    variant?.promotionalPrice || variant?.originalPrice || product.price;
  const variantLabel = [variant?.attributes, color ? `Color ${color}` : ''].filter(Boolean).join(' · ');
  return buildWhatsAppOrderUrl({
    items: [
      {
        name: product.name,
        variantLabel,
        quantity,
        price: unitPrice,
      },
    ],
    total: unitPrice * quantity,
  });
}
