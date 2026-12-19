import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Button,
  Modal,
  ModalContent,
  Skeleton,
  useDisclosure,
} from '@heroui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../components/CartContext';
import CardProducto from '../components/CardProducto';
import {
  buildWhatsAppProductUrl,
  fetchStoreProductById,
  fetchStoreProducts,
  formatPrice,
} from '../services/productsRepository';
import { getModelColors, getProductModel } from '../data/productModels';

// El visor 3D (y su librería) se descarga solo si el producto tiene modelo y se abre la vista 3D.
const ProductViewer3D = lazy(() => import('../components/product/ProductViewer3D'));

const MEDIA_ASPECT = 'aspect-square sm:aspect-[4/3.7]';

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState('photos'); // photos | video | 3d
  const [selectedColorId, setSelectedColorId] = useState(null);

  const loadProduct = async () => {
    setLoading(true);
    setError(null);
    setActiveIndex(0);
    setQuantity(1);
    setViewMode('photos');
    setSelectedColorId(null);
    try {
      const [item, allItems] = await Promise.all([
        fetchStoreProductById(id),
        fetchStoreProducts(),
      ]);
      setProduct(item);
      if (item?.variants?.length > 0) {
        setSelectedVariant(item.variants[0]);
      } else {
        setSelectedVariant(null);
      }
      setRelatedProducts(
        (allItems || []).filter((p) => p.id !== id).slice(0, 4)
      );
    } catch (err) {
      console.error('Error loading product detail:', err);
      setError('No pudimos cargar los detalles de este producto.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadProduct();
  }, [id]);

  const images = product?.images || [];
  const activeImage = images[activeIndex] || images[0] || '';

  const handleNext = (e) => {
    e?.stopPropagation();
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = (e) => {
    e?.stopPropagation();
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50/70 via-white to-white py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="aspect-square rounded-[2rem] w-full" />
            <div className="grid grid-cols-5 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-2xl" />
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 space-y-5 pt-4">
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="h-12 w-3/4 rounded-xl" />
            <Skeleton className="h-10 w-1/3 rounded-xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-14 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 bg-gradient-to-b from-emerald-50/60 to-white">
        <div className="max-w-md w-full rounded-3xl bg-white border border-red-200 p-8 text-center shadow-sm space-y-4">
          <h2 className="text-xl font-extrabold text-red-950">Error al cargar</h2>
          <p className="text-sm text-red-700">{error}</p>
          <div className="flex justify-center gap-3">
            <Button
              onPress={loadProduct}
              className="bg-emerald-600 text-white font-bold rounded-full px-6"
            >
              Reintentar
            </Button>
            <Link to="/">
              <Button variant="flat" className="rounded-full font-semibold">
                Volver al inicio
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty / Not Found State
  if (!product) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 bg-gradient-to-b from-emerald-50/60 to-white">
        <div className="max-w-md w-full rounded-3xl bg-white border border-emerald-100 p-10 text-center shadow-sm space-y-4">
          <h2 className="text-2xl font-black text-emerald-950">
            Producto no disponible
          </h2>
          <p className="text-sm text-zinc-500">
            Esta pieza no existe o ya no se encuentra publicada en la tienda online.
          </p>
          <Link to="/" className="inline-block">
            <Button className="bg-emerald-600 text-white font-bold rounded-full px-7">
              Ver catálogo completo
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const unitPrice =
    selectedVariant?.promotionalPrice ||
    selectedVariant?.originalPrice ||
    product.price;

  const hasPromo =
    selectedVariant?.promotionalPrice &&
    selectedVariant?.originalPrice &&
    selectedVariant.promotionalPrice < selectedVariant.originalPrice;

  // Modelo 3D y colores de filamento (si el producto los tiene).
  const model = getProductModel(product);
  const modelColors = getModelColors(model);
  const selectedColor =
    modelColors.find((c) => c.id === selectedColorId) || modelColors[0] || null;

  const views = [
    { id: 'photos', label: 'Fotos' },
    product.videoUrl && { id: 'video', label: 'Video' },
    model && { id: '3d', label: 'Ver en 3D' },
  ].filter(Boolean);
  const currentView = views.some((v) => v.id === viewMode) ? viewMode : 'photos';

  const whatsappDirectUrl = buildWhatsAppProductUrl(
    product,
    quantity,
    selectedVariant,
    selectedColor?.name
  );

  return (
    <div className="min-h-screen font-sans bg-gradient-to-b from-emerald-50/80 via-white to-emerald-50/50 pb-20">
      {/* Fullscreen Lightbox Modal */}
      <Modal
        size="full"
        backdrop="blur"
        isOpen={isOpen}
        onClose={onClose}
        className="bg-emerald-950/90 shadow-none !m-0 p-4 items-center justify-center"
        classNames={{
          closeButton:
            'text-white bg-white/15 hover:bg-emerald-600 rounded-full p-2.5 top-5 right-5 z-50 transition-colors',
        }}
      >
        <ModalContent className="w-full h-full flex justify-center items-center shadow-none bg-transparent relative">
          <div className="relative max-w-5xl w-full flex items-center justify-center">
            <img
              src={activeImage}
              alt={product.name}
              className="max-h-[86vh] max-w-[92vw] object-contain rounded-3xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-2 sm:left-4 w-11 h-11 rounded-full bg-white/15 hover:bg-emerald-600 text-white flex items-center justify-center backdrop-blur-md transition-colors"
                  aria-label="Imagen anterior"
                >
                  ❮
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-2 sm:right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-emerald-600 text-white flex items-center justify-center backdrop-blur-md transition-colors"
                  aria-label="Siguiente imagen"
                >
                  ❯
                </button>
              </>
            )}
          </div>
        </ModalContent>
      </Modal>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs font-semibold text-emerald-800/70 mb-6">
          <Link to="/" className="hover:text-emerald-600 transition-colors">
            Inicio
          </Link>
          <span>/</span>
          <a href="/#catalogo" className="hover:text-emerald-600 transition-colors">
            Catálogo
          </a>
          <span>/</span>
          <span className="text-emerald-950 truncate max-w-[200px] sm:max-w-md">
            {product.name}
          </span>
        </nav>

        {/* Main Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: INTERACTIVE GALLERY */}
          <div className="lg:col-span-7 space-y-4">
            {views.length > 1 && (
              <div
                role="tablist"
                aria-label="Cómo ver el producto"
                className="inline-flex rounded-full bg-white p-1 ring-1 ring-emerald-100"
              >
                {views.map((view) => {
                  const isActive = currentView === view.id;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setViewMode(view.id)}
                      className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors sm:px-5 ${
                        isActive ? 'text-white' : 'text-emerald-900 hover:text-emerald-600'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="detail-view-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-emerald-700"
                        />
                      )}
                      <span className="relative">{view.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentView === 'video' && (
              <div className={`${MEDIA_ASPECT} w-full overflow-hidden rounded-[2rem] bg-emerald-950 shadow-xl shadow-emerald-950/5`}>
                <video
                  key={product.videoUrl}
                  src={product.videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  poster={product.mainImage || undefined}
                  className="h-full w-full object-contain"
                />
              </div>
            )}

            {currentView === '3d' && model && (
              <div className={`aspect-[4/5] sm:aspect-[4/3.7] w-full overflow-hidden rounded-[2rem] border border-emerald-100 bg-gradient-to-b from-white via-emerald-50/40 to-emerald-100/50 shadow-xl shadow-emerald-950/5`}>
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center text-sm font-medium text-emerald-700">
                      Cargando visor 3D…
                    </div>
                  }
                >
                  <ProductViewer3D
                    key={model.src}
                    src={model.src}
                    alt={`Modelo 3D de ${product.name}`}
                    poster={model.poster}
                    placement={model.placement}
                    materials={model.materials}
                    colorHex={selectedColor?.hex}
                    colors={modelColors}
                    selectedColorId={selectedColor?.id ?? null}
                    onColorChange={setSelectedColorId}
                  />
                </Suspense>
              </div>
            )}

            {currentView === 'photos' && (
            <>
            <div
              onClick={onOpen}
              className="relative aspect-square sm:aspect-[4/3.7] w-full rounded-[2rem] overflow-hidden bg-gradient-to-br from-white via-emerald-50/30 to-emerald-100/40 border border-emerald-100 shadow-xl shadow-emerald-950/5 group cursor-zoom-in"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage}
                  src={activeImage}
                  alt={product.name}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="w-full h-full object-contain p-4 sm:p-8"
                />
              </AnimatePresence>

              {/* Top pill */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-emerald-100 text-emerald-900 text-[11px] font-bold uppercase tracking-wider shadow-sm">
                  {product.isCombo ? 'Combo Especial' : 'Diseño 3D'}
                </span>
              </div>

              {/* Acceso directo al visor 3D */}
              {model && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewMode('3d');
                  }}
                  className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z M4 7.5l8 4.5 8-4.5 M12 12v9" />
                  </svg>
                  Ver en tu espacio
                </button>
              )}

              {/* Zoom indicator */}
              <div className="absolute bottom-4 right-4 px-3.5 py-1.5 rounded-full bg-emerald-950/75 backdrop-blur-md text-white text-xs font-semibold opacity-80 group-hover:opacity-100 transition-opacity">
                Ampliar foto
              </div>

              {/* Image counter */}
              {images.length > 1 && (
                <div className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-emerald-950 text-xs font-bold shadow-sm">
                  {activeIndex + 1} / {images.length}
                </div>
              )}

              {/* Prev / Next arrows */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 hover:bg-emerald-600 hover:text-white text-emerald-950 shadow-lg flex items-center justify-center transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label="Foto anterior"
                  >
                    ❮
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 hover:bg-emerald-600 hover:text-white text-emerald-950 shadow-lg flex items-center justify-center transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label="Foto siguiente"
                  >
                    ❯
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-3">
                {images.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`aspect-square rounded-2xl overflow-hidden bg-white border-2 transition-all p-1 ${
                      activeIndex === idx
                        ? 'border-emerald-600 ring-2 ring-emerald-500/25 scale-[1.02]'
                        : 'border-emerald-100 hover:border-emerald-300 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${product.name} vista ${idx + 1}`}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  </button>
                ))}
              </div>
            )}
            </>
            )}
          </div>

          {/* RIGHT: BUYING PANEL */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 lg:sticky lg:top-24 rounded-[2rem] bg-white border border-emerald-100 shadow-xl shadow-emerald-950/5 p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Disponible para pedido
                </span>
                {product.stock > 0 && (
                  <span className="px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold">
                    Stock taller: {product.stock} u.
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-emerald-950 leading-tight">
                {product.name}
              </h1>

              {/* Price block */}
              <div className="flex items-baseline gap-3 pt-1">
                <span className="text-3xl sm:text-4xl font-black text-emerald-700">
                  {formatPrice(unitPrice)}
                </span>
                {hasPromo && (
                  <span className="text-lg font-semibold text-zinc-400 line-through">
                    {formatPrice(selectedVariant.originalPrice)}
                  </span>
                )}
              </div>

              {product.wholesalePrice > 0 && product.wholesaleMinQty > 0 && (
                <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-white border border-emerald-100 px-4 py-2.5 text-xs font-semibold text-emerald-900">
                  Precio mayorista desde {product.wholesaleMinQty} unidades:{' '}
                  <span className="font-black text-emerald-700">
                    {formatPrice(product.wholesalePrice)} c/u
                  </span>
                </div>
              )}
            </div>

            {product.description && (
              <div className="border-t border-emerald-50 pt-4">
                <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-800/70 mb-2">
                  Descripción
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}

            {/* Variants selector */}
            {product.variants.length > 0 && (
              <div className="border-t border-emerald-50 pt-4 space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-800/70">
                  Elegí una opción
                </h2>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-4 py-2 rounded-2xl text-xs font-bold border transition-all ${
                          isSelected
                            ? 'bg-emerald-950 text-white border-emerald-950 shadow-md'
                            : 'bg-white text-emerald-950 border-emerald-200 hover:border-emerald-500'
                        }`}
                      >
                        {variant.attributes || 'Estándar'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color de filamento (productos con modelo 3D) */}
            {modelColors.length > 0 && selectedColor && (
              <div className="border-t border-emerald-50 pt-4 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-800/70">
                  Color{' '}
                  <span className="ml-1 normal-case tracking-normal text-sm font-semibold text-emerald-950">
                    {selectedColor.name}
                  </span>
                </h2>
                <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Color del filamento">
                  {modelColors.map((color) => {
                    const isSelected = selectedColor.id === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={color.name}
                        title={color.name}
                        onClick={() => {
                          setSelectedColorId(color.id);
                          setViewMode('3d');
                        }}
                        style={{ backgroundColor: color.hex }}
                        className={`h-9 w-9 rounded-full ring-offset-2 transition-transform ${
                          isSelected
                            ? 'scale-110 ring-2 ring-emerald-600'
                            : 'ring-1 ring-black/10 hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
                <p className="text-xs text-zinc-500">
                  Tocá un color para verlo en el modelo 3D. Lo imprimimos en el color que elijas.
                </p>
              </div>
            )}

            {/* Quantity + Actions */}
            <div className="border-t border-emerald-50 pt-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-800/70">
                  Cantidad
                </span>
                <div className="flex items-center bg-emerald-50/70 border border-emerald-200 rounded-full p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-full bg-white text-emerald-950 font-bold hover:bg-emerald-100 transition-colors shadow-sm"
                    aria-label="Restar unidad"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-extrabold text-sm text-emerald-950">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-8 h-8 rounded-full bg-white text-emerald-950 font-bold hover:bg-emerald-100 transition-colors shadow-sm"
                    aria-label="Sumar unidad"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  size="lg"
                  onPress={() =>
                    addToCart(product, quantity, selectedVariant, { color: selectedColor?.name })
                  }
                  className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white font-extrabold text-base h-14 rounded-2xl shadow-lg shadow-emerald-600/25 active:scale-[0.99] transition-all"
                >
                  Agregar al carrito • {formatPrice(unitPrice * quantity)}
                </Button>

                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full"
                >
                  <Button
                    size="lg"
                    variant="bordered"
                    className="w-full border-emerald-600 text-emerald-800 hover:bg-emerald-50 font-bold text-sm h-12 rounded-2xl"
                  >
                    Pedir directo por WhatsApp
                  </Button>
                </a>
              </div>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl bg-emerald-50/60 p-3.5 border border-emerald-100/80">
                <p className="text-[11px] font-extrabold text-emerald-950">
                  Calidad Garantizada
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Revisión pieza por pieza
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50/60 p-3.5 border border-emerald-100/80">
                <p className="text-[11px] font-extrabold text-emerald-950">
                  Envíos y Retiros
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Coordinación rápida por WA
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-emerald-100">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
                  Seguí explorando
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-emerald-950 mt-1">
                  También te puede gustar
                </h2>
              </div>
              <Link
                to="/"
                className="text-xs font-bold uppercase tracking-widest text-emerald-700 hover:text-emerald-950 transition-colors"
              >
                Ver todo →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item, idx) => (
                <CardProducto key={item.id} item={item} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
