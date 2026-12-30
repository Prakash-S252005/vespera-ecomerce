import { GitCompareArrows, Heart, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import type { Product } from '../types';
import { formatINR, getStockLabel } from '../utils/formatters';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isInCompare } = useStore();
  const wishlisted = isWishlisted(product.productId);
  const compared = isInCompare(product.productId);
  const isOutOfStock = product.productStatus === 'OUT_OF_STOCK' || product.quantity <= 0;
  const hasDiscount = product.discountPercentage > 0 && product.basePrice > product.finalPrice;
  const stockLabel = getStockLabel(product.productStatus, product.quantity);

  return (
    <article className="group flex flex-col h-full bg-[#FFFFFF] border border-[#DFD7C8] rounded-xl overflow-hidden hover:border-[#4F5D42]/45 hover:-translate-y-1 hover:shadow-[0_14px_30px_-16px_rgba(35,34,32,0.28)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform">
      {/* Image Frame */}
      <div className="relative aspect-[4/5] w-full shrink-0 bg-[#DFD7C8] overflow-hidden">
        <Link
          to={`/products/${product.productId}`}
          className="block w-full h-full"
          aria-label={`View ${product.productName}`}
        >
          <SafeImage
            src={product.imageUrl}
            alt={product.productName}
            categoryName={product.categoryName}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] will-change-transform"
          />
        </Link>

        {/* Top-Left Badges */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {hasDiscount && (
            <span className="px-2 py-0.5 bg-[#4F5D42] text-[#FFFFFF] rounded-md text-[10px] tracking-[0.14em] uppercase font-medium">
              {product.discountPercentage}% OFF
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] tracking-[0.12em] uppercase ${
              isOutOfStock
                ? 'bg-[#232220] text-[#F7F4EE]'
                : 'bg-[#FFFFFF]/92 text-[#232220]'
            }`}
          >
            {stockLabel}
          </span>
        </div>

        {/* Top-Right Quick Actions: Wishlist & Compare */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => void toggleWishlist(product)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            title={wishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
            className={`p-2 rounded-lg bg-[#F7F4EE]/92 border border-[#232220]/10 active:scale-95 transition-[background-color,color,transform] duration-300 ease-[var(--ease-butter)] cursor-pointer ${
              wishlisted ? 'text-[#4F5D42]' : 'text-[#232220] hover:text-[#4F5D42]'
            }`}
          >
            <Heart className={`w-4 h-4 stroke-[1.5] ${wishlisted ? 'fill-[#4F5D42]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(product)}
            aria-label={compared ? 'Remove from comparison' : 'Compare object'}
            title={compared ? 'In Compare List' : 'Add to Compare'}
            className={`p-2 rounded-lg border active:scale-95 transition-[background-color,color,border-color,transform] duration-300 ease-[var(--ease-butter)] cursor-pointer ${
              compared
                ? 'bg-[#4F5D42] text-[#F7F4EE] border-[#4F5D42]'
                : 'bg-[#F7F4EE]/92 text-[#232220] border-[#232220]/10 hover:text-[#4F5D42]'
            }`}
          >
            <GitCompareArrows className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>
      </div>

      {/* Product Metadata + Quick Add */}
      <div className="flex flex-col flex-1 p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.14em] uppercase text-[#5F5B55]">
            <span className="truncate">{product.brandName}</span>
            {product.averageRating !== undefined && product.averageRating > 0 && (
              <span className="inline-flex items-center gap-1 text-[#232220] shrink-0">
                <Star className="w-3 h-3 fill-[#4F5D42] text-[#4F5D42]" />
                <span>{product.averageRating.toFixed(1)}</span>
              </span>
            )}
          </div>

          <Link
            to={`/products/${product.productId}`}
            className="block font-serif text-xl font-normal text-[#232220] hover:text-[#4F5D42] transition-colors leading-snug line-clamp-2 min-h-[3.45rem]"
          >
            {product.productName}
          </Link>
        </div>

        <div className="mt-auto pt-3 space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-[#232220]">
              {formatINR(product.finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#5F5B55] line-through">
                {formatINR(product.basePrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => void addToCart(product, 1)}
            className={`w-full py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 text-[11px] tracking-[0.16em] uppercase border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOutOfStock
                ? 'border-[#DFD7C8] bg-[#DFD7C8]/60 text-[#5F5B55] cursor-not-allowed'
                : 'border-[#4F5D42] bg-[#4F5D42] text-[#FFFFFF] hover:bg-[#3F4B35] hover:border-[#3F4B35] active:scale-[0.98] cursor-pointer'
            }`}
          >
            {isOutOfStock ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 stroke-[1.6]" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
