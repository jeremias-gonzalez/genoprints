import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Skeleton } from '@heroui/react';
import ProductTile from '../components/ProductTile';
import { displayPrice, productColors } from '../lib/productHelpers';
import {
  fetchStoreCategories,
  fetchStoreProducts,
  formatPrice,
} from '../services/productsRepository';
import { filamentColors } from '../data/productModels';

const SORTS = [
  { id: 'destacados', label: 'Destacados' },
  { id: 'precio-asc', label: 'Menor precio' },
  { id: 'precio-desc', label: 'Mayor precio' },
  { id: 'nuevos', label: 'Más nuevos' },
];

const normalize = (s) =>
  (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const toNumber = (v) => (v === null || v === '' || Number.isNaN(Number(v)) ? null : Number(v));

/** Bloque de filtros: se usa en la columna de desktop y en el panel de mobile. */
const heading = 'mb-3 text-[15px] font-semibold text-geno-900';
const field =
  'h-10 w-full rounded-lg px-3 text-sm text-geno-900 ring-1 ring-geno-100 outline-none placeholder:text-geno-muted/60 focus:ring-2 focus:ring-geno-700';

/** Rango de precio. Se vuelve a montar (key) cuando el rango cambia desde afuera. */
const PriceForm = ({ min, max, setParam }) => {
  const [minDraft, setMinDraft] = useState(min ?? '');
  const [maxDraft, setMaxDraft] = useState(max ?? '');

  const applyPrice = (e) => {
    e.preventDefault();
    setParam({ min: minDraft === '' ? null : minDraft, max: maxDraft === '' ? null : maxDraft });
  };

  return (
    <form onSubmit={applyPrice} className="space-y-2.5">
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="precio-min">Precio mínimo</label>
        <input id="precio-min" inputMode="numeric" placeholder="Mínimo" value={minDraft}
          onChange={(e) => setMinDraft(e.target.value.replace(/\D/g, ''))} className={field} />
        <span className="text-geno-muted" aria-hidden="true">a</span>
        <label className="sr-only" htmlFor="precio-max">Precio máximo</label>
        <input id="precio-max" inputMode="numeric" placeholder="Máximo" value={maxDraft}
          onChange={(e) => setMaxDraft(e.target.value.replace(/\D/g, ''))} className={field} />
      </div>
      <button type="submit" className="h-10 w-full rounded-lg text-sm font-semibold text-geno-900 ring-1 ring-geno-900/80 hover:bg-geno-50">
        Aplicar precio
      </button>
    </form>
  );
};

const Filters = ({ categories, activeSlug, colorOptions, filters, setParam, toggleColor, catLink }) => {

  return (
    <div className="space-y-8">
      {categories.length > 0 && (
        <section>
          <h2 className={heading}>Categoría</h2>
          <ul className="space-y-1">
            <li>
              <Link to={catLink(null)} aria-current={!activeSlug ? 'page' : undefined}
                className={`block rounded-lg px-2.5 py-1.5 text-[15px] ${!activeSlug ? 'bg-geno-50 font-semibold text-geno-900' : 'text-geno-muted hover:text-geno-900'}`}>
                Todos los productos
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={catLink(c.slug)} aria-current={activeSlug === c.slug ? 'page' : undefined}
                  className={`block rounded-lg px-2.5 py-1.5 text-[15px] ${activeSlug === c.slug ? 'bg-geno-50 font-semibold text-geno-900' : 'text-geno-muted hover:text-geno-900'}`}>
                  {c.name}
                  <span className="ml-1.5 text-sm text-geno-muted/70">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {colorOptions.length > 0 && (
        <section>
          <h2 className={heading}>Color</h2>
          <div className="flex flex-wrap gap-2.5">
            {colorOptions.map((c) => {
              const on = filters.colors.includes(c.id);
              return (
                <button key={c.id} type="button" aria-pressed={on} onClick={() => toggleColor(c.id)}
                  className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm transition-colors ${on ? 'bg-geno-900 text-white' : 'text-geno-900 ring-1 ring-geno-100 hover:ring-geno-700'}`}>
                  <span className="h-6 w-6 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c.hex }} />
                  {c.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <h2 className={heading}>Precio</h2>
        <PriceForm key={`${filters.min ?? ''}-${filters.max ?? ''}`} min={filters.min} max={filters.max} setParam={setParam} />
      </section>

      <section>
        <h2 className={heading}>Entrega</h2>
        <label className="flex cursor-pointer items-center gap-3 text-[15px] text-geno-900">
          <input type="checkbox" checked={filters.stock} onChange={(e) => setParam({ stock: e.target.checked ? '1' : null })}
            className="h-5 w-5 rounded accent-geno-700" />
          Lista para entregar
        </label>
      </section>
    </div>
  );
};

const Productos = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState(params.get('q') || '');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [items, cats] = await Promise.all([
        fetchStoreProducts(),
        fetchStoreCategories().catch(() => []),
      ]);
      setProducts(items);
      setCategories(cats);
    } catch (err) {
      console.error('Error loading catalog:', err);
      setError('No pudimos cargar los productos. Revisá tu conexión y volvé a intentar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filters = {
    q: params.get('q') || '',
    colors: (params.get('color') || '').split(',').filter(Boolean),
    min: toNumber(params.get('min')),
    max: toNumber(params.get('max')),
    stock: params.get('stock') === '1',
    sort: SORTS.some((s) => s.id === params.get('orden')) ? params.get('orden') : 'destacados',
  };

  // Parte siempre de la URL actual (no de un render anterior), para no pisar un cambio reciente.
  const setParam = (patch) => {
    setParams(
      () => {
        const next = new URLSearchParams(window.location.search);
        Object.entries(patch).forEach(([k, v]) => {
          if (v === null || v === undefined || v === '') next.delete(k);
          else next.set(k, String(v));
        });
        return next;
      },
      { replace: true }
    );
  };

  const toggleColor = (id) => {
    setParams(
      () => {
        const next = new URLSearchParams(window.location.search);
        const set = new Set((next.get('color') || '').split(',').filter(Boolean));
        if (set.has(id)) set.delete(id);
        else set.add(id);
        if (set.size) next.set('color', [...set].join(','));
        else next.delete('color');
        return next;
      },
      { replace: true }
    );
  };

  // Búsqueda con una pequeña espera mientras se escribe.
  useEffect(() => {
    const t = setTimeout(() => setParam({ q: query.trim() || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const catLink = (catSlug) => `/productos${catSlug ? `/${catSlug}` : ''}${params.toString() ? `?${params}` : ''}`;

  const activeCategory = categories.find((c) => c.slug === slug) || null;

  // Categorías con al menos un producto publicado, con su cantidad.
  const categoriesWithCount = useMemo(
    () =>
      categories
        .map((c) => ({ ...c, count: products.filter((p) => p.categoryIds.includes(c.id)).length }))
        .filter((c) => c.count > 0),
    [categories, products]
  );

  const inCategory = useMemo(
    () => (activeCategory ? products.filter((p) => p.categoryIds.includes(activeCategory.id)) : products),
    [products, activeCategory]
  );

  // Solo se ofrecen colores que tiene algún producto de la categoría.
  const colorOptions = useMemo(() => {
    const present = new Set(inCategory.flatMap((p) => productColors(p).map((c) => c.id)));
    return filamentColors.filter((c) => present.has(c.id));
  }, [inCategory]);

  const results = useMemo(() => {
    const q = normalize(filters.q);
    const list = inCategory.filter((p) => {
      const price = displayPrice(p);
      if (q && !normalize(`${p.name} ${p.description}`).includes(q)) return false;
      if (filters.colors.length && !productColors(p).some((c) => filters.colors.includes(c.id))) return false;
      if (filters.min !== null && price < filters.min) return false;
      if (filters.max !== null && price > filters.max) return false;
      if (filters.stock && !(p.stock > 0)) return false;
      return true;
    });
    const sorted = [...list];
    if (filters.sort === 'precio-asc') sorted.sort((a, b) => displayPrice(a) - displayPrice(b));
    if (filters.sort === 'precio-desc') sorted.sort((a, b) => displayPrice(b) - displayPrice(a));
    if (filters.sort === 'nuevos') sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inCategory, params]);

  const chips = [
    filters.q && { key: 'q', label: `“${filters.q}”`, clear: () => { setQuery(''); setParam({ q: null }); } },
    ...filters.colors.map((id) => {
      const c = filamentColors.find((f) => f.id === id);
      return c && { key: `color-${id}`, label: c.name, clear: () => toggleColor(id) };
    }),
    (filters.min !== null || filters.max !== null) && {
      key: 'precio',
      label: filters.min !== null && filters.max !== null
        ? `${formatPrice(filters.min)} a ${formatPrice(filters.max)}`
        : filters.min !== null ? `Desde ${formatPrice(filters.min)}` : `Hasta ${formatPrice(filters.max)}`,
      clear: () => setParam({ min: null, max: null }),
    },
    filters.stock && { key: 'stock', label: 'Lista para entregar', clear: () => setParam({ stock: null }) },
  ].filter(Boolean);

  const clearAll = () => {
    setQuery('');
    const next = new URLSearchParams();
    if (filters.sort !== 'destacados') next.set('orden', filters.sort);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const prev = document.title;
    document.title = `${activeCategory ? activeCategory.name : 'Productos'} | Geno Prints`;
    return () => {
      document.title = prev;
    };
  }, [activeCategory]);

  // Bloquea el scroll de fondo con el panel de filtros abierto.
  useEffect(() => {
    if (!sheetOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setSheetOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheetOpen]);

  // Slug inexistente (y ya cargadas las categorías): volver a todos los productos.
  useEffect(() => {
    if (!loading && slug && !activeCategory) navigate(catLink(null), { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, slug, activeCategory]);

  const filterProps = {
    categories: categoriesWithCount,
    activeSlug: activeCategory?.slug || null,
    colorOptions,
    filters,
    setParam,
    toggleColor,
    catLink,
  };
  const activeCount = chips.length;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 sm:pt-10">
      <nav aria-label="Ruta" className="mb-4 flex items-center gap-2 text-sm text-geno-muted">
        <Link to="/" className="hover:text-geno-700">Inicio</Link>
        <span aria-hidden="true">/</span>
        {activeCategory ? (
          <>
            <Link to={catLink(null)} className="hover:text-geno-700">Productos</Link>
            <span aria-hidden="true">/</span>
            <span className="text-geno-900" aria-current="page">{activeCategory.name}</span>
          </>
        ) : (
          <span className="text-geno-900" aria-current="page">Productos</span>
        )}
      </nav>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-[34px] font-bold leading-[1.05] tracking-[-0.02em] text-geno-900 sm:text-[52px]">
          {activeCategory ? activeCategory.name : 'Todos los productos'}
        </h1>
        <p className="mt-3 text-[17px] font-light leading-relaxed text-geno-muted">
          {activeCategory?.description ||
            'Piezas impresas en 3D en nuestro taller de Río Cuarto. Elegí el color y miralas en 3D antes de pedirlas.'}
        </p>
      </header>

      <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-12">
        <aside className="hidden lg:block" aria-label="Filtros">
          <div className="sticky top-24">
            <Filters {...filterProps} />
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center gap-3 border-b border-geno-100 pb-4">
            <div className="relative min-w-[200px] flex-1">
              <label htmlFor="buscar" className="sr-only">Buscar productos</label>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-geno-muted" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" /><path strokeLinecap="round" d="m16 16 4 4" />
              </svg>
              <input id="buscar" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nombre"
                className="h-11 w-full rounded-xl pl-10 pr-3 text-[15px] text-geno-900 ring-1 ring-geno-100 outline-none placeholder:text-geno-muted/60 focus:ring-2 focus:ring-geno-700" />
            </div>
            <button type="button" onClick={() => setSheetOpen(true)}
              className="flex h-11 items-center gap-2 rounded-xl px-4 text-[15px] font-semibold text-geno-900 ring-1 ring-geno-100 lg:hidden">
              Filtrar
              {activeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-geno-700 px-1.5 text-xs text-white">{activeCount}</span>
              )}
            </button>
            <label className="flex h-11 items-center gap-2 text-[15px] text-geno-muted">
              <span className="hidden sm:inline">Ordenar por</span>
              <select value={filters.sort} onChange={(e) => setParam({ orden: e.target.value === 'destacados' ? null : e.target.value })}
                className="h-11 rounded-xl bg-white px-3 font-semibold text-geno-900 ring-1 ring-geno-100 outline-none focus:ring-2 focus:ring-geno-700">
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
          </div>

          <div className="flex min-h-[52px] flex-wrap items-center gap-2 py-3">
            <p className="mr-2 text-sm text-geno-muted" aria-live="polite">
              {loading ? 'Cargando productos…' : `${results.length} ${results.length === 1 ? 'producto' : 'productos'}`}
            </p>
            {chips.map((chip) => (
              <button key={chip.key} type="button" onClick={chip.clear} aria-label={`Quitar filtro ${chip.label}`}
                className="flex items-center gap-1.5 rounded-full bg-geno-50 py-1 pl-3 pr-2 text-sm text-geno-900 hover:bg-geno-100">
                {chip.label}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true">
                  <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            ))}
            {chips.length > 1 && (
              <button type="button" onClick={clearAll} className="text-sm font-semibold text-geno-700 hover:text-geno-900">
                Limpiar filtros
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/5] rounded-[18px]" />
                  <Skeleton className="h-4 w-3/4 rounded" />
                  <Skeleton className="h-4 w-1/3 rounded" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="max-w-md space-y-4 py-16">
              <p className="text-lg font-semibold text-geno-900">{error}</p>
              <button type="button" onClick={load} className="h-11 rounded-xl bg-geno-700 px-5 font-semibold text-white hover:bg-geno-800">
                Volver a intentar
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="max-w-md space-y-3 py-16">
              <p className="text-lg font-semibold text-geno-900">
                {products.length === 0 ? 'Todavía no hay productos publicados.' : 'Ningún producto coincide con estos filtros.'}
              </p>
              {products.length > 0 && (
                <>
                  <p className="text-geno-muted">Probá con otro color o un rango de precio más amplio.</p>
                  <button type="button" onClick={clearAll} className="h-11 rounded-xl px-5 font-semibold text-geno-900 ring-1 ring-geno-900/80 hover:bg-geno-50">
                    Limpiar filtros
                  </button>
                </>
              )}
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
              {results.map((item) => (
                <li key={item.id}>
                  <ProductTile item={item} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Panel de filtros en mobile */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-geno-900/30 lg:hidden" onClick={() => setSheetOpen(false)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div role="dialog" aria-modal="true" aria-label="Filtros"
              className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[85svh] flex-col rounded-t-[22px] bg-white lg:hidden"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}>
              <div className="flex items-center justify-between border-b border-geno-100 px-5 py-4">
                <h2 className="text-lg font-bold text-geno-900">Filtrar</h2>
                <button type="button" onClick={() => setSheetOpen(false)} aria-label="Cerrar filtros"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-geno-900 hover:bg-geno-50">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden="true">
                    <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6">
                <Filters {...filterProps} />
              </div>
              <div className="flex gap-3 border-t border-geno-100 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                <button type="button" onClick={clearAll} className="h-12 flex-1 rounded-xl font-semibold text-geno-900 ring-1 ring-geno-100">
                  Limpiar
                </button>
                <button type="button" onClick={() => setSheetOpen(false)} className="h-12 flex-[2] rounded-xl bg-geno-700 font-semibold text-white">
                  Ver {results.length} {results.length === 1 ? 'producto' : 'productos'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Productos;
