import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../hooks/useStore';
import { MainLayout } from '../layouts/MainLayout';
import { formatINR, getStockLabel } from '../utils/formatters';

export function WishlistPage() {
  const {
    wishlistItems,
    isWishlistLoading,
    moveWishlistItemToCart,
    removeWishlistEntry,
  } = useStore();

  return (
    <MainLayout>
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
        <div className="pb-6 border-b border-[#232220]/12 mb-8">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">Saved Archive</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
            Your Wishlist
          </h1>
        </div>

        {isWishlistLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 bg-[#DFD7C8]/60 animate-pulse" />
            ))}
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="py-20 px-6 rounded-xl text-center bg-[#DFD7C8]/40 border border-[#232220]/10 space-y-4">
            <Heart className="w-8 h-8 text-[#4F5D42] mx-auto stroke-[1.4]" />
            <h2 className="font-serif text-3xl text-[#232220]">Your wishlist is empty</h2>
            <p className="text-sm text-[#5F5B55] max-w-md mx-auto">
              Save stoneware vessels, Belgian flax throws, or travertine pieces while browsing to
              revisit them anytime.
            </p>
            <Link
              to="/products"
              className="inline-block px-7 py-3 rounded-lg bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              Discover Objects
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistItems.map((item) => {
              const outOfStock = item.productStatus === 'OUT_OF_STOCK' || item.quantity <= 0;
              return (
                <article
                  key={item.wishlistItemId}
                  className="bg-[#F7F4EE] border border-[#232220]/12 rounded-xl overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-[0_14px_30px_-16px_rgba(35,34,32,0.28)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                >
                  <Link
                    to={`/products/${item.productId}`}
                    className="relative aspect-[4/5] bg-[#DFD7C8] overflow-hidden block"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.productName}
                      categoryName={item.categoryName}
                      className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                    />
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-[#F7F4EE]/92 text-[10px] tracking-[0.12em] uppercase text-[#232220]">
                      {getStockLabel(item.productStatus, item.quantity)}
                    </span>
                  </Link>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1">
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-serif text-xl text-[#232220] hover:text-[#4F5D42] transition-colors block"
                      >
                        {item.productName}
                      </Link>
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-[#232220]">
                          {formatINR(item.finalPrice)}
                        </span>
                        {item.discountPercentage > 0 && item.basePrice > item.finalPrice && (
                          <span className="text-xs text-[#5F5B55] line-through">
                            {formatINR(item.basePrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => void moveWishlistItemToCart(item.productId)}
                        className={`flex-1 py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 text-[11px] tracking-[0.14em] uppercase transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          outOfStock
                            ? 'bg-[#DFD7C8] text-[#5F5B55] cursor-not-allowed'
                            : 'bg-[#232220] text-[#F7F4EE] hover:bg-[#4F5D42] active:scale-[0.98] cursor-pointer'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{outOfStock ? 'Unavailable' : 'Move to Bag'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void removeWishlistEntry(item.wishlistItemId)}
                        aria-label={`Remove ${item.productName} from wishlist`}
                        className="p-2.5 rounded-lg border border-[#232220]/20 text-[#5F5B55] hover:text-red-700 hover:border-red-700 active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
