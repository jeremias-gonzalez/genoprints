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
    categoryIds: Array.isArray(row.product_categories)
      ? row.product_categories.map((pc) => pc.category_id)
      : [],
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
  product_categories ( category_id ),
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

/**
 * Categorías visibles de la tienda, en el orden definido en el CRM.
 */
export async function fetchStoreCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, slug, description, image_url, sort_order')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) {
    throw error;
  }

  return (data || []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description || '',
    imageUrl: c.image_url || null,
  }));
}
