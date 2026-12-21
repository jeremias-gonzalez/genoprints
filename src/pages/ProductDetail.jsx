import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Skeleton } from '@heroui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { useCart } from '../components/CartContext';
import ProductTile from '../components/ProductTile';
import ProductGallery from '../components/product/ProductGallery';
import DimensionDrawing from '../components/product/DimensionDrawing';
import { getGlbDimensions } from '../components/product/glbBounds';
import { formatCm } from '../components/product/modelColor';
import {
  fetchStoreProductById,
  fetchStoreProducts,
  formatPrice,
} from '../services/productsRepository';
import { getModelColors, getProductModel } from '../data/productModels';
import {
  defaultMaterial,
  productFaq,
  productionDays,
  purchaseInfo,
} from '../data/productPageContent';
import { useProductSeo } from '../lib/useProductSeo';

// El visor 3D (y su librería) se descarga solo si el producto tiene modelo y se abre la vista 3D.
const ProductViewer3D = lazy(() => import('../components/product/ProductViewer3D'));

const MEDIA_ASPECT = 'aspect-square sm:aspect-[4/3.6]';

const InfoIcon = ({ id }) => {
  const paths = {
    pickup: 'M4 10.5 12 4l8 6.5V20H4v-9.5Z M9.5 20v-5.5h5V20',
    shipping: 'M3 7h11v9H3z M14 10h4l3 3v3h-7 M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z M17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
    payment: 'M3 6.5h18v11H3z M3 10h18 M7 14.5h3',
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" className="mt-0.5 h-5 w-5 shrink-0 text-geno-700" aria-hidden="true">
      <path d={paths[id] || paths.payment} />
    </svg>
  );
};

