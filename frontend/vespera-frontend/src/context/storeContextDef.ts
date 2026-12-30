import { createContext } from 'react';
import type { Brand, CartItem, Category, Product, WishlistItem } from '../types';

export interface StoreContextValue {
  categories: Category[];
  brands: Brand[];
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartLoading: boolean;
  wishlistItems: WishlistItem[];
  wishlistCount: number;
  isWishlistLoading: boolean;
  compareItems: Product[];
  recentlyViewed: Product[];
  refreshCatalogMeta: () => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (product: Product, quantity?: number) => Promise<boolean>;
  updateCartQuantity: (cartItemId: number, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: number) => Promise<void>;
  clearUserCart: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<void>;
  removeWishlistEntry: (wishlistItemId: number) => Promise<void>;
  moveWishlistItemToCart: (productId: number) => Promise<void>;
  isWishlisted: (productId: number) => boolean;
  toggleCompare: (product: Product) => void;
  removeFromCompare: (productId: number) => void;
  clearCompare: () => void;
  isInCompare: (productId: number) => boolean;
  recordRecentlyViewed: (product: Product) => void;
}

export const StoreContext = createContext<StoreContextValue | undefined>(undefined);
