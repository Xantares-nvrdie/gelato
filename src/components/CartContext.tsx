"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  FLAVOURS,
  TASTING_BOX_PRICE,
  addOrIncrementCartItem,
  computeCartSummary,
  summarizeBoxFlavours,
  updateCartQuantity,
  type CartItem,
  type Flavour,
} from "@/lib/gelato";

interface CartContextValue {
  items: readonly CartItem[];
  totalCount: number;
  subtotal: number;
  cartOpen: boolean;
  menuOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openMenu: () => void;
  closeMenu: () => void;
  addPint: (flavour: Flavour, openDrawer?: boolean) => void;
  addTastingBox: (flavourIds: readonly string[]) => void;
  changeQuantity: (key: string, delta: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const openCart = useCallback(() => {
    setMenuOpen(false);
    setCartOpen(true);
  }, []);

  const closeCart = useCallback(() => setCartOpen(false), []);

  const openMenu = useCallback(() => {
    setCartOpen(false);
    setMenuOpen(true);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const addPint = useCallback((flavour: Flavour, openDrawer = true) => {
    setItems((prev) =>
      addOrIncrementCartItem(prev, {
        key: `pint:${flavour.id}`,
        kind: "pint",
        title: flavour.plainName,
        subtitle: "500 ml Hand-Packed Pint",
        unitPrice: flavour.pintPrice,
        bowlUrl: flavour.bowlUrl,
        accentBg: flavour.bg,
      })
    );
    if (openDrawer) {
      setMenuOpen(false);
      setCartOpen(true);
    }
  }, []);

  const addTastingBox = useCallback((flavourIds: readonly string[]) => {
    if (flavourIds.length === 0) return;
    const sortedKey = [...flavourIds].sort().join(",");
    const leadFlavour =
      FLAVOURS.find((f) => f.id === flavourIds[0]) ?? FLAVOURS[0];
    setItems((prev) =>
      addOrIncrementCartItem(prev, {
        key: `box:${sortedKey}`,
        kind: "box",
        title: "4-Pint Marble Tasting Box",
        subtitle: summarizeBoxFlavours(flavourIds),
        unitPrice: TASTING_BOX_PRICE,
        bowlUrl: leadFlavour.bowlUrl,
        accentBg: "#EBD98A",
      })
    );
    setMenuOpen(false);
    setCartOpen(true);
  }, []);

  const changeQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) => updateCartQuantity(prev, key, delta));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const { totalCount, subtotal } = useMemo(
    () => computeCartSummary(items),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      subtotal,
      cartOpen,
      menuOpen,
      openCart,
      closeCart,
      openMenu,
      closeMenu,
      addPint,
      addTastingBox,
      changeQuantity,
      clearCart,
    }),
    [
      items,
      totalCount,
      subtotal,
      cartOpen,
      menuOpen,
      openCart,
      closeCart,
      openMenu,
      closeMenu,
      addPint,
      addTastingBox,
      changeQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
