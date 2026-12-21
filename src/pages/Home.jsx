import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Keyboard, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

import CardProducto from '../components/CardProducto';
import HeroVideo from '../components/home/HeroVideo';
import ScrollPrompt from '../components/home/ScrollPrompt';
import VideoRail from '../components/home/VideoRail';
import HowItWorksScroller from '../components/home/HowItWorksScroller';
import LaunchSection from '../components/home/LaunchSection';
import { fetchStoreProducts, splitLaunchProduct } from '../services/productsRepository';
import { howItWorksVideos, scrollPrompts } from '../data/homeContent';
import { useConsent } from '../lib/consent';

/**
 * true desde que la parte de arriba del elemento entra en pantalla, y queda así.
 * Usa la posición en cada scroll, así también cuenta si el usuario saltó por encima
 * de la sección desde el menú. `inset` reserva una franja inferior (0.3 = 30%).
 */
function useReached(ref, inset = 0) {
  const [reached, setReached] = useState(false);
  useEffect(() => {
    if (reached) return undefined;
    const check = () => {
      const el = ref.current;
      if (el && el.getBoundingClientRect().top < window.innerHeight * (1 - inset)) {
        setReached(true);
      }
    };
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [ref, inset, reached]);
  return reached;
}

const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

/**
 * Título de sección con dos grosores.
 * compact: más chico y, en pantallas anchas, en una sola línea (para la sección fijada de videos).
 */
const SectionHeading = ({ strong, light, body, id, compact = false }) => (
  <div className={compact ? 'max-w-5xl' : 'max-w-3xl'}>
    <h2 id={id} className={`${compact ? 'display-md' : 'display-lg'} text-geno-900`}>
      <span className={`font-bold ${compact ? 'block lg:inline' : 'block'}`}>{strong}</span>
      {compact && <span className="hidden lg:inline"> </span>}
      <span className={`font-light text-geno-700 ${compact ? 'block lg:inline' : 'block'}`}>{light}</span>
    </h2>
    {body && (
      <p
        className={`max-w-xl font-normal leading-relaxed text-geno-muted ${
          compact ? 'mt-2 text-base' : 'mt-5 text-lg'
        }`}
      >
        {body}
      </p>
    )}
  </div>
);

const Home = () => {
  const location = useLocation();
  const consent = useConsent();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await fetchStoreProducts());
    } catch (err) {
      console.error('Error al cargar productos de la tienda:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Si llega con un ancla (/#productos), bajar hasta esa sección.
  useEffect(() => {
    if (!location.hash) return undefined;
    const t = setTimeout(() => scrollToId(location.hash.slice(1)), 120);
    return () => clearTimeout(t);
  }, [location.hash]);

  const { launch, rest } = useMemo(() => splitLaunchProduct(products), [products]);
  const launchEmpty = !loading && !error && !launch;

  const productVideos = useMemo(() => {
    const list = launch ? [launch, ...rest] : [];
    return list.slice(0, 9).map((p) => ({
      id: `pv-${p.id}`,
      title: p.name,
      description: 'Cómo funciona y cómo se usa.',
      src: p.videoUrl,
    }));
  }, [launch, rest]);

  // --- Carteles que invitan a seguir bajando ---
  const howRef = useRef(null);
  const howEndRef = useRef(null);
  const launchRef = useRef(null);
  const carouselEndRef = useRef(null);
  const videosRef = useRef(null);

  const reachedHow = useReached(howRef, 0.3);
  const reachedHowEnd = useReached(howEndRef);
  const reachedLaunch = useReached(launchRef, 0.35);
  const reachedCarouselEnd = useReached(carouselEndRef);
  const reachedVideos = useReached(videosRef, 0.3);

  const [dismissed, setDismissed] = useState({});
  const dismiss = (key) => setDismissed((d) => ({ ...d, [key]: true }));

  // El primer cartel espera a que el usuario elija las cookies y a que el banner se vea un momento.
  const [introReady, setIntroReady] = useState(false);
  useEffect(() => {
    if (!consent) return undefined;
    const t = setTimeout(() => setIntroReady(true), 1400);
    return () => clearTimeout(t);
  }, [consent]);

  const showToHow = introReady && !reachedHow && !dismissed.toHow;
  const showToLaunch = Boolean(consent) && reachedHowEnd && !reachedLaunch && !dismissed.toLaunch;
  const showToVideos =
    Boolean(consent) && reachedCarouselEnd && !reachedVideos && !dismissed.toVideos;

  return (
    <div className="bg-white">
      {/* 1. Banner principal */}
      <HeroVideo onExplore={() => scrollToId('como-funciona')} />

      {/* 2. Cómo funciona el producto: tarjetas que avanzan de costado al bajar */}
      <HowItWorksScroller
        ref={howRef}
        endRef={howEndRef}
        id="como-funciona"
        items={howItWorksVideos}
        heading={
          <SectionHeading
            compact
            strong="Miralo funcionar."
            light="Antes de que llegue a tus manos."
            body="Seguí bajando para pasar los videos."
          />
        }
      />

      {/* 3. Primer lanzamiento */}
      <LaunchSection
        ref={launchRef}
        product={launch}
        loading={loading}
        error={error}
        onRetry={loadProducts}
      />

      {/* 4. Resto de los productos */}
      <section
        id="productos"
        aria-labelledby="productos-title"
        className={`relative scroll-mt-20 overflow-x-clip px-5 py-24 sm:px-8 lg:py-28 ${
          launchEmpty
            ? // Recibe el verde de "Muy pronto" y lo funde a blanco
              'bg-[linear-gradient(180deg,#047857_0%,#10b981_9%,#a7f3d0_22%,#ecfdf5_36%,#ffffff_55%)]'
            : 'bg-[linear-gradient(180deg,#ecfdf5_0%,#ffffff_45%)]'
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              id="productos-title"
              strong="Toda la colección."
              light="Hecha en nuestro taller."
            />
            <div className="flex items-center gap-4">
            <Link
              to="/productos"
              className="text-[15px] font-semibold text-geno-700 underline-offset-4 hover:text-geno-900 hover:underline"
            >
              Ver todos los productos
            </Link>
            {rest.length > 1 && (
              <div className="hidden gap-2 md:flex">
                <button
                  type="button"
                  aria-label="Productos anteriores"
                  className="products-prev flex h-11 w-11 items-center justify-center rounded-full border border-geno-700/20 bg-white text-geno-800 transition-colors hover:border-geno-700 disabled:opacity-30"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label="Más productos"
                  className="products-next flex h-11 w-11 items-center justify-center rounded-full border border-geno-700/20 bg-white text-geno-800 transition-colors hover:border-geno-700 disabled:opacity-30"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            )}
            </div>
          </div>

          <div className="mt-12">
            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-[4/5.6] animate-pulse rounded-3xl bg-geno-50" />
                ))}
              </div>
            ) : rest.length > 0 ? (
              <Swiper
                modules={[Navigation, Keyboard, A11y]}
                navigation={{ prevEl: '.products-prev', nextEl: '.products-next' }}
                keyboard={{ enabled: true }}
                spaceBetween={20}
                slidesPerView={1.15}
                breakpoints={{ 640: { slidesPerView: 2.15 }, 1024: { slidesPerView: 3.2 }, 1280: { slidesPerView: 4 } }}
                className="!overflow-visible"
              >
                {rest.map((item, idx) => (
                  <SwiperSlide key={item.id} className="!h-auto">
                    <CardProducto item={item} index={idx} />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <p className="max-w-md text-lg font-light text-geno-muted">
                {error
                  ? 'No pudimos cargar los productos. Revisá tu conexión y volvé a intentar.'
                  : 'Estamos sumando más piezas a la tienda. Volvé pronto.'}
              </p>
            )}
          </div>
        </div>
        {/* Marca el final del carrusel: dispara el aviso de los videos */}
        <div ref={carouselEndRef} className="absolute inset-x-0 bottom-10 h-px" aria-hidden="true" />
      </section>

      {/* 5. Videos de cada producto */}
      <section
        ref={videosRef}
        id="videos"
        aria-labelledby="videos-title"
        className="scroll-mt-20 bg-white px-5 pb-28 pt-8 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            id="videos-title"
            strong="Cada pieza, en acción."
            light="Así funciona lo que viste."
          />
          <div className="mt-14">
            {productVideos.length > 0 ? (
              <VideoRail items={productVideos} />
            ) : (
              <VideoRail
                items={[1, 2, 3].map((n) => ({ id: `pv-empty-${n}`, title: 'Próximamente', src: null }))}
              />
            )}
          </div>
        </div>
      </section>

      {/* Carteles */}
      <ScrollPrompt
        open={showToHow}
        from="bottom"
        {...scrollPrompts.toHowItWorks}
        onAction={() => scrollToId('como-funciona')}
        onClose={() => dismiss('toHow')}
      />
      <ScrollPrompt
        open={showToLaunch}
        from="bottom"
        tone="vivid"
        {...scrollPrompts.toLaunch}
        onAction={() => scrollToId('lanzamiento')}
        onClose={() => dismiss('toLaunch')}
      />
      <ScrollPrompt
        open={showToVideos}
        from="top"
        {...scrollPrompts.toProductVideos}
        onAction={() => scrollToId('videos')}
        onClose={() => dismiss('toVideos')}
      />
    </div>
  );
};

export default Home;