const FaqItem = ({ item, open, onToggle, id }) => (
  <div className="border-b border-geno-100">
    <h3 className="m-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-6 py-4 text-left text-[15px] font-semibold text-geno-900 hover:text-geno-700"
      >
        {item.q}
        <motion.svg
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
          className="h-5 w-5 shrink-0 text-geno-700" aria-hidden="true"
          animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.2 }}
        >
          <path strokeLinecap="round" d="M12 5v14M5 12h14" />
        </motion.svg>
      </button>
    </h3>
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={`${id}-panel`}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="overflow-hidden"
        >
          <p className="max-w-[62ch] pb-5 text-[15px] leading-relaxed text-geno-muted">{item.a}</p>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart, startCheckout } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState('photos'); // photos | video | 3d
  const [selectedColorId, setSelectedColorId] = useState(null);
  const [dimensions, setDimensions] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const [showBuyBar, setShowBuyBar] = useState(false);
  const buyButtonsRef = useRef(null);

  const loadProduct = async () => {
    setLoading(true);
    setError(null);
    setQuantity(1);
    setViewMode('photos');
    setSelectedColorId(null);
    setDimensions(null);
    setOpenFaq(null);
    try {
      const [item, allItems] = await Promise.all([
        fetchStoreProductById(id),
        fetchStoreProducts(),
      ]);
      setProduct(item);
      setSelectedVariant(item?.variants?.[0] ?? null);
      setRelatedProducts((allItems || []).filter((p) => p.id !== id).slice(0, 4));
    } catch (err) {
      console.error('Error loading product detail:', err);
      setError('No pudimos cargar este producto. Revisá tu conexión y volvé a intentar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const model = getProductModel(product);
  const modelSrc = model?.src;

  // Medidas reales leídas del modelo 3D (sin cargar el visor).
  useEffect(() => {
    let alive = true;
    if (modelSrc) getGlbDimensions(modelSrc).then((d) => alive && setDimensions(d));
    return () => {
      alive = false;
    };
  }, [modelSrc]);

  // Barra de compra fija en mobile cuando los botones principales salen de pantalla.
  useEffect(() => {
    if (loading || !product) return undefined;
    const update = () => {
      const el = buyButtonsRef.current;
      if (el) setShowBuyBar(el.getBoundingClientRect().bottom < 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [loading, product]);

  const unitPrice =
    selectedVariant?.promotionalPrice || selectedVariant?.originalPrice || product?.price || 0;
  const hasPromo =
    selectedVariant?.promotionalPrice &&
    selectedVariant?.originalPrice &&
    selectedVariant.promotionalPrice < selectedVariant.originalPrice;
  const inStock = (product?.stock ?? 0) > 0;
  const leadTime = `${productionDays.min} a ${productionDays.max} días hábiles`;

  useProductSeo(product, unitPrice, inStock);

  if (loading) {
    return (
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12">
        <Skeleton className="aspect-square rounded-[20px] lg:col-span-7" />
        <div className="space-y-4 pt-2 lg:col-span-5">
          <Skeleton className="h-10 w-3/4 rounded-lg" />
          <Skeleton className="h-8 w-1/3 rounded-lg" />
          <Skeleton className="h-5 w-2/3 rounded-lg" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-start justify-center gap-4 px-6">
        <h1 className="text-2xl font-bold tracking-tight text-geno-900">
          {error ? 'No se pudo cargar el producto' : 'Este producto ya no está publicado'}
        </h1>
        <p className="text-geno-muted">
          {error || 'Puede que lo hayamos sacado de la tienda. Mirá el resto de los productos.'}
        </p>
        <div className="flex gap-3">
          {error && (
            <button type="button" onClick={loadProduct} className="h-11 rounded-xl bg-geno-700 px-5 font-semibold text-white hover:bg-geno-800">
              Volver a intentar
            </button>
          )}
          <Link to="/productos" className="inline-flex h-11 items-center rounded-xl px-5 font-semibold text-geno-700 ring-1 ring-geno-100 hover:bg-geno-50">
            Ver productos
          </Link>
        </div>
      </div>
    );
  }

  const modelColors = getModelColors(model);
  const selectedColor =
    modelColors.find((c) => c.id === selectedColorId) || modelColors[0] || null;

  const views = [
    { id: 'photos', label: 'Fotos' },
    product.videoUrl && { id: 'video', label: 'Video' },
    model && { id: '3d', label: 'Ver en 3D' },
  ].filter(Boolean);
  const currentView = views.some((v) => v.id === viewMode) ? viewMode : 'photos';

  const addCurrent = (opts = {}) =>
    addToCart(product, quantity, selectedVariant, { color: selectedColor?.name, ...opts });
  const buyNow = () => {
    addCurrent({ silent: true });
    startCheckout();
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: `${product.name} en Geno Prints`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success('Link copiado');
    } catch (err) {
      if (err?.name !== 'AbortError') toast.error('No se pudo copiar el link');
    }
  };

  const specs = [
    { label: 'Material', value: defaultMaterial },
    dimensions && {
      label: 'Medidas',
      value: `${formatCm(dimensions.x)} × ${formatCm(dimensions.y)} × ${formatCm(dimensions.z)} cm`,
    },
    modelColors.length > 0 && { label: 'Colores', value: modelColors.map((c) => c.name).join(', ') },
    { label: 'Fabricación', value: inStock ? 'Lista para entregar' : `Se imprime a pedido, ${leadTime}` },
  ].filter(Boolean);

  return (
    <div className="bg-white pb-28 lg:pb-20">
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-8">
        <nav aria-label="Ruta" className="mb-5 flex items-center gap-2 text-sm text-geno-muted">
          <Link to="/" className="hover:text-geno-700">Inicio</Link>
          <span aria-hidden="true">/</span>
          <Link to="/productos" className="hover:text-geno-700">Productos</Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-geno-900" aria-current="page">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-14">
          {/* Fotos, video y 3D */}
          <div className="space-y-4 lg:col-span-7">
            {currentView === 'photos' && (
              <ProductGallery key={product.id} images={product.images} name={product.name} aspectClass={MEDIA_ASPECT} />
            )}

            {currentView === 'video' && (
              <div className={`${MEDIA_ASPECT} w-full overflow-hidden rounded-[20px] bg-geno-900`}>
                <video key={product.videoUrl} src={product.videoUrl} controls playsInline preload="metadata"
                  poster={product.mainImage || undefined} className="h-full w-full object-contain" />
              </div>
            )}

            {currentView === '3d' && model && (
              <div className="aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-geno-50 sm:aspect-[4/3.6]">
                <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-geno-muted">Cargando el modelo 3D…</div>}>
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

            {views.length > 1 && (
              <div role="tablist" aria-label="Cómo ver el producto" className="flex gap-6 border-b border-geno-100">
                {views.map((view) => {
                  const isActive = currentView === view.id;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setViewMode(view.id)}
                      className={`relative pb-3 text-[15px] font-semibold transition-colors ${isActive ? 'text-geno-900' : 'text-geno-muted hover:text-geno-900'}`}
                    >
                      {view.label}
                      {isActive && (
                        <motion.span layoutId="detail-view-line" transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                          className="absolute inset-x-0 -bottom-px h-0.5 bg-geno-700" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Compra */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-geno-900 sm:text-[40px]">
                {product.name}
              </h1>
              <button type="button" onClick={share} aria-label="Compartir producto"
                className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-geno-900 ring-1 ring-geno-100 hover:bg-geno-50">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-[18px] w-[18px]" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15V3m0 0L8 7m4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                </svg>
              </button>
            </div>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-[26px] font-semibold tracking-tight text-geno-900 sm:text-3xl">{formatPrice(unitPrice)}</span>
              {hasPromo && (
                <span className="text-lg text-geno-muted line-through">{formatPrice(selectedVariant.originalPrice)}</span>
              )}
            </div>

            <p className="mt-2 flex items-center gap-2 text-[15px] text-geno-900">
              <span className={`h-2 w-2 rounded-full ${inStock ? 'bg-geno-500' : 'bg-amber-500'}`} aria-hidden="true" />
              {inStock ? 'Lista para entregar' : `Se imprime a pedido. Lista en ${leadTime}.`}
            </p>

            {product.wholesalePrice > 0 && product.wholesaleMinQty > 0 && (
              <p className="mt-2 text-[15px] text-geno-muted">
                Comprando {product.wholesaleMinQty} o más, {formatPrice(product.wholesalePrice)} cada una.
              </p>
            )}

            <div className="mt-6 space-y-6 border-t border-geno-100 pt-6">
              {product.variants.length > 1 && (
                <fieldset>
                  <legend className="mb-2.5 text-[15px] text-geno-900">
                    Opción: <span className="font-semibold">{selectedVariant?.attributes}</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => {
                      const isSelected = selectedVariant?.id === variant.id;
                      return (
                        <button key={variant.id} type="button" aria-pressed={isSelected} onClick={() => setSelectedVariant(variant)}
                          className={`h-10 rounded-lg px-4 text-sm font-medium transition-colors ${isSelected ? 'bg-geno-900 text-white' : 'text-geno-900 ring-1 ring-geno-100 hover:ring-geno-700'}`}>
                          {variant.attributes || 'Estándar'}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {modelColors.length > 0 && selectedColor && (
                <fieldset>
                  <legend className="mb-2.5 text-[15px] text-geno-900">
                    Color: <span className="font-semibold">{selectedColor.name}</span>
                  </legend>
                  <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Color del filamento">
                    {modelColors.map((color) => {
                      const isSelected = selectedColor.id === color.id;
                      return (
                        <button key={color.id} type="button" role="radio" aria-checked={isSelected} aria-label={color.name} title={color.name}
                          onClick={() => {
                            setSelectedColorId(color.id);
                            if (model) setViewMode('3d');
                          }}
                          style={{ backgroundColor: color.hex }}
                          className={`h-9 w-9 rounded-full ring-offset-2 transition-shadow ${isSelected ? 'ring-2 ring-geno-900' : 'ring-1 ring-black/10 hover:ring-geno-700'}`} />
                      );
                    })}
                  </div>
                  {model && <p className="mt-2 text-sm text-geno-muted">Al elegir un color lo ves aplicado en el modelo 3D.</p>}
                </fieldset>
              )}

              <div ref={buyButtonsRef} className="space-y-3">
                <div className="flex gap-3">
                  <div className="flex h-[52px] items-center rounded-xl ring-1 ring-geno-100">
                    <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Restar una unidad"
                      className="h-full w-11 rounded-l-xl text-lg text-geno-900 hover:bg-geno-50 disabled:opacity-30" disabled={quantity <= 1}>−</button>
                    <span className="w-8 text-center font-semibold tabular-nums text-geno-900" aria-live="polite">{quantity}</span>
                    <button type="button" onClick={() => setQuantity((q) => Math.min(100, q + 1))} aria-label="Sumar una unidad"
                      className="h-full w-11 rounded-r-xl text-lg text-geno-900 hover:bg-geno-50">+</button>
                  </div>
                  <button type="button" onClick={() => addCurrent()}
                    className="h-[52px] flex-1 rounded-xl bg-geno-700 px-4 text-[15px] font-semibold text-white transition-colors hover:bg-geno-800 active:bg-geno-900">
                    Agregar al carrito
                  </button>
                </div>
                <button type="button" onClick={buyNow}
                  className="h-[52px] w-full rounded-xl text-[15px] font-semibold text-geno-900 ring-1 ring-geno-900/80 transition-colors hover:bg-geno-50">
                  Comprar ahora
                </button>
                {quantity > 1 && (
                  <p className="text-center text-sm text-geno-muted">
                    {quantity} unidades: {formatPrice(unitPrice * quantity)}
                  </p>
                )}
              </div>

              <ul className="space-y-4 border-t border-geno-100 pt-6">
                {purchaseInfo.map((info) => (
                  <li key={info.id} className="flex gap-3">
                    <InfoIcon id={info.id} />
                    <div>
                      <p className="text-[15px] font-semibold text-geno-900">{info.title}</p>
                      <p className="text-sm leading-relaxed text-geno-muted">{info.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sobre la pieza, ficha y preguntas */}
        <div className="mt-16 grid grid-cols-1 gap-12 border-t border-geno-100 pt-12 lg:mt-24 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            {product.description && (
              <section aria-labelledby="sobre-la-pieza" className="mb-14">
                <h2 id="sobre-la-pieza" className="text-2xl font-bold tracking-tight text-geno-900">Sobre la pieza</h2>
                <p className="mt-4 max-w-[62ch] whitespace-pre-line text-[17px] font-light leading-[1.65] text-geno-900">
                  {product.description}
                </p>
              </section>
            )}

            <section aria-labelledby="preguntas">
              <h2 id="preguntas" className="text-2xl font-bold tracking-tight text-geno-900">Preguntas frecuentes</h2>
              <div className="mt-3 border-t border-geno-100">
                {productFaq.map((item, i) => (
                  <FaqItem key={item.q} id={`faq-${i}`} item={item} open={openFaq === i}
                    onToggle={() => setOpenFaq((cur) => (cur === i ? null : i))} />
                ))}
              </div>
            </section>
          </div>

          <section aria-labelledby="ficha" className="lg:col-span-5">
            <h2 id="ficha" className="text-2xl font-bold tracking-tight text-geno-900">Ficha de la pieza</h2>
            {dimensions && (
              <div className="mt-6 rounded-[20px] bg-geno-50 px-5 py-6 sm:px-8">
                <DimensionDrawing dimensions={dimensions} />
              </div>
            )}
            <dl className="mt-6 divide-y divide-geno-100 border-y border-geno-100">
              {specs.map((spec) => (
                <div key={spec.label} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3 text-[15px]">
                  <dt className="text-geno-muted">{spec.label}</dt>
                  <dd className="m-0 text-geno-900">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {relatedProducts.length > 0 && (
          <section aria-labelledby="relacionados" className="mt-20 border-t border-geno-100 pt-12">
            <div className="mb-8 flex items-baseline justify-between gap-4">
              <h2 id="relacionados" className="text-2xl font-bold tracking-tight text-geno-900 sm:text-3xl">También te puede gustar</h2>
              <Link to="/productos" className="shrink-0 text-[15px] font-semibold text-geno-700 hover:text-geno-900">Ver todos los productos</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductTile key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Barra de compra fija en mobile */}
      <AnimatePresence>
        {showBuyBar && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 38 }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-geno-100 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden"
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-geno-muted">{product.name}</p>
                <p className="text-lg font-semibold text-geno-900">{formatPrice(unitPrice)}</p>
              </div>
              <button type="button" onClick={() => addCurrent()}
                className="h-12 rounded-xl bg-geno-700 px-5 text-[15px] font-semibold text-white active:bg-geno-800">
                Agregar al carrito
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductDetail;
