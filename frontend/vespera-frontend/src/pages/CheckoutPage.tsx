import { CheckCircle2, MapPin, Plus, Tag, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';
import { useToast } from '../hooks/useToast';
import { MainLayout } from '../layouts/MainLayout';
import {
  createAddress,
  fetchUserAddresses,
  getApiErrorMessage,
  placeOrder,
  validateCoupon,
} from '../services/api';
import type { Address, AddressPayload, CouponValidationResponse, Order } from '../types';
import { formatINR } from '../utils/formatters';

const FREE_SHIPPING_THRESHOLD = 3000;
const STANDARD_DELIVERY_CHARGE = 150;

export function CheckoutPage() {
  const { user } = useAuth();
  const { cartItems, cartSubtotal, refreshCart } = useStore();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [newAddress, setNewAddress] = useState<AddressPayload>({
    fullName: user?.fullName ?? '',
    phoneNumber: user?.phoneNumber ?? '',
    houseNumber: '',
    streetAddress: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    addressType: 'HOME',
    isDefault: true,
  });

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResponse | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  // Order submission & confirmation state
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const loadAddresses = useCallback(async () => {
    if (!user) return;
    setIsLoadingAddresses(true);
    try {
      const list = await fetchUserAddresses(user.userId);
      setAddresses(list);
      if (list.length > 0) {
        const def = list.find((a) => a.isDefault) ?? list[0];
        setSelectedAddressId(def.addressId);
      } else {
        setShowAddressForm(true);
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not load saved addresses.'), 'error');
    } finally {
      setIsLoadingAddresses(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchUserAddresses(user.userId)
      .then((list) => {
        if (!active) return;
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) ?? list[0];
          setSelectedAddressId(def.addressId);
        } else {
          setShowAddressForm(true);
        }
      })
      .catch((err) => {
        if (!active) return;
        showToast(getApiErrorMessage(err, 'Could not load saved addresses.'), 'error');
      })
      .finally(() => {
        if (active) setIsLoadingAddresses(false);
      });
    return () => {
      active = false;
    };
  }, [user, showToast]);

  const handleCreateAddress = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    try {
      const created = await createAddress(user.userId, newAddress);
      await loadAddresses();
      setSelectedAddressId(created.addressId);
      setShowAddressForm(false);
      setNewAddress({
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        houseNumber: '',
        streetAddress: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        addressType: 'HOME',
        isDefault: false,
      });
      showToast('Delivery address saved.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save address.'), 'error');
    }
  };

  const handleApplyCoupon = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setIsValidatingCoupon(true);
    try {
      const res = await validateCoupon(code, cartSubtotal);
      if (!res.valid) {
        showToast(res.message || 'Coupon is not valid for this order.', 'error');
        setAppliedCoupon(null);
        return;
      }
      setAppliedCoupon(res);
      showToast(res.message || `Coupon ${res.code} applied!`, 'success');
    } catch (err) {
      setAppliedCoupon(null);
      showToast(getApiErrorMessage(err, 'Invalid or expired coupon code.'), 'error');
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const couponDiscount = appliedCoupon?.discountAmount ?? 0;
  const discountedSubtotal = Math.max(0, cartSubtotal - couponDiscount);
  const deliveryCharge =
    cartSubtotal === 0 || cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
  const finalAmount = discountedSubtotal + deliveryCharge;

  const handlePlaceOrder = async () => {
    if (!user) return;
    if (!selectedAddressId) {
      showToast('Please select or add a delivery address first.', 'error');
      return;
    }
    setIsPlacingOrder(true);
    try {
      const order = await placeOrder({
        userId: user.userId,
        addressId: selectedAddressId,
        couponCode: appliedCoupon?.code || undefined,
      });
      setPlacedOrder(order);
      await refreshCart();
      showToast(`Order ${order.orderNumber} placed successfully!`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to place order.'), 'error');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Order Confirmation Screen
  if (placedOrder) {
    return (
      <MainLayout>
        <div className="max-w-2xl mx-auto px-4 py-14 sm:py-20">
          <div className="bg-[#DFD7C8]/55 border border-[#232220]/15 rounded-xl p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3 text-[#4F5D42]">
              <CheckCircle2 className="w-7 h-7" />
              <span className="text-xs tracking-[0.18em] uppercase font-medium">
                Order Confirmed
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-serif text-4xl font-normal text-[#232220]">
                Thank you for your order
              </h1>
              <p className="text-sm text-[#5F5B55]">
                Reference Number:{' '}
                <strong className="text-[#232220] tracking-wider">{placedOrder.orderNumber}</strong>
              </p>
            </div>

            <div className="border-t border-b border-[#232220]/12 py-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5F5B55]">Order Status</span>
                <span className="px-2 py-0.5 rounded-md bg-[#4F5D42] text-[#F7F4EE] text-xs uppercase tracking-wider">
                  {placedOrder.orderStatus}
                </span>
              </div>
              {placedOrder.shippingAddress && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#5F5B55]">Delivering To</span>
                  <span className="text-right text-[#232220]">{placedOrder.shippingAddress}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5F5B55]">Final Amount</span>
                <span className="font-serif text-2xl text-[#232220]">
                  {formatINR(placedOrder.finalAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/account?tab=orders"
                className="px-6 py-3 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] transition-colors"
              >
                View My Orders
              </Link>
              <Link
                to="/products"
                className="px-6 py-3 border border-[#232220] text-xs tracking-[0.16em] uppercase hover:bg-[#DFD7C8] transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
        <div className="pb-6 border-b border-[#232220]/12 mb-8">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">Checkout</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
            Complete Your Order
          </h1>
        </div>

        {cartItems.length === 0 ? (
          <div className="py-16 px-6 text-center bg-[#DFD7C8]/40 border border-[#232220]/10 space-y-4">
            <h2 className="font-serif text-3xl text-[#232220]">Your bag is empty</h2>
            <p className="text-sm text-[#5F5B55]">
              Add objects to your shopping bag before proceeding to checkout.
            </p>
            <Link
              to="/products"
              className="inline-block px-7 py-3 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Steps: Address + Coupon */}
            <div className="lg:col-span-8 space-y-8">
              {/* Step 1: Delivery Address */}
              <section className="p-6 sm:p-8 bg-[#F7F4EE] border border-[#232220]/12 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#232220]/10">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#4F5D42]" />
                    <h2 className="font-serif text-2xl text-[#232220]">1. Delivery Address</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddressForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#4F5D42] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{showAddressForm ? 'Cancel New Address' : 'Add New Address'}</span>
                  </button>
                </div>

                {isLoadingAddresses ? (
                  <div className="h-24 bg-[#DFD7C8]/50 animate-pulse" />
                ) : addresses.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => {
                      const active = selectedAddressId === addr.addressId;
                      return (
                        <button
                          key={addr.addressId}
                          type="button"
                          onClick={() => setSelectedAddressId(addr.addressId)}
                          className={`p-4 text-left border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#4F5D42] bg-[#DFD7C8]/60'
                              : 'border-[#232220]/15 hover:border-[#232220]/40'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-medium text-sm text-[#232220]">
                              {addr.fullName || user?.fullName}
                            </span>
                            {addr.isDefault && (
                              <span className="px-2 py-0.5 bg-[#4F5D42] text-[#F7F4EE] text-[9px] tracking-[0.12em] uppercase">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#5F5B55] leading-relaxed">
                            {[addr.houseNumber, addr.streetAddress].filter(Boolean).join(', ')},{' '}
                            {addr.city}, {addr.state} — {addr.postalCode}, {addr.country}
                          </p>
                          <p className="text-xs text-[#5F5B55] mt-1">{addr.phoneNumber}</p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[#5F5B55]">
                    No saved addresses found. Add a delivery address below.
                  </p>
                )}

                {showAddressForm && (
                  <form
                    onSubmit={handleCreateAddress}
                    className="pt-4 border-t border-[#232220]/10 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Recipient Full Name"
                      value={newAddress.fullName}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, fullName: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-lg bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone Number"
                      value={newAddress.phoneNumber}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, phoneNumber: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-lg bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="House / Flat / Building No."
                      value={newAddress.houseNumber}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, houseNumber: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-lg bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Street / Area"
                      value={newAddress.streetAddress}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, streetAddress: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-lg bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="px-3 py-2.5 rounded-lg bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className="px-3 py-2.5 rounded-lg bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Postal Code / Pincode"
                      value={newAddress.postalCode}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, postalCode: e.target.value })
                      }
                      className="px-3 py-2.5 rounded-lg bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Country"
                      value={newAddress.country}
                      onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                      className="px-3 py-2.5 rounded-lg bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                    />
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-lg bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] transition-colors cursor-pointer"
                      >
                        Save &amp; Select Address
                      </button>
                    </div>
                  </form>
                )}
              </section>

              {/* Step 2: Coupon Code */}
              <section className="p-6 sm:p-8 bg-[#F7F4EE] border border-[#232220]/12 space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-[#232220]/10">
                  <Tag className="w-4 h-4 text-[#4F5D42]" />
                  <h2 className="font-serif text-2xl text-[#232220]">2. Apply Coupon Code</h2>
                </div>

                <form onSubmit={handleApplyCoupon} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code (e.g. QUIET10)"
                    className="flex-1 px-3.5 py-2.5 bg-[#DFD7C8]/35 border border-[#232220]/20 text-sm uppercase tracking-wider outline-none focus:border-[#4F5D42]"
                  />
                  <button
                    type="submit"
                    disabled={isValidatingCoupon}
                    className="px-6 py-2.5 rounded-lg border border-[#232220] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] hover:border-[#4F5D42] hover:text-[#F7F4EE] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:opacity-50"
                  >
                    {isValidatingCoupon ? 'Validating...' : 'Apply Coupon'}
                  </button>
                </form>

                {appliedCoupon && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#DFD7C8]/70 border border-[#4F5D42]/40 text-xs">
                    <span>
                      Applied <strong>{appliedCoupon.code}</strong> — Saved{' '}
                      <strong>{formatINR(appliedCoupon.discountAmount)}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput('');
                      }}
                      className="text-[#5F5B55] hover:text-[#232220] cursor-pointer"
                      aria-label="Remove coupon"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </section>
            </div>

            {/* Step 3: Order Summary & Place Order */}
            <aside className="lg:col-span-4">
              <div className="sticky top-32 p-6 sm:p-8 rounded-xl bg-[#DFD7C8]/55 border border-[#232220]/15 space-y-5">
                <h2 className="font-serif text-2xl text-[#232220] pb-3 border-b border-[#232220]/12">
                  3. Review &amp; Place Order
                </h2>

                <ul className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <li
                      key={item.cartItemId}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="text-[#232220] truncate">
                        {item.productName} &times; {item.quantity}
                      </span>
                      <span className="shrink-0 font-medium">{formatINR(item.subtotal)}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[#232220]/12 space-y-2.5 text-sm">
                  <div className="flex justify-between text-[#5F5B55]">
                    <span>Subtotal</span>
                    <span className="text-[#232220]">{formatINR(cartSubtotal)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-[#4F5D42]">
                      <span>Coupon Discount</span>
                      <span>−{formatINR(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5F5B55]">
                    <span>Delivery Charge</span>
                    <span className="text-[#232220]">
                      {deliveryCharge === 0 ? 'Complimentary' : formatINR(deliveryCharge)}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#232220]/12 flex items-baseline justify-between">
                  <span className="text-xs tracking-[0.16em] uppercase text-[#5F5B55]">
                    Final Amount
                  </span>
                  <span className="font-serif text-3xl text-[#232220]">
                    {formatINR(finalAmount)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isPlacingOrder || !selectedAddressId}
                  onClick={() => void handlePlaceOrder()}
                  className="w-full py-3.5 rounded-lg bg-[#4F5D42] text-[#F7F4EE] text-xs tracking-[0.18em] uppercase hover:bg-[#3F4B35] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:opacity-50"
                >
                  {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
