import {
  Check,
  Edit3,
  GitCompareArrows,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';
import { useToast } from '../hooks/useToast';
import { MainLayout } from '../layouts/MainLayout';
import {
  createReview,
  deleteReview,
  fetchProductById,
  fetchProductReviews,
  getApiErrorMessage,
  updateReview,
} from '../services/api';
import type { Product, Review } from '../types';
import { formatDateShort, formatINR, getStockLabel } from '../utils/formatters';

type DetailTab = 'description' | 'specifications' | 'reviews';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    toggleCompare,
    isInCompare,
    recordRecentlyViewed,
  } = useStore();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('description');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Edit existing review state
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editingRating, setEditingRating] = useState(5);
  const [editingComment, setEditingComment] = useState('');

  const productId = Number(id);

  useEffect(() => {
    if (!Number.isFinite(productId) || productId <= 0) return;
    let active = true;
    Promise.all([fetchProductById(productId), fetchProductReviews(productId)])
      .then(([prod, revs]) => {
        if (!active) return;
        setProduct(prod);
        setReviews(revs);
        setSelectedImage(prod.imageUrl);
        setQuantity(1);
        setError(null);
        recordRecentlyViewed(prod);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load product details.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId, recordRecentlyViewed]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const urls = [
      product.imageUrl,
      ...(product.images?.map((img) => img.imageUrl) ?? []),
    ].filter(Boolean);
    return Array.from(new Set(urls));
  }, [product]);

  const averageRating = useMemo(() => {
    if (reviews.length > 0) {
      const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
      return (sum / reviews.length).toFixed(1);
    }
    if (product?.averageRating) return product.averageRating.toFixed(1);
    return null;
  }, [reviews, product]);

  const handleBuyNow = async () => {
    if (!product) return;
    const ok = await addToCart(product, quantity);
    if (ok) {
      navigate('/checkout');
    }
  };

  const handleSubmitReview = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !product) {
      showToast('Please sign in to leave a review.', 'info');
      navigate('/login', { state: { from: `/products/${productId}` } });
      return;
    }
    if (!reviewComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      await createReview({
        userId: user.userId,
        productId: product.productId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      setReviewRating(5);
      const updated = await fetchProductReviews(product.productId);
      setReviews(updated);
      showToast('Review published.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not submit review.'), 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleSaveEditReview = async (reviewId: number) => {
    try {
      await updateReview(reviewId, {
        rating: editingRating,
        comment: editingComment.trim(),
      });
      setEditingReviewId(null);
      const updated = await fetchProductReviews(productId);
      setReviews(updated);
      showToast('Review updated.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update review.'), 'error');
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      await deleteReview(reviewId);
      const updated = await fetchProductReviews(productId);
      setReviews(updated);
      showToast('Review removed.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete review.'), 'error');
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-6 aspect-[4/5] bg-[#DFD7C8]" />
          <div className="lg:col-span-6 space-y-5">
            <div className="h-4 w-32 bg-[#DFD7C8]" />
            <div className="h-10 w-3/4 bg-[#DFD7C8]" />
            <div className="h-6 w-40 bg-[#DFD7C8]" />
            <div className="h-28 w-full bg-[#DFD7C8]" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !product) {
    return (
      <MainLayout>
        <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
          <h1 className="font-serif text-3xl text-[#232220]">Product Not Found</h1>
          <p className="text-sm text-[#5F5B55]">{error ?? 'This piece could not be located.'}</p>
          <Link
            to="/products"
            className="inline-block px-6 py-3 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase"
          >
            Back to Catalog
          </Link>
        </div>
      </MainLayout>
    );
  }

  const isOutOfStock = product.productStatus === 'OUT_OF_STOCK' || product.quantity <= 0;
  const hasDiscount = product.discountPercentage > 0 && product.basePrice > product.finalPrice;
  const wishlisted = isWishlisted(product.productId);
  const compared = isInCompare(product.productId);

  return (
    <MainLayout>
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#5F5B55] mb-8 flex flex-wrap items-center gap-2">
          <Link to="/" className="hover:text-[#232220]">
            Home
          </Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#232220]">
            Products
          </Link>
          <span>/</span>
          <span className="text-[#232220]">{product.productName}</span>
        </nav>

        {/* Top 2-Column Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pb-16 border-b border-[#232220]/12">
          {/* Interactive Multi-Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/5] rounded-xl bg-[#DFD7C8] border border-[#232220]/10 overflow-hidden">
              <SafeImage
                src={selectedImage || product.imageUrl}
                alt={product.productName}
                categoryName={product.categoryName}
                className="w-full h-full object-cover"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`w-20 h-24 shrink-0 rounded-lg border overflow-hidden cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      selectedImage === imgUrl
                        ? 'border-[#4F5D42] ring-1 ring-[#4F5D42]'
                        : 'border-[#232220]/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt={`${product.productName} view ${idx + 1}`}
                      categoryName={product.categoryName}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase & Details Panel */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-md bg-[#DFD7C8] text-[11px] tracking-[0.16em] uppercase text-[#232220]">
                  {product.brandName}
                </span>
                <span className="text-[11px] tracking-[0.16em] uppercase text-[#5F5B55]">
                  {product.categoryName}
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl font-normal text-[#232220] leading-tight">
                {product.productName}
              </h1>

              {/* Rating Summary */}
              <div className="flex items-center gap-3 text-xs text-[#5F5B55]">
                <div className="flex items-center gap-1 text-[#4F5D42]">
                  <Star className="w-4 h-4 fill-[#4F5D42]" />
                  <span className="font-medium text-[#232220]">
                    {averageRating ?? 'New'}
                  </span>
                </div>
                <span>&bull;</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="hover:underline cursor-pointer"
                >
                  {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
                </button>
              </div>

              {/* Price & Discount */}
              <div className="flex items-baseline gap-3.5 pt-2 pb-4 border-b border-[#232220]/10">
                <span className="font-serif text-3xl sm:text-4xl text-[#232220]">
                  {formatINR(product.finalPrice)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-base text-[#5F5B55] line-through">
                      {formatINR(product.basePrice)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#4F5D42] text-[#F7F4EE] text-[11px] tracking-[0.14em] uppercase">
                      {product.discountPercentage}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Stock Status */}
              <div className="flex items-center gap-2 text-xs tracking-[0.14em] uppercase">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOutOfStock
                      ? 'bg-[#232220]/40'
                      : product.quantity <= 5
                        ? 'bg-amber-700'
                        : 'bg-[#4F5D42]'
                  }`}
                />
                <span className="text-[#232220]">
                  {getStockLabel(product.productStatus, product.quantity)}
                </span>
              </div>

              <p className="text-sm sm:text-base text-[#5F5B55] leading-relaxed font-light">
                {product.description}
              </p>

              {/* Quantity & Action Buttons */}
              <div className="pt-4 space-y-4">
                {!isOutOfStock && (
                  <div className="flex items-center gap-4">
                    <span className="text-xs tracking-[0.16em] uppercase text-[#5F5B55]">
                      Quantity
                    </span>
                    <div className="inline-flex items-center rounded-lg overflow-hidden border border-[#232220]/25 bg-[#F7F4EE]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="p-2.5 hover:bg-[#DFD7C8] transition-colors cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-5 text-sm font-medium text-[#232220]">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(product.quantity, q + 1))}
                        className="p-2.5 hover:bg-[#DFD7C8] transition-colors cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => void addToCart(product, quantity)}
                    className={`py-3.5 px-6 rounded-lg flex items-center justify-center gap-2 text-xs tracking-[0.16em] uppercase transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOutOfStock
                        ? 'bg-[#DFD7C8] text-[#5F5B55] cursor-not-allowed'
                        : 'bg-[#232220] text-[#F7F4EE] hover:bg-[#4F5D42] active:scale-[0.98] cursor-pointer'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isOutOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => void handleBuyNow()}
                    className={`py-3.5 px-6 rounded-lg text-xs tracking-[0.16em] uppercase border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOutOfStock
                        ? 'border-[#232220]/15 text-[#5F5B55] cursor-not-allowed'
                        : 'border-[#4F5D42] bg-[#4F5D42] text-[#F7F4EE] hover:bg-[#3F4B35] active:scale-[0.98] cursor-pointer'
                    }`}
                  >
                    Buy Now
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void toggleWishlist(product)}
                    className="flex-1 min-w-[160px] py-2.5 px-4 rounded-lg border border-[#232220]/25 flex items-center justify-center gap-2 text-xs tracking-[0.14em] uppercase hover:border-[#4F5D42] hover:text-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${wishlisted ? 'fill-[#4F5D42] text-[#4F5D42]' : ''}`}
                    />
                    <span>{wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompare(product)}
                    className={`flex-1 min-w-[160px] py-2.5 px-4 border flex items-center justify-center gap-2 text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                      compared
                        ? 'border-[#4F5D42] bg-[#DFD7C8] text-[#232220]'
                        : 'border-[#232220]/25 text-[#232220] hover:border-[#4F5D42]'
                    }`}
                  >
                    <GitCompareArrows className="w-4 h-4" />
                    <span>{compared ? 'Added to Compare' : 'Compare'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#DFD7C8]/55 border border-[#232220]/10 text-xs text-[#5F5B55] space-y-1">
              <p className="text-[#232220] font-medium">
                Complimentary insured shipping on orders over ₹3,000
              </p>
              <p>Dispatched in plastic-free molded pulp and organic cotton dust bags.</p>
            </div>
          </div>
        </div>

        {/* Tabbed Description / Specifications / Customer Reviews */}
        <section className="pt-12">
          <div className="flex flex-wrap gap-8 border-b border-[#232220]/12 mb-8">
            {(
              [
                { key: 'description', label: 'Description' },
                {
                  key: 'specifications',
                  label: `Specifications (${product.specifications?.length ?? 0})`,
                },
                { key: 'reviews', label: `Customer Reviews (${reviews.length})` },
              ] as { key: DetailTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`pb-3 text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                  activeTab === tab.key
                    ? 'text-[#232220] border-b-2 border-[#4F5D42] font-medium'
                    : 'text-[#5F5B55] hover:text-[#232220]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div className="max-w-3xl space-y-4 text-sm sm:text-base text-[#5F5B55] leading-relaxed">
              <p>{product.description}</p>
              <p>
                Crafted in partnership with <strong className="text-[#232220]">{product.brandName}</strong>{' '}
                under our <strong className="text-[#232220]">{product.categoryName}</strong> archive.
                Minor variations in glaze density, stone veining, or flax weave are natural signatures
                of small-batch studio production.
              </p>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="max-w-2xl">
              {product.specifications && product.specifications.length > 0 ? (
                <table className="w-full border border-[#232220]/12 text-sm">
                  <tbody className="divide-y divide-[#232220]/10">
                    {product.specifications.map((spec) => (
                      <tr key={spec.specId}>
                        <th className="w-48 text-left px-4 py-3 bg-[#DFD7C8]/55 text-xs tracking-[0.12em] uppercase text-[#5F5B55] font-medium">
                          {spec.specKey}
                        </th>
                        <td className="px-4 py-3 text-[#232220]">{spec.specValue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-[#5F5B55]">
                  No technical specifications have been recorded for this piece yet.
                </p>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Review List */}
              <div className="lg:col-span-7 space-y-5">
                {reviews.length === 0 ? (
                  <div className="p-8 bg-[#DFD7C8]/40 border border-[#232220]/10 text-sm text-[#5F5B55]">
                    No reviews yet. Be the first collector to share your experience with this object.
                  </div>
                ) : (
                  reviews.map((rev) => {
                    const isAuthor = user?.userId === rev.userId;
                    const isEditing = editingReviewId === rev.reviewId;

                    return (
                      <article
                        key={rev.reviewId}
                        className="p-5 bg-[#F7F4EE] border border-[#232220]/12 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-serif text-xl text-[#232220]">
                              {rev.userName || rev.fullName || 'Collector'}
                            </p>
                            <div className="flex items-center gap-1 mt-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${
                                    i < rev.rating
                                      ? 'fill-[#4F5D42] text-[#4F5D42]'
                                      : 'text-[#232220]/20'
                                  }`}
                                />
                              ))}
                              {rev.createdAt && (
                                <span className="ml-2 text-[11px] text-[#5F5B55]">
                                  {formatDateShort(rev.createdAt)}
                                </span>
                              )}
                            </div>
                          </div>

                          {isAuthor && !isEditing && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingReviewId(rev.reviewId);
                                  setEditingRating(rev.rating);
                                  setEditingComment(rev.comment);
                                }}
                                className="p-1.5 text-[#5F5B55] hover:text-[#232220] cursor-pointer"
                                title="Edit review"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteReview(rev.reviewId)}
                                className="p-1.5 text-[#5F5B55] hover:text-red-700 cursor-pointer"
                                title="Delete review"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="space-y-3 pt-2">
                            <select
                              value={editingRating}
                              onChange={(e) => setEditingRating(Number(e.target.value))}
                              className="px-3 py-1.5 border border-[#232220]/20 bg-[#F7F4EE] text-xs"
                            >
                              {[5, 4, 3, 2, 1].map((r) => (
                                <option key={r} value={r}>
                                  {r} Stars
                                </option>
                              ))}
                            </select>
                            <textarea
                              rows={3}
                              value={editingComment}
                              onChange={(e) => setEditingComment(e.target.value)}
                              className="w-full p-2.5 border border-[#232220]/20 bg-[#F7F4EE] text-sm"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => void handleSaveEditReview(rev.reviewId)}
                                className="inline-flex items-center gap-1 px-4 py-1.5 bg-[#4F5D42] text-[#F7F4EE] text-xs uppercase tracking-wider cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingReviewId(null)}
                                className="px-4 py-1.5 border border-[#232220]/25 text-xs uppercase tracking-wider cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-[#5F5B55] leading-relaxed">{rev.comment}</p>
                        )}
                      </article>
                    );
                  })
                )}
              </div>

              {/* Write Review Form */}
              <div className="lg:col-span-5">
                <form
                  onSubmit={handleSubmitReview}
                  className="p-6 bg-[#DFD7C8]/50 border border-[#232220]/12 space-y-4"
                >
                  <h3 className="font-serif text-2xl text-[#232220]">Leave a Review</h3>

                  {!isAuthenticated ? (
                    <div className="space-y-3 text-xs text-[#5F5B55]">
                      <p>Please sign in to publish a review for this piece.</p>
                      <Link
                        to="/login"
                        state={{ from: `/products/${product.productId}` }}
                        className="inline-block px-5 py-2.5 bg-[#232220] text-[#F7F4EE] text-[11px] tracking-[0.16em] uppercase"
                      >
                        Sign In to Review
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5">
                          Rating
                        </label>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              className="p-1 cursor-pointer"
                              aria-label={`Rate ${star} stars`}
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  star <= reviewRating
                                    ? 'fill-[#4F5D42] text-[#4F5D42]'
                                    : 'text-[#232220]/25'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="review-comment"
                          className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5"
                        >
                          Your Impressions
                        </label>
                        <textarea
                          id="review-comment"
                          required
                          rows={4}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share thoughts on glaze, texture, scale, or craftsmanship..."
                          className="w-full p-3 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingReview}
                        className="w-full py-3 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </>
                  )}
                </form>
              </div>
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
}
