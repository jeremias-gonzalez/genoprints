import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
} from '@heroui/react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from './CartContext';
import { formatPrice } from '../services/productsRepository';
import CheckoutForm, { CHECKOUT_FORM_ID } from './cart/CheckoutForm';

const NavbarApp = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const {
    cart,
    itemCount,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    checkoutStep,
    setCheckoutStep,
  } = useCart();
  const location = useLocation();

  const menuItems = [
    { label: 'Inicio', path: '/' },
    { label: 'Cómo funciona', path: '/#como-funciona' },
    { label: 'Lanzamiento', path: '/#lanzamiento' },
    { label: 'Productos', path: '/productos' },
    { label: 'Videos', path: '/#videos' },
  ];

  const handleNavClick = (path) => {
    setIsMenuOpen(false);
    if (path.startsWith('/#')) {
      const id = path.slice(2);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleOrderPlaced = (order) => {
    setPlacedOrder(order);
    setCheckoutStep('done');
    clearCart();
  };

  // Al cerrar el carrito después de un pedido, vuelve a la lista para la próxima compra.
  const handleCartOpenChange = (open) => {
    setIsCartOpen(open);
    if (!open && checkoutStep === 'done') {
      setCheckoutStep('cart');
      setPlacedOrder(null);
    }
  };

  const isHome = location.pathname === '/';

  // Sombra y logo más compacto apenas el usuario baja.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Sección visible del Home, para marcar el link activo mientras se baja.
  const [activeSection, setActiveSection] = useState('/');
  useEffect(() => {
    if (!isHome) return undefined;
    const ids = menuItems.filter((m) => m.path.startsWith('/#')).map((m) => m.path.slice(2));
    const onScroll = () => {
      const line = window.innerHeight * 0.4;
      let current = '/';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = `/#${id}`;
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
    // menuItems es constante
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHome]);

  // Con el menú mobile abierto, la página de atrás no se mueve.
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const isActive = (path) =>
    path === '/productos'
      ? location.pathname.startsWith('/productos')
      : isHome && activeSection === path;

  const whatsappUrl = `https://wa.me/${(import.meta.env.VITE_WHATSAPP_NUMBER || '5493580000000').replace(/\D/g, '')}?text=${encodeURIComponent('¡Hola GENO PRINTS! Quiero hacer una consulta.')}`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-20 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          isMenuOpen
            ? 'bg-transparent'
            : scrolled
              ? 'border-b border-geno-100/80 bg-white/95 backdrop-blur-2xl'
              : 'border-b border-geno-100/80 bg-white'
        }`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          {/* Logo con presencia */}
          <Link to="/" onClick={() => handleNavClick('/')} aria-label="Geno Prints, ir al inicio" className="shrink-0">
            <img
              src="/logo_wordmark.png"
              alt="Geno Prints"
              className={`w-auto object-contain transition-all duration-300 ${
                isMenuOpen ? 'brightness-0 invert' : ''
              } ${scrolled ? 'h-10 md:h-12' : 'h-11 md:h-14'}`}
            />
          </Link>

          {/* Links desktop: la píldora se desliza con resorte de link en link,
              y el punto verde sigue a la sección en la que está el usuario.
              Es una animación que responde al mouse, por eso se mantiene siempre. */}
          <MotionConfig reducedMotion="never">
            <nav aria-label="Secciones" className="hidden md:block">
              <ul
                className="flex items-center gap-1 rounded-full bg-geno-50/90 p-1.5 ring-1 ring-geno-100"
                onMouseLeave={() => setHovered(null)}
              >
                {menuItems.map((item) => {
                  const active = isActive(item.path);
                  const highlighted = hovered ? hovered === item.path : active;
                  return (
                    <li key={item.path} className="relative">
                      {highlighted && (
                        <motion.span
                          layoutId="nav-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 24, mass: 0.8 }}
                          className="absolute inset-0 rounded-full bg-[linear-gradient(180deg,#ffffff_0%,#f0fdf8_100%)] shadow-[0_8px_22px_-8px_rgba(4,120,87,0.55)] ring-1 ring-geno-100"
                        />
                      )}
                      <Link
                        to={item.path}
                        onClick={() => handleNavClick(item.path)}
                        onMouseEnter={() => setHovered(item.path)}
                        onFocus={() => setHovered(item.path)}
                        aria-current={active ? 'true' : undefined}
                        className={`relative z-10 block rounded-full px-4 py-2.5 text-[15px] font-medium tracking-tight transition-colors duration-200 lg:px-5 ${
                          active || highlighted ? 'text-geno-700' : 'text-geno-900/75'
                        }`}
                      >
                        <motion.span
                          className="block"
                          animate={{ y: highlighted ? -1.5 : 0, scale: highlighted ? 1.04 : 1 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                        >
                          {item.label}
                        </motion.span>
                        {active && (
                          <motion.span
                            layoutId="nav-dot"
                            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                            className="absolute inset-x-0 bottom-1 mx-auto h-1 w-1 rounded-full bg-geno-500"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </MotionConfig>

          <div className="flex items-center gap-2">
            {/* Carrito minimalista */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={itemCount > 0 ? `Abrir carrito, ${itemCount} productos` : 'Abrir carrito'}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                isMenuOpen ? 'text-white hover:bg-white/15' : 'text-geno-900 hover:bg-geno-50'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-[22px] w-[22px]" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8Z" />
                <path strokeLinecap="round" d="M9 8V7a3 3 0 0 1 6 0v1" />
              </svg>
              <AnimatePresence>
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-geno-500 px-1 text-[11px] font-semibold text-white ring-2 ring-white"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Botón de menú mobile: dos líneas que se cruzan en una X */}
            <button
              type="button"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors md:hidden ${
                isMenuOpen ? 'bg-white' : 'bg-geno-500'
              }`}
            >
              <motion.span
                animate={isMenuOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }}
                transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                className={`absolute h-[2px] w-5 rounded-full ${isMenuOpen ? 'bg-geno-700' : 'bg-white'}`}
              />
              <motion.span
                animate={isMenuOpen ? { rotate: -45, y: 0, width: 20 } : { rotate: 0, y: 4, width: 14 }}
                transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                className={`absolute h-[2px] rounded-full ${isMenuOpen ? 'bg-geno-700' : 'bg-white'}`}
                style={{ marginLeft: isMenuOpen ? 0 : 6 }}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Menú mobile a pantalla completa */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 42px) 40px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 42px) 40px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 42px) 40px)' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[45] flex flex-col bg-[radial-gradient(120%_80%_at_100%_0%,#34d399_0%,#10b981_35%,#047857_75%,#064e3b_100%)] px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-28 text-white md:hidden"
          >
            <nav aria-label="Menú" className="flex-1">
              <ul className="space-y-1">
                {menuItems.map((item, idx) => (
                  <motion.li
                    key={item.path}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + idx * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      to={item.path}
                      onClick={() => handleNavClick(item.path)}
                      className="group flex items-center justify-between border-b border-white/15 py-4"
                    >
                      <span
                        className={`text-[2.4rem] leading-none tracking-[-0.03em] ${
                          isActive(item.path) ? 'font-bold' : 'font-light'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-colors group-active:bg-white group-active:text-geno-700">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M9 7h8v8" />
                        </svg>
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.5 }}
              className="space-y-3"
            >
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-14 items-center justify-center rounded-full bg-white text-base font-semibold text-geno-800"
              >
                Escribinos por WhatsApp
              </a>
              <p className="text-center text-sm font-normal text-white/75">
                ¿Tenés una consulta? Respondemos por WhatsApp.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <Drawer
        isOpen={isCartOpen}
        onOpenChange={handleCartOpenChange}
        placement="right"
        size="md"
        className="font-sans bg-white"
      >
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="flex items-center justify-between border-b border-emerald-100 px-6 py-5">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-emerald-950">
                    {checkoutStep === 'form' ? 'Tus datos' : checkoutStep === 'done' ? 'Pedido recibido' : 'Tu carrito'}
                  </h2>
                  <p className="text-xs font-medium text-emerald-700/80">
                    {checkoutStep === 'form'
                      ? 'Para confirmar el pedido y coordinar la entrega'
                      : checkoutStep === 'done'
                        ? 'Ya está en nuestro taller'
                        : itemCount === 0
                          ? 'Todavía no agregaste productos'
                          : `${itemCount} ${itemCount === 1 ? 'producto' : 'productos'} seleccionados`}
                  </p>
                </div>
                {cart.length > 0 && checkoutStep === 'cart' && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-zinc-400 hover:text-red-500 transition-colors"
                  >
                    Vaciar
                  </button>
                )}
              </DrawerHeader>

              <DrawerBody className="px-6 py-5 space-y-4">
                {checkoutStep === 'done' && placedOrder ? (
                  <div className="flex flex-col items-center justify-center py-14 text-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-white">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-10 w-10" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-2xl font-bold tracking-tight text-emerald-950">
                        ¡Gracias, {placedOrder.name}!
                      </p>
                      <p className="mt-1 text-base text-emerald-800">
                        Tu pedido es el <span className="font-bold">#{placedOrder.code}</span>
                      </p>
                      <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-zinc-500">
                        Te vamos a contactar al teléfono que dejaste para confirmar el pedido y
                        coordinar el pago y la entrega. Guardá el número por cualquier consulta.
                      </p>
                    </div>
                    <Button onPress={onClose} className="bg-emerald-600 text-white font-semibold rounded-full px-6">
                      Seguir mirando
                    </Button>
                  </div>
                ) : checkoutStep === 'form' && cart.length > 0 ? (
                  <CheckoutForm
                    cart={cart}
                    total={total}
                    onSubmitting={setSubmitting}
                    onSuccess={handleOrderPlaced}
                  />
                ) : cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full py-16 text-center gap-4">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.6}
                        stroke="currentColor"
                        className="w-9 h-9"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-emerald-950 text-base">
                        Tu carrito está vacío
                      </p>
                      <p className="text-sm text-zinc-500 mt-1 max-w-xs">
                        Explorá el catálogo, elegí tus piezas favoritas y hacé tu pedido desde acá.
                      </p>
                    </div>
                    <Button
                      onPress={onClose}
                      className="bg-emerald-600 text-white font-semibold rounded-full px-6"
                    >
                      Explorar productos
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {cart.map((item) => (
                        <div
                          key={item.cartKey}
                          className="flex gap-3 items-center bg-gradient-to-r from-emerald-50/50 to-white p-3 rounded-2xl border border-emerald-100/80"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover bg-white border border-emerald-100 flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-emerald-950 text-sm truncate">
                              {item.name}
                            </p>
                            {item.variantLabel && (
                              <p className="text-[11px] font-medium text-emerald-700 truncate">
                                {item.variantLabel}
                              </p>
                            )}
                            <p className="text-sm font-extrabold text-emerald-700 mt-0.5">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-1.5">
                            <div className="flex items-center bg-white border border-emerald-200 rounded-full overflow-hidden">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center text-emerald-900 hover:bg-emerald-50 font-bold text-sm"
                                aria-label="Disminuir cantidad"
                              >
                                −
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-emerald-950">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                                className="w-7 h-7 flex items-center justify-center text-emerald-900 hover:bg-emerald-50 font-bold text-sm"
                                aria-label="Aumentar cantidad"
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.cartKey)}
                              className="text-[11px] font-medium text-zinc-400 hover:text-red-500 transition-colors"
                            >
                              Quitar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                  </>
                )}
              </DrawerBody>

              {cart.length > 0 && checkoutStep !== 'done' && (
                <DrawerFooter className="flex flex-col gap-3 border-t border-emerald-100 bg-gradient-to-b from-white to-emerald-50/70 px-6 py-5">
                  <div className="flex justify-between items-baseline w-full">
                    <span className="text-sm font-semibold text-emerald-800">Total</span>
                    <span className="text-2xl font-black text-emerald-950">{formatPrice(total)}</span>
                  </div>
                  {checkoutStep === 'form' ? (
                    <>
                      <Button
                        type="submit"
                        form={CHECKOUT_FORM_ID}
                        isLoading={submitting}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base h-14 rounded-2xl transition-colors"
                      >
                        {submitting ? 'Enviando pedido…' : 'Confirmar pedido'}
                      </Button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => setCheckoutStep('cart')}
                        className="text-sm font-medium text-emerald-800 hover:text-emerald-600 disabled:opacity-50"
                      >
                        Volver al carrito
                      </button>
                    </>
                  ) : (
                    <Button
                      onPress={() => setCheckoutStep('form')}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base h-14 rounded-2xl transition-colors"
                    >
                      Finalizar pedido
                    </Button>
                  )}
                </DrawerFooter>
              )}
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default NavbarApp;
