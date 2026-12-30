import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../hooks/useStore';
import { MainLayout } from '../layouts/MainLayout';
import { formatINR } from '../utils/formatters';

const FREE_SHIPPING_THRESHOLD = 3000;
const STANDARD_DELIVERY_CHARGE = 150;

export function CartPage() {
  const {
    cartItems,
    cartSubtotal,
    isCartLoading,
    updateCartQuantity,
    removeFromCart,
    clearUserCart,
  } = useStore();
  const navigate = useNavigate();

  const qualifiesForFreeShipping = cartSubtotal >= FREE_SHIPPING_THRESHOLD || cartSubtotal === 0;
  const deliveryCharge = qualifiesForFreeShipping ? 0 : STANDARD_DELIVERY_CHARGE;
  const estimatedTotal = cartSubtotal + deliveryCharge;
  const amountRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);

  return (
    <MainLayout>
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#232220]/12 mb-8">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">Your Bag</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
              Shopping Bag
            </h1>
          </div>
          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={() => void clearUserCart()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#232220]/25 text-xs tracking-[0.14em] uppercase hover:border-red-700 hover:text-red-700 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Bag</span>
            </button>
          )}
        </div>

        {isCartLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-32 bg-[#DFD7C8]/60 animate-pulse" />
            ))}
          </div>
        ) : cartItems.length === 0 ? (
          <div className="py-20 px-6 rounded-xl text-center bg-[#DFD7C8]/40 border border-[#232220]/10 space-y-4">
            <ShoppingBag className="w-8 h-8 text-[#4F5D42] mx-auto stroke-[1.4]" />
            <h2 className="font-serif text-3xl text-[#232220]">Your bag is empty</h2>
            <p className="text-sm text-[#5F5B55] max-w-md mx-auto">
              Browse handcrafted ceramics, washed linen textiles, and carved stone objects to begin.
            </p>
            <Link
              to="/products"
              className="inline-block px-7 py-3 rounded-lg bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Cart Item List */}
            <div className="lg:col-span-8 space-y-4">
              {/* Shipping Progress Notice */}
              <div className="px-4 py-3 rounded-xl bg-[#DFD7C8]/60 border border-[#232220]/10 text-xs text-[#232220]">
                {qualifiesForFreeShipping ? (
                  <span>Complimentary insured shipping unlocked on this order.</span>
                ) : (
                  <span>
                    Add <strong>{formatINR(amountRemaining)}</strong> more to qualify for
                    complimentary shipping.
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#232220]/12 border border-[#232220]/12 rounded-xl overflow-hidden bg-[#F7F4EE]">
                {cartItems.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="p-4 sm:p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-center"
                  >
                    <Link
                      to={`/products/${item.productId}`}
                      className="w-24 h-28 shrink-0 rounded-lg bg-[#DFD7C8] border border-[#232220]/10 overflow-hidden"
                    >
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.productName}
                        categoryName={item.categoryName}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 space-y-1">
                      {item.brandName && (
                        <p className="text-[10px] tracking-[0.14em] uppercase text-[#5F5B55]">
                          {item.brandName}
                        </p>
                      )}
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-serif text-2xl text-[#232220] hover:text-[#4F5D42] transition-colors block"
                      >
                        {item.productName}
                      </Link>
                      <div className="flex items-baseline gap-2 text-sm">
                        <span className="text-[#232220]">{formatINR(item.finalPrice)}</span>
                        {item.discountPercentage > 0 && item.basePrice > item.finalPrice && (
                          <span className="text-xs text-[#5F5B55] line-through">
                            {formatINR(item.basePrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-5 self-end sm:self-center">
                      <div className="inline-flex items-center rounded-lg overflow-hidden border border-[#232220]/25">
                        <button
                          type="button"
                          onClick={() =>
                            void updateCartQuantity(item.cartItemId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="p-2 hover:bg-[#DFD7C8] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            void updateCartQuantity(item.cartItemId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="p-2 hover:bg-[#DFD7C8] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="w-24 text-right">
                        <p className="text-sm font-medium text-[#232220]">
                          {formatINR(item.subtotal)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void removeFromCart(item.cartItemId)}
                        aria-label={`Remove ${item.productName}`}
                        className="p-2 text-[#5F5B55] hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary Card */}
            <aside className="lg:col-span-4">
              <div className="sticky top-32 p-6 sm:p-8 rounded-xl bg-[#DFD7C8]/55 border border-[#232220]/15 space-y-5">
                <h2 className="font-serif text-2xl text-[#232220] pb-3 border-b border-[#232220]/12">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-[#5F5B55]">
                    <span>Subtotal</span>
                    <span className="text-[#232220]">{formatINR(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5F5B55]">
                    <span>Estimated Delivery</span>
                    <span className="text-[#232220]">
                      {deliveryCharge === 0 ? 'Complimentary' : formatINR(deliveryCharge)}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#232220]/12 flex items-baseline justify-between">
                  <span className="text-xs tracking-[0.16em] uppercase text-[#5F5B55]">
                    Estimated Total
                  </span>
                  <span className="font-serif text-3xl text-[#232220]">
                    {formatINR(estimatedTotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="w-full py-3.5 rounded-lg bg-[#4F5D42] text-[#F7F4EE] text-xs tracking-[0.18em] uppercase hover:bg-[#3F4B35] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <Link
                  to="/products"
                  className="block text-center text-xs tracking-[0.14em] uppercase text-[#5F5B55] hover:text-[#232220]"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
