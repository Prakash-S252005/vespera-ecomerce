import {
  ChevronDown,
  ChevronUp,
  Edit3,
  MapPin,
  Package,
  Plus,
  Search,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { MainLayout } from '../layouts/MainLayout';
import {
  cancelOrder,
  createAddress,
  deleteAddress,
  deleteReview,
  fetchOrderByNumber,
  fetchUserAddresses,
  fetchUserOrders,
  fetchUserReviews,
  getApiErrorMessage,
  updateAddress,
  updateReview,
} from '../services/api';
import type { Address, AddressPayload, Order, Review } from '../types';
import { formatDateShort, formatINR } from '../utils/formatters';

type AccountTab = 'profile' | 'addresses' | 'orders' | 'reviews';

const EMPTY_ADDRESS: AddressPayload = {
  fullName: '',
  phoneNumber: '',
  houseNumber: '',
  streetAddress: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  addressType: 'HOME',
  isDefault: false,
};

export function AccountPage() {
  const { user, updateProfile, isAuthLoading } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramTab = searchParams.get('tab') as AccountTab | null;
  const activeTab: AccountTab =
    paramTab && ['profile', 'addresses', 'orders', 'reviews'].includes(paramTab)
      ? paramTab
      : 'profile';

  // Profile form
  const [prevUserKey, setPrevUserKey] = useState(
    user ? `${user.userId}|${user.fullName}|${user.email}|${user.phoneNumber}` : ''
  );
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? '');

  const currentUserKey = user
    ? `${user.userId}|${user.fullName}|${user.email}|${user.phoneNumber}`
    : '';
  if (user && prevUserKey !== currentUserKey) {
    setPrevUserKey(currentUserKey);
    setFullName(user.fullName);
    setEmail(user.email);
    setPhoneNumber(user.phoneNumber);
  }

  // Addresses
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [addressForm, setAddressForm] = useState<AddressPayload>(EMPTY_ADDRESS);
  const [showAddressForm, setShowAddressForm] = useState(false);

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [lookupOrderNumber, setLookupOrderNumber] = useState('');

  // Reviews
  const [reviews, setReviews] = useState<Review[]>([]);
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editReviewRating, setEditReviewRating] = useState(5);
  const [editReviewComment, setEditReviewComment] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      fetchUserAddresses(user.userId),
      fetchUserOrders(user.userId),
      fetchUserReviews(user.userId),
    ])
      .then(([addrList, orderList, reviewList]) => {
        if (!active) return;
        setAddresses(addrList);
        setOrders(orderList);
        setReviews(reviewList);
      })
      .catch(() => {
        // ignore initial non-fatal load failures
      });
    return () => {
      active = false;
    };
  }, [user]);

  const switchTab = (tab: AccountTab) => {
    setSearchParams({ tab });
  };

  const handleSaveProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await updateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
      });
    } catch {
      // Toast handled by AuthContext
    }
  };

  const handleSaveAddress = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    try {
      if (editingAddressId !== null) {
        await updateAddress(editingAddressId, addressForm);
        showToast('Address updated.', 'success');
      } else {
        await createAddress(user.userId, addressForm);
        showToast('New address added.', 'success');
      }
      setShowAddressForm(false);
      setEditingAddressId(null);
      setAddressForm(EMPTY_ADDRESS);
      const list = await fetchUserAddresses(user.userId);
      setAddresses(list);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save address.'), 'error');
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!user) return;
    try {
      await deleteAddress(id);
      const list = await fetchUserAddresses(user.userId);
      setAddresses(list);
      showToast('Address deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete address.'), 'error');
    }
  };

  const handleLookupOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!lookupOrderNumber.trim()) {
      if (user) {
        const list = await fetchUserOrders(user.userId);
        setOrders(list);
      }
      return;
    }
    try {
      const found = await fetchOrderByNumber(lookupOrderNumber.trim());
      setOrders([found]);
      setExpandedOrderId(found.orderId);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Order number not found.'), 'error');
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    if (!user) return;
    try {
      await cancelOrder(orderId);
      const list = await fetchUserOrders(user.userId);
      setOrders(list);
      showToast('Order cancelled.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to cancel order.'), 'error');
    }
  };

  const handleSaveReviewEdit = async (reviewId: number) => {
    if (!user) return;
    try {
      await updateReview(reviewId, {
        rating: editReviewRating,
        comment: editReviewComment.trim(),
      });
      setEditingReviewId(null);
      const list = await fetchUserReviews(user.userId);
      setReviews(list);
      showToast('Review updated.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update review.'), 'error');
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!user) return;
    try {
      await deleteReview(reviewId);
      const list = await fetchUserReviews(user.userId);
      setReviews(list);
      showToast('Review deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete review.'), 'error');
    }
  };

  return (
    <MainLayout>
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
        <div className="pb-6 border-b border-[#232220]/12 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#4F5D42]">
              Account Dashboard
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#232220]">
              Welcome, {user?.fullName}
            </h1>
          </div>
          <span className="px-3 py-1 bg-[#DFD7C8] text-[11px] tracking-[0.16em] uppercase text-[#232220]">
            {user?.role}
          </span>
        </div>

        {/* Account Tabs */}
        <div className="flex flex-wrap gap-3 sm:gap-6 border-b border-[#232220]/12 mb-8">
          {(
            [
              { key: 'profile', label: 'Profile', icon: User },
              { key: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
              { key: 'orders', label: `My Orders (${orders.length})`, icon: Package },
              { key: 'reviews', label: `My Reviews (${reviews.length})`, icon: Star },
            ] as { key: AccountTab; label: string; icon: typeof User }[]
          ).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => switchTab(key)}
              className={`inline-flex items-center gap-2 pb-3 text-xs tracking-[0.15em] uppercase transition-colors cursor-pointer ${
                activeTab === key
                  ? 'text-[#232220] border-b-2 border-[#4F5D42] font-medium'
                  : 'text-[#5F5B55] hover:text-[#232220]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Profile */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl p-6 sm:p-8 bg-[#DFD7C8]/45 border border-[#232220]/12 space-y-5"
          >
            <h2 className="font-serif text-2xl text-[#232220]">Profile Information</h2>

            <div>
              <label className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
              />
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
              />
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.14em] uppercase text-[#5F5B55] mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
              />
            </div>

            <button
              type="submit"
              disabled={isAuthLoading}
              className="px-7 py-3 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase hover:bg-[#4F5D42] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isAuthLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}

        {/* Tab 2: Saved Addresses CRUD */}
        {activeTab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#232220]">Saved Delivery Addresses</h2>
              <button
                type="button"
                onClick={() => {
                  setEditingAddressId(null);
                  setAddressForm({
                    ...EMPTY_ADDRESS,
                    fullName: user?.fullName ?? '',
                    phoneNumber: user?.phoneNumber ?? '',
                  });
                  setShowAddressForm((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#232220] text-[#F7F4EE] text-xs tracking-[0.14em] uppercase hover:bg-[#4F5D42] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showAddressForm ? 'Close Form' : 'Add Address'}</span>
              </button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleSaveAddress}
                className="p-6 bg-[#DFD7C8]/55 border border-[#232220]/15 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl"
              >
                <input
                  type="text"
                  required
                  placeholder="Recipient Full Name"
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                  className="px-3 py-2.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={addressForm.phoneNumber}
                  onChange={(e) => setAddressForm({ ...addressForm, phoneNumber: e.target.value })}
                  className="px-3 py-2.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                />
                <input
                  type="text"
                  required
                  placeholder="House / Flat / Building No."
                  value={addressForm.houseNumber}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, houseNumber: e.target.value })
                  }
                  className="px-3 py-2.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                />
                <input
                  type="text"
                  required
                  placeholder="Street / Area"
                  value={addressForm.streetAddress}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, streetAddress: e.target.value })
                  }
                  className="px-3 py-2.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                />
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  className="px-3 py-2.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                  className="px-3 py-2.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                />
                <input
                  type="text"
                  required
                  placeholder="Postal Code / Pincode"
                  value={addressForm.postalCode}
                  onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                  className="px-3 py-2.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                />
                <input
                  type="text"
                  required
                  placeholder="Country"
                  value={addressForm.country}
                  onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                  className="px-3 py-2.5 rounded-lg bg-[#F7F4EE] border border-[#232220]/20 text-sm outline-none focus:border-[#4F5D42]"
                />
                <label className="sm:col-span-2 flex items-center gap-2 text-xs text-[#232220]">
                  <input
                    type="checkbox"
                    checked={Boolean(addressForm.isDefault)}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, isDefault: e.target.checked })
                    }
                    className="accent-[#4F5D42]"
                  />
                  <span>Set as default delivery address</span>
                </label>
                <div className="sm:col-span-2 flex gap-3">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#4F5D42] text-[#F7F4EE] text-xs tracking-[0.16em] uppercase cursor-pointer"
                  >
                    {editingAddressId !== null ? 'Update Address' : 'Save Address'}
                  </button>
                </div>
              </form>
            )}

            {addresses.length === 0 ? (
              <p className="text-sm text-[#5F5B55]">No saved addresses yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {addresses.map((addr) => (
                  <div
                    key={addr.addressId}
                    className="p-5 bg-[#F7F4EE] border border-[#232220]/12 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="font-serif text-xl text-[#232220]">
                          {addr.fullName || user?.fullName}
                        </p>
                        {addr.isDefault && (
                          <span className="px-2 py-0.5 bg-[#4F5D42] text-[#F7F4EE] text-[10px] tracking-[0.12em] uppercase">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5F5B55] leading-relaxed">
                        {[addr.houseNumber, addr.streetAddress].filter(Boolean).join(', ')}
                        <br />
                        {addr.city}, {addr.state} — {addr.postalCode}
                        <br />
                        {addr.country}
                      </p>
                      <p className="text-xs text-[#232220]">{addr.phoneNumber}</p>
                    </div>

                    <div className="flex items-center gap-3 pt-3 border-t border-[#232220]/10">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddressId(addr.addressId);
                          setAddressForm({
                            fullName: addr.fullName,
                            phoneNumber: addr.phoneNumber,
                            houseNumber: addr.houseNumber ?? '',
                            streetAddress: addr.streetAddress,
                            city: addr.city,
                            state: addr.state,
                            postalCode: addr.postalCode,
                            country: addr.country,
                            isDefault: addr.isDefault,
                          });
                          setShowAddressForm(true);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-[#232220] hover:text-[#4F5D42] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteAddress(addr.addressId)}
                        className="inline-flex items-center gap-1 text-xs text-[#5F5B55] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: My Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="font-serif text-2xl text-[#232220]">Order History</h2>

              <form onSubmit={handleLookupOrder} className="flex items-stretch gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#5F5B55] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={lookupOrderNumber}
                    onChange={(e) => setLookupOrderNumber(e.target.value)}
                    placeholder="Lookup order number..."
                    className="pl-8 pr-3 py-2 bg-[#F7F4EE] border border-[#232220]/20 text-xs outline-none focus:border-[#4F5D42]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#232220] text-[#F7F4EE] text-[11px] tracking-[0.14em] uppercase cursor-pointer"
                >
                  Find
                </button>
              </form>
            </div>

            {orders.length === 0 ? (
              <div className="p-10 bg-[#DFD7C8]/40 border border-[#232220]/10 text-center text-sm text-[#5F5B55]">
                You have not placed any orders yet.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const expanded = expandedOrderId === order.orderId;
                  const isCancelled = order.orderStatus === 'CANCELLED';

                  return (
                    <div
                      key={order.orderId}
                      className="bg-[#F7F4EE] border border-[#232220]/12"
                    >
                      <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <p className="font-serif text-xl text-[#232220]">
                              Order #{order.orderNumber}
                            </p>
                            <span
                              className={`px-2.5 py-0.5 text-[10px] tracking-[0.14em] uppercase ${
                                isCancelled
                                  ? 'bg-[#DFD7C8] text-[#5F5B55]'
                                  : 'bg-[#4F5D42] text-[#F7F4EE]'
                              }`}
                            >
                              {order.orderStatus}
                            </span>
                          </div>
                          <p className="text-xs text-[#5F5B55]">
                            Placed {formatDateShort(order.createdAt ?? order.orderDate)} &bull;{' '}
                            {order.items.length} item(s)
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <p className="font-serif text-2xl text-[#232220]">
                            {formatINR(order.finalAmount)}
                          </p>

                          {!isCancelled && order.orderStatus === 'PLACED' && (
                            <button
                              type="button"
                              onClick={() => void handleCancelOrder(order.orderId)}
                              className="px-3.5 py-1.5 border border-[#232220]/30 text-[11px] tracking-[0.14em] uppercase text-[#232220] hover:border-red-700 hover:text-red-700 transition-colors cursor-pointer"
                            >
                              Cancel Order
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOrderId(expanded ? null : order.orderId)
                            }
                            className="p-2 border border-[#232220]/15 hover:bg-[#DFD7C8] transition-colors cursor-pointer"
                            aria-label="Toggle order items"
                          >
                            {expanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="px-5 pb-5 pt-4 border-t border-[#232220]/10 bg-[#DFD7C8]/35 space-y-4">
                          {order.shippingAddress && (
                            <p className="text-xs text-[#5F5B55]">
                              <strong className="text-[#232220]">Shipping Address:</strong>{' '}
                              {order.shippingAddress}
                            </p>
                          )}

                          <div className="divide-y divide-[#232220]/10 border border-[#232220]/10 bg-[#F7F4EE]">
                            {order.items.map((item, idx) => (
                              <div
                                key={`${item.productId}-${idx}`}
                                className="p-3.5 flex items-center justify-between gap-4 text-xs"
                              >
                                <div className="flex items-center gap-3">
                                  <SafeImage
                                    src={item.imageUrl}
                                    alt={item.productName}
                                    fallbackLabel={item.productName}
                                    className="w-10 h-12 rounded-md object-cover bg-[#DFD7C8] shrink-0"
                                  />
                                  <div>
                                    <p className="font-medium text-[#232220]">{item.productName}</p>
                                    <p className="text-[#5F5B55]">
                                      Qty {item.quantity} &times; {formatINR(item.unitPrice)}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-medium text-[#232220]">
                                  {formatINR(item.totalPrice)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap gap-6 text-xs text-[#5F5B55]">
                            <span>Subtotal: {formatINR(order.subtotalAmount)}</span>
                            {order.discountAmount > 0 && (
                              <span className="text-[#4F5D42]">
                                Discount ({order.couponCode}): −{formatINR(order.discountAmount)}
                              </span>
                            )}
                            <span>Delivery: {formatINR(order.deliveryCharge)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: My Reviews */}
        {activeTab === 'reviews' && (
          <div className="space-y-5 max-w-3xl">
            <h2 className="font-serif text-2xl text-[#232220]">Reviews You&apos;ve Written</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#5F5B55]">You have not written any product reviews yet.</p>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.reviewId}
                  className="p-5 bg-[#F7F4EE] border border-[#232220]/12 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-serif text-xl text-[#232220]">
                        {rev.productName || `Product #${rev.productId}`}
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
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReviewId(rev.reviewId);
                          setEditReviewRating(rev.rating);
                          setEditReviewComment(rev.comment);
                        }}
                        className="p-1.5 text-[#5F5B55] hover:text-[#232220] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteReview(rev.reviewId)}
                        className="p-1.5 text-[#5F5B55] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {editingReviewId === rev.reviewId ? (
                    <div className="space-y-3">
                      <select
                        value={editReviewRating}
                        onChange={(e) => setEditReviewRating(Number(e.target.value))}
                        className="px-3 py-1.5 border border-[#232220]/20 text-xs"
                      >
                        {[5, 4, 3, 2, 1].map((r) => (
                          <option key={r} value={r}>
                            {r} Stars
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={3}
                        value={editReviewComment}
                        onChange={(e) => setEditReviewComment(e.target.value)}
                        className="w-full p-2.5 border border-[#232220]/20 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void handleSaveReviewEdit(rev.reviewId)}
                          className="px-4 py-1.5 bg-[#4F5D42] text-[#F7F4EE] text-xs uppercase cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingReviewId(null)}
                          className="px-4 py-1.5 border border-[#232220]/25 text-xs uppercase cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-[#5F5B55]">{rev.comment}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
