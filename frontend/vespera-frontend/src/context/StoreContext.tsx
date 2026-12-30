import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  addCartItem,
  addWishlistItem,
  clearCart,
  fetchBrands,
  fetchCart,
  fetchCategories,
  fetchWishlist,
  getApiErrorMessage,
  moveWishlistItemToCart,
  removeCartItem,
  removeWishlistItem,
  updateCartItemQuantity,
} from '../services/api';
import { mockBrands, mockCategories } from '../services/mockData';
import type { Brand, CartItem, Category, Product, WishlistItem } from '../types';
import { StoreContext } from './storeContextDef';

const COMPARE_STORAGE_KEY = 'vespera_compare_v1';
const RECENT_STORAGE_KEY = 'vespera_recent_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [brands, setBrands] = useState<Brand[]>(mockBrands);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartLoading, setIsCartLoading] = useState(false);

  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  const [compareItems, setCompareItems] = useState<Product[]>(() =>
    readStorage<Product[]>(COMPARE_STORAGE_KEY, [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() =>
    readStorage<Product[]>(RECENT_STORAGE_KEY, [])
  );

  const redirectToLogin = useCallback(
    (reason: string) => {
      showToast(reason, 'info');
      navigate('/login', {
        state: { from: `${location.pathname}${location.search}`, message: reason },
      });
    },
    [navigate, location.pathname, location.search, showToast]
  );

  const refreshCatalogMeta = useCallback(async () => {
    try {
      const [catRes, brandRes] = await Promise.all([fetchCategories(), fetchBrands()]);
      setCategories(catRes.data);
      setBrands(brandRes.data);
    } catch {
      // Keep current metadata if backend throws unexpected error
    }
  }, []);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      return;
    }
    setIsCartLoading(true);
    try {
      const cart = await fetchCart(user.userId);
      setCartItems(cart.items);
    } catch {
      setCartItems([]);
    } finally {
      setIsCartLoading(false);
    }
  }, [user]);

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setWishlistItems([]);
      return;
    }
    setIsWishlistLoading(true);
    try {
      const items = await fetchWishlist(user.userId);
      setWishlistItems(items);
    } catch {
      setWishlistItems([]);
    } finally {
      setIsWishlistLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(), fetchBrands()])
      .then(([catRes, brandRes]) => {
        if (!active) return;
        setCategories(catRes.data);
        setBrands(brandRes.data);
      })
      .catch(() => {
        // Keep current metadata if backend throws unexpected error
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const userId = user.userId;

    Promise.all([fetchCart(userId), fetchWishlist(userId)])
      .then(([cartRes, wishlistRes]) => {
        if (!active) return;
        setCartItems(cartRes.items);
        setWishlistItems(wishlistRes);
      })
      .catch(() => {
        if (!active) return;
        setCartItems([]);
        setWishlistItems([]);
      })
      .finally(() => {
        if (active) {
          setIsCartLoading(false);
          setIsWishlistLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareItems));
    } catch {
      // ignore storage errors
    }
  }, [compareItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewed));
    } catch {
      // ignore storage errors
    }
  }, [recentlyViewed]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1): Promise<boolean> => {
      if (!user) {
        redirectToLogin('Please sign in to add items to your shopping bag.');
        return false;
      }
      if (product.productStatus === 'OUT_OF_STOCK' || product.quantity <= 0) {
        showToast('This object is currently out of stock.', 'error');
        return false;
      }
      try {
        await addCartItem(user.userId, product.productId, quantity);
        await refreshCart();
        showToast(`Added "${product.productName}" to bag.`, 'success');
        return true;
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not add item to bag.'), 'error');
        return false;
      }
    },
    [user, redirectToLogin, refreshCart, showToast]
  );

  const updateCartQuantity = useCallback(
    async (cartItemId: number, quantity: number) => {
      if (!user) return;
      if (quantity <= 0) {
        try {
          await removeCartItem(cartItemId);
          await refreshCart();
          showToast('Item removed from bag.', 'info');
        } catch (error) {
          showToast(getApiErrorMessage(error, 'Could not remove item.'), 'error');
        }
        return;
      }
      try {
        await updateCartItemQuantity(cartItemId, quantity);
        await refreshCart();
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not update quantity.'), 'error');
      }
    },
    [user, refreshCart, showToast]
  );

  const removeFromCart = useCallback(
    async (cartItemId: number) => {
      if (!user) return;
      try {
        await removeCartItem(cartItemId);
        await refreshCart();
        showToast('Item removed from bag.', 'info');
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not remove item from bag.'), 'error');
      }
    },
    [user, refreshCart, showToast]
  );

  const clearUserCart = useCallback(async () => {
    if (!user) return;
    try {
      await clearCart(user.userId);
      setCartItems([]);
      showToast('Shopping bag cleared.', 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not clear bag.'), 'error');
    }
  }, [user, showToast]);

  const isWishlisted = useCallback(
    (productId: number) =>
      Boolean(user) && wishlistItems.some((item) => item.productId === productId),
    [user, wishlistItems]
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (!user) {
        redirectToLogin('Please sign in to save objects to your wishlist.');
        return;
      }
      const existing = wishlistItems.find((item) => item.productId === product.productId);
      try {
        if (existing) {
          await removeWishlistItem(existing.wishlistItemId);
          await refreshWishlist();
          showToast(`Removed "${product.productName}" from wishlist.`, 'info');
        } else {
          await addWishlistItem(user.userId, product.productId);
          await refreshWishlist();
          showToast(`Saved "${product.productName}" to wishlist.`, 'success');
        }
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not update wishlist.'), 'error');
      }
    },
    [user, wishlistItems, redirectToLogin, refreshWishlist, showToast]
  );

  const removeWishlistEntry = useCallback(
    async (wishlistItemId: number) => {
      if (!user) return;
      try {
        await removeWishlistItem(wishlistItemId);
        await refreshWishlist();
        showToast('Removed from wishlist.', 'info');
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not remove from wishlist.'), 'error');
      }
    },
    [user, refreshWishlist, showToast]
  );

  const moveWishlistItemToCartHandler = useCallback(
    async (productId: number) => {
      if (!user) {
        redirectToLogin('Please sign in to manage your wishlist.');
        return;
      }
      try {
        await moveWishlistItemToCart(user.userId, productId);
        await Promise.all([refreshWishlist(), refreshCart()]);
        showToast('Moved object to your shopping bag.', 'success');
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not move item to bag.'), 'error');
      }
    },
    [user, redirectToLogin, refreshWishlist, refreshCart, showToast]
  );

  const isInCompare = useCallback(
    (productId: number) => compareItems.some((item) => item.productId === productId),
    [compareItems]
  );

  const toggleCompare = useCallback(
    (product: Product) => {
      setCompareItems((prev) => {
        const exists = prev.some((item) => item.productId === product.productId);
        if (exists) {
          showToast(`Removed "${product.productName}" from comparison.`, 'info');
          return prev.filter((item) => item.productId !== product.productId);
        }
        if (prev.length >= 3) {
          showToast('You can compare up to 3 objects side by side.', 'info');
          return prev;
        }
        showToast(`Added "${product.productName}" to compare.`, 'success');
        return [...prev, product];
      });
    },
    [showToast]
  );

  const removeFromCompare = useCallback((productId: number) => {
    setCompareItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareItems([]);
  }, []);

  const recordRecentlyViewed = useCallback((product: Product) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((item) => item.productId !== product.productId);
      return [product, ...filtered].slice(0, 8);
    });
  }, []);

  const activeCartItems = useMemo(() => (user ? cartItems : []), [user, cartItems]);
  const activeWishlistItems = useMemo(
    () => (user ? wishlistItems : []),
    [user, wishlistItems]
  );

  const cartCount = useMemo(
    () => activeCartItems.reduce((sum, item) => sum + item.quantity, 0),
    [activeCartItems]
  );

  const cartSubtotal = useMemo(
    () => activeCartItems.reduce((sum, item) => sum + item.subtotal, 0),
    [activeCartItems]
  );

  const wishlistCount = activeWishlistItems.length;

  return (
    <StoreContext.Provider
      value={{
        categories,
        brands,
        cartItems: activeCartItems,
        cartCount,
        cartSubtotal,
        isCartLoading,
        wishlistItems: activeWishlistItems,
        wishlistCount,
        isWishlistLoading,
        compareItems,
        recentlyViewed,
        refreshCatalogMeta,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearUserCart,
        toggleWishlist,
        removeWishlistEntry,
        moveWishlistItemToCart: moveWishlistItemToCartHandler,
        isWishlisted,
        toggleCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
        recordRecentlyViewed,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
