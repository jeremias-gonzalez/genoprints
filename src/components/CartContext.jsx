import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

const STORAGE_KEY = 'genoprints_cart_v1';

const CartContext = createContext(null);

function makeCartKey(productId, variantId, color) {
  const base = variantId ? `${productId}::${variantId}` : `${productId}::default`;
  return color ? `${base}::${color}` : base;
}

/** Texto de la línea del carrito: variante y color elegido (si hay). */
function buildItemLabel(variant, color) {
  return [variant?.attributes, color ? `Color ${color}` : ''].filter(Boolean).join(' · ');
}

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  // Paso del carrito: 'cart' (lista) | 'form' (datos del cliente) | 'done' (pedido enviado)
  const [checkoutStep, setCheckoutStep] = useState('cart');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  /**
   * options.color: nombre del color de filamento elegido en el visor 3D (opcional).
   */
  const addToCart = (product, quantity = 1, variant = null, options = {}) => {
    const silent = Boolean(options.silent);
    const safeQty = Math.max(1, Number(quantity) || 1);
    const variantId = variant?.id || null;
    const color = options.color || null;
    const variantLabel = buildItemLabel(variant, color);
    const unitPrice =
      variant?.promotionalPrice || variant?.originalPrice || Number(product.price || 0);
    const cartKey = makeCartKey(product.id, variantId, color);

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + safeQty }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: product.name,
          price: unitPrice,
          image: product.mainImage,
          variantId,
          color,
          variantLabel,
          quantity: safeQty,
        },
      ];
    });

    if (silent) return;
    toast.success(`"${product.name}" sumado al carrito`, {
      description: variantLabel || undefined,
      action: {
        label: 'Ver carrito',
        onClick: () => setIsCartOpen(true),
      },
    });
  };

  const updateQuantity = (cartKey, nextQuantity) => {
    if (nextQuantity <= 0) {
      removeFromCart(cartKey);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: nextQuantity } : item
      )
    );
  };

  const removeFromCart = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const total = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const itemCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        total,
        itemCount,
        isCartOpen,
        setIsCartOpen,
        openCart: () => setIsCartOpen(true),
        checkoutStep,
        setCheckoutStep,
        // "Comprar ahora": abre el carrito directo en el formulario de datos.
        startCheckout: () => {
          setCheckoutStep('form');
          setIsCartOpen(true);
        },
        closeCart: () => setIsCartOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }
  return ctx;
};
