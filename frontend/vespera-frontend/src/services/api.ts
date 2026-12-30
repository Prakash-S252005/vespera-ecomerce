import axios from 'axios';
import type {
  Address,
  AddressPayload,
  Brand,
  BrandPayload,
  Cart,
  CartItem,
  Category,
  CategoryPayload,
  Coupon,
  CouponPayload,
  CouponValidationResponse,
  LoginPayload,
  Order,
  OrderItem,
  PlaceOrderPayload,
  Product,
  ProductImage,
  ProductPayload,
  ProductSpecification,
  RegisterPayload,
  Review,
  ReviewPayload,
  UpdateUserPayload,
  UserResponse,
  WishlistItem,
} from '../types';
import { mockBrands, mockCategories, mockProducts } from './mockData';

export const API_BASE_URL = 'http://localhost:8080/api';
const USER_STORAGE_KEY = 'vespera_user_v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Bearer token automatically if the Spring Boot user response includes a JWT
apiClient.interceptors.request.use((config) => {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserResponse>;
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    }
  } catch {
    // ignore localStorage read errors
  }
  return config;
});

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; error?: string; errors?: Record<string, string> | string[] }
      | string
      | undefined;

    if (typeof data === 'string' && data.trim()) {
      return data;
    }
    if (data && typeof data === 'object') {
      if (typeof data.message === 'string' && data.message.trim()) {
        return data.message;
      }
      if (typeof data.error === 'string' && data.error.trim()) {
        return data.error;
      }
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        return data.errors.join(', ');
      }
      if (data.errors && typeof data.errors === 'object') {
        const values = Object.values(data.errors);
        if (values.length > 0) return values.join(', ');
      }
    }
    if (!error.response) {
      return 'Cannot reach the Vespera backend at http://localhost:8080/api. Please ensure the Spring Boot server is running.';
    }
    return error.message || fallback;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

function isNetworkOfflineError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}

function extractList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    for (const key of ['content', 'items', 'data', 'results']) {
      if (Array.isArray(obj[key])) {
        return obj[key] as T[];
      }
    }
  }
  return [];
}

function normalizeImage(raw: Record<string, unknown>): ProductImage {
  return {
    imageId: Number(raw.imageId ?? raw.id ?? 0),
    imageUrl: String(raw.imageUrl ?? raw.url ?? ''),
    isPrimary: Boolean(raw.isPrimary ?? raw.primary ?? false),
  };
}

function normalizeSpec(raw: Record<string, unknown>): ProductSpecification {
  return {
    specId: Number(raw.specId ?? raw.specificationId ?? raw.id ?? 0),
    specKey: String(raw.specKey ?? raw.key ?? raw.attributeName ?? raw.name ?? ''),
    specValue: String(raw.specValue ?? raw.value ?? raw.attributeValue ?? ''),
  };
}

function normalizeProduct(raw: Record<string, unknown>): Product {
  const basePrice = Number(raw.basePrice ?? raw.price ?? 0);
  const discountPercentage = Number(raw.discountPercentage ?? 0);
  const computedFinal =
    raw.finalPrice !== undefined
      ? Number(raw.finalPrice)
      : Math.round(basePrice * (1 - discountPercentage / 100));
  const quantity = Number(raw.quantity ?? raw.stock ?? 0);
  const statusRaw = String(raw.productStatus ?? (quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK'));
  const productStatus = statusRaw === 'OUT_OF_STOCK' || quantity <= 0 ? 'OUT_OF_STOCK' : 'IN_STOCK';

  const imagesRaw = Array.isArray(raw.images) ? raw.images : [];
  const specsRaw = Array.isArray(raw.specifications) ? raw.specifications : [];

  const categoryObj =
    raw.category && typeof raw.category === 'object'
      ? (raw.category as Record<string, unknown>)
      : undefined;
  const brandObj =
    raw.brand && typeof raw.brand === 'object'
      ? (raw.brand as Record<string, unknown>)
      : undefined;

  return {
    productId: Number(raw.productId ?? raw.id ?? 0),
    productName: String(raw.productName ?? raw.name ?? ''),
    description: String(raw.description ?? ''),
    basePrice,
    discountPercentage,
    finalPrice: computedFinal,
    quantity,
    imageUrl: String(raw.imageUrl ?? imagesRaw[0]?.imageUrl ?? '/images/product-carafe.jpg'),
    productStatus,
    categoryId: raw.categoryId !== undefined ? Number(raw.categoryId) : categoryObj ? Number(categoryObj.categoryId ?? categoryObj.id) : undefined,
    categoryName: String(raw.categoryName ?? categoryObj?.categoryName ?? 'Objects'),
    brandId: raw.brandId !== undefined ? Number(raw.brandId) : brandObj ? Number(brandObj.brandId ?? brandObj.id) : undefined,
    brandName: String(raw.brandName ?? brandObj?.brandName ?? 'Vespera Atelier'),
    averageRating: raw.averageRating !== undefined ? Number(raw.averageRating) : undefined,
    reviewCount: raw.reviewCount !== undefined ? Number(raw.reviewCount) : undefined,
    images: imagesRaw.map((img) => normalizeImage(img as Record<string, unknown>)),
    specifications: specsRaw.map((spec) => normalizeSpec(spec as Record<string, unknown>)),
  };
}

function normalizeUser(raw: Record<string, unknown>): UserResponse {
  return {
    userId: Number(raw.userId ?? raw.id ?? 0),
    fullName: String(raw.fullName ?? raw.name ?? ''),
    email: String(raw.email ?? ''),
    phoneNumber: String(raw.phoneNumber ?? raw.phone ?? ''),
    role: String(raw.role ?? 'CUSTOMER').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'CUSTOMER',
    token: typeof raw.token === 'string' ? raw.token : undefined,
  };
}

function normalizePhone(rawPhone: string): string {
  return rawPhone
    .trim()
    .replace(/^\+91[\s-]*/, '')
    .replace(/[\s()-]+/g, '');
}

function buildAddressRequestBody(payload: AddressPayload) {
  return {
    fullName: payload.fullName.trim(),
    phoneNumber: normalizePhone(payload.phoneNumber),
    houseNumber: payload.houseNumber.trim(),
    street: payload.streetAddress.trim(),
    city: payload.city.trim(),
    state: payload.state.trim(),
    pincode: payload.postalCode.trim(),
    country: payload.country.trim(),
    addressType: payload.addressType ?? 'HOME',
    isDefault: Boolean(payload.isDefault),
  };
}

function normalizeAddress(raw: Record<string, unknown>): Address {
  const houseNumber = String(raw.houseNumber ?? raw.flatNumber ?? '').trim();
  const street = String(
    raw.street ?? raw.streetAddress ?? raw.addressLine1 ?? raw.addressLine ?? ''
  ).trim();
  return {
    addressId: Number(raw.addressId ?? raw.id ?? 0),
    userId: raw.userId !== undefined ? Number(raw.userId) : undefined,
    fullName: String(raw.fullName ?? raw.recipientName ?? ''),
    phoneNumber: String(raw.phoneNumber ?? raw.phone ?? ''),
    houseNumber,
    streetAddress: street,
    city: String(raw.city ?? ''),
    state: String(raw.state ?? ''),
    postalCode: String(raw.postalCode ?? raw.pincode ?? raw.zipCode ?? ''),
    country: String(raw.country ?? 'India'),
    addressType: typeof raw.addressType === 'string' ? raw.addressType : undefined,
    isDefault: Boolean(raw.isDefault ?? raw.defaultAddress ?? false),
  };
}

function normalizeCartItem(raw: Record<string, unknown>): CartItem {
  const nestedProduct =
    raw.product && typeof raw.product === 'object'
      ? (raw.product as Record<string, unknown>)
      : undefined;
  const basePrice = Number(raw.basePrice ?? nestedProduct?.basePrice ?? raw.unitPrice ?? raw.price ?? 0);
  const discountPercentage = Number(
    raw.discountPercentage ?? nestedProduct?.discountPercentage ?? 0
  );
  const unitPrice = Number(
    raw.finalPrice ??
      raw.unitPrice ??
      nestedProduct?.finalPrice ??
      Math.round(basePrice * (1 - discountPercentage / 100))
  );
  const quantity = Number(raw.quantity ?? 1);
  const subtotal = Number(raw.subtotal ?? raw.totalPrice ?? unitPrice * quantity);

  return {
    cartItemId: Number(raw.cartItemId ?? raw.id ?? 0),
    productId: Number(raw.productId ?? nestedProduct?.productId ?? nestedProduct?.id ?? 0),
    productName: String(raw.productName ?? nestedProduct?.productName ?? ''),
    imageUrl: String(raw.imageUrl ?? nestedProduct?.imageUrl ?? '/images/product-carafe.jpg'),
    brandName: String(raw.brandName ?? nestedProduct?.brandName ?? ''),
    categoryName: String(raw.categoryName ?? nestedProduct?.categoryName ?? ''),
    basePrice,
    discountPercentage,
    unitPrice,
    finalPrice: unitPrice,
    quantity,
    availableStock: Number(raw.availableStock ?? nestedProduct?.quantity ?? 99),
    subtotal,
  };
}

function normalizeCart(payload: unknown): Cart {
  if (Array.isArray(payload)) {
    const items = payload.map((item) => normalizeCartItem(item as Record<string, unknown>));
    return {
      items,
      totalAmount: items.reduce((s, i) => s + i.subtotal, 0),
      totalItems: items.reduce((s, i) => s + i.quantity, 0),
    };
  }
  const obj = (payload ?? {}) as Record<string, unknown>;
  const rawItems = extractList<Record<string, unknown>>(obj.items ?? obj.cartItems ?? obj);
  const items = rawItems.map(normalizeCartItem);
  const totalAmount =
    obj.totalAmount !== undefined
      ? Number(obj.totalAmount)
      : items.reduce((s, i) => s + i.subtotal, 0);
  const totalItems =
    obj.totalItems !== undefined
      ? Number(obj.totalItems)
      : items.reduce((s, i) => s + i.quantity, 0);

  return {
    cartId: obj.cartId !== undefined ? Number(obj.cartId) : undefined,
    userId: obj.userId !== undefined ? Number(obj.userId) : undefined,
    items,
    totalAmount,
    totalItems,
  };
}

function normalizeWishlistItem(raw: Record<string, unknown>): WishlistItem {
  const nested =
    raw.product && typeof raw.product === 'object'
      ? (raw.product as Record<string, unknown>)
      : undefined;
  const basePrice = Number(raw.basePrice ?? nested?.basePrice ?? 0);
  const discountPercentage = Number(raw.discountPercentage ?? nested?.discountPercentage ?? 0);
  const finalPrice = Number(
    raw.finalPrice ?? nested?.finalPrice ?? Math.round(basePrice * (1 - discountPercentage / 100))
  );
  const quantity = Number(raw.quantity ?? nested?.quantity ?? 1);
  const statusRaw = String(
    raw.productStatus ?? nested?.productStatus ?? (quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK')
  );

  return {
    wishlistItemId: Number(raw.wishlistItemId ?? raw.id ?? 0),
    productId: Number(raw.productId ?? nested?.productId ?? nested?.id ?? 0),
    productName: String(raw.productName ?? nested?.productName ?? ''),
    imageUrl: String(raw.imageUrl ?? nested?.imageUrl ?? '/images/product-carafe.jpg'),
    brandName: String(raw.brandName ?? nested?.brandName ?? ''),
    categoryName: String(raw.categoryName ?? nested?.categoryName ?? ''),
    basePrice,
    discountPercentage,
    finalPrice,
    quantity,
    productStatus: statusRaw === 'OUT_OF_STOCK' || quantity <= 0 ? 'OUT_OF_STOCK' : 'IN_STOCK',
  };
}

function normalizeOrderItem(raw: Record<string, unknown>): OrderItem {
  const quantity = Number(raw.quantity ?? 1);
  const unitPrice = Number(raw.unitPrice ?? raw.price ?? 0);
  return {
    orderItemId: raw.orderItemId !== undefined ? Number(raw.orderItemId) : undefined,
    productId: Number(raw.productId ?? 0),
    productName: String(raw.productName ?? 'Object'),
    imageUrl: typeof raw.imageUrl === 'string' ? raw.imageUrl : undefined,
    quantity,
    unitPrice,
    totalPrice: Number(raw.totalPrice ?? raw.subtotal ?? unitPrice * quantity),
  };
}

function normalizeOrder(raw: Record<string, unknown>): Order {
  const rawItems = Array.isArray(raw.items)
    ? raw.items
    : Array.isArray(raw.orderItems)
      ? raw.orderItems
      : [];
  const items = rawItems.map((i) => normalizeOrderItem(i as Record<string, unknown>));
  const subtotalAmount = Number(
    raw.subtotalAmount ?? raw.totalAmount ?? items.reduce((s, i) => s + i.totalPrice, 0)
  );
  const discountAmount = Number(raw.discountAmount ?? 0);
  const deliveryCharge = Number(raw.deliveryCharge ?? 0);
  const finalAmount = Number(
    raw.finalAmount ?? Math.max(0, subtotalAmount - discountAmount + deliveryCharge)
  );

  let shippingAddress = typeof raw.shippingAddress === 'string' ? raw.shippingAddress : undefined;
  const addrObj =
    raw.address && typeof raw.address === 'object'
      ? normalizeAddress(raw.address as Record<string, unknown>)
      : undefined;
  if (!shippingAddress && addrObj) {
    shippingAddress = [addrObj.streetAddress, addrObj.city, addrObj.state, addrObj.postalCode]
      .filter(Boolean)
      .join(', ');
  }

  return {
    orderId: Number(raw.orderId ?? raw.id ?? 0),
    orderNumber: String(raw.orderNumber ?? `VSP-${raw.orderId ?? raw.id ?? ''}`),
    userId: Number(raw.userId ?? 0),
    customerName: typeof raw.customerName === 'string' ? raw.customerName : addrObj?.fullName,
    shippingAddress,
    address: addrObj,
    couponCode: typeof raw.couponCode === 'string' ? raw.couponCode : undefined,
    subtotalAmount,
    discountAmount,
    deliveryCharge,
    finalAmount,
    orderStatus: String(raw.orderStatus ?? raw.status ?? 'PLACED').toUpperCase(),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    orderDate: typeof raw.orderDate === 'string' ? raw.orderDate : undefined,
    items,
  };
}

function normalizeReview(raw: Record<string, unknown>): Review {
  return {
    reviewId: Number(raw.reviewId ?? raw.id ?? 0),
    userId: Number(raw.userId ?? 0),
    userName: String(raw.userName ?? raw.fullName ?? raw.customerName ?? 'Collector'),
    fullName: typeof raw.fullName === 'string' ? raw.fullName : undefined,
    productId: Number(raw.productId ?? 0),
    productName: typeof raw.productName === 'string' ? raw.productName : undefined,
    rating: Number(raw.rating ?? 5),
    comment: String(raw.comment ?? ''),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
  };
}

/* ===========================
   CATALOG READS (with offline preview fallback)
   =========================== */

export interface CatalogResponse<T> {
  data: T[];
  isFallback: boolean;
}

function filterMockByKeyword(keyword: string): Product[] {
  const q = keyword.trim().toLowerCase();
  if (!q) return mockProducts;
  return mockProducts.filter(
    (p) =>
      p.productName.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.brandName.toLowerCase().includes(q)
  );
}

export async function fetchProducts(): Promise<CatalogResponse<Product>> {
  try {
    const res = await apiClient.get<unknown>('/products');
    const items = extractList<Record<string, unknown>>(res.data).map(normalizeProduct);
    const coveredCategoryIds = new Set(items.map((p) => Number(p.categoryId)).filter((id) => id > 0));
    if (items.length === 0 || coveredCategoryIds.size < mockCategories.length) {
      return { data: mockProducts, isFallback: true };
    }
    return { data: items, isFallback: false };
  } catch (error) {
    if (isNetworkOfflineError(error) || axios.isAxiosError(error)) {
      return { data: mockProducts, isFallback: true };
    }
    throw error;
  }
}

export async function fetchProductById(id: number): Promise<Product> {
  try {
    const res = await apiClient.get<Record<string, unknown>>(`/products/${id}`);
    return normalizeProduct(res.data);
  } catch (error) {
    const mock = mockProducts.find((p) => p.productId === id);
    if (mock && (isNetworkOfflineError(error) || axios.isAxiosError(error))) {
      return mock;
    }
    throw error;
  }
}

export async function searchProducts(keyword: string): Promise<Product[]> {
  try {
    const res = await apiClient.get<unknown>('/products/search', {
      params: { keyword },
    });
    const items = extractList<Record<string, unknown>>(res.data).map(normalizeProduct);
    return items.length > 0 ? items : filterMockByKeyword(keyword);
  } catch (error) {
    if (isNetworkOfflineError(error) || axios.isAxiosError(error)) {
      return filterMockByKeyword(keyword);
    }
    throw error;
  }
}

export async function fetchProductsByCategory(categoryId: number): Promise<Product[]> {
  try {
    const res = await apiClient.get<unknown>(`/products/category/${categoryId}`);
    const items = extractList<Record<string, unknown>>(res.data).map(normalizeProduct);
    if (items.length === 0) {
      return mockProducts.filter((p) => Number(p.categoryId) === Number(categoryId));
    }
    return items;
  } catch (error) {
    if (isNetworkOfflineError(error) || axios.isAxiosError(error)) {
      return mockProducts.filter((p) => Number(p.categoryId) === Number(categoryId));
    }
    throw error;
  }
}

export async function fetchProductsByBrand(brandId: number): Promise<Product[]> {
  try {
    const res = await apiClient.get<unknown>(`/products/brand/${brandId}`);
    const items = extractList<Record<string, unknown>>(res.data).map(normalizeProduct);
    if (items.length === 0) {
      return mockProducts.filter((p) => Number(p.brandId) === Number(brandId));
    }
    return items;
  } catch (error) {
    if (isNetworkOfflineError(error) || axios.isAxiosError(error)) {
      return mockProducts.filter((p) => Number(p.brandId) === Number(brandId));
    }
    throw error;
  }
}

export async function fetchCategories(): Promise<CatalogResponse<Category>> {
  try {
    const res = await apiClient.get<unknown>('/categories');
    const items = extractList<Record<string, unknown>>(res.data).map((c) => ({
      categoryId: Number(c.categoryId ?? c.id ?? 0),
      categoryName: String(c.categoryName ?? c.name ?? ''),
      description: String(c.description ?? ''),
      imageUrl: String(c.imageUrl ?? '/images/product-carafe.jpg'),
    }));
    if (items.length < mockCategories.length) {
      return { data: mockCategories, isFallback: true };
    }
    return { data: items, isFallback: false };
  } catch (error) {
    if (isNetworkOfflineError(error) || axios.isAxiosError(error)) {
      return { data: mockCategories, isFallback: true };
    }
    throw error;
  }
}

export async function fetchCategoryById(id: number): Promise<Category> {
  const res = await apiClient.get<Record<string, unknown>>(`/categories/${id}`);
  return {
    categoryId: Number(res.data.categoryId ?? res.data.id ?? id),
    categoryName: String(res.data.categoryName ?? res.data.name ?? ''),
    description: String(res.data.description ?? ''),
    imageUrl: String(res.data.imageUrl ?? ''),
  };
}

export async function fetchBrands(): Promise<CatalogResponse<Brand>> {
  try {
    const res = await apiClient.get<unknown>('/brands');
    const items = extractList<Record<string, unknown>>(res.data).map((b) => ({
      brandId: Number(b.brandId ?? b.id ?? 0),
      brandName: String(b.brandName ?? b.name ?? ''),
      logoUrl: String(b.logoUrl ?? '/images/hero-inset.jpg'),
    }));
    if (items.length < mockBrands.length) {
      return { data: mockBrands, isFallback: true };
    }
    return { data: items, isFallback: false };
  } catch (error) {
    if (isNetworkOfflineError(error) || axios.isAxiosError(error)) {
      return { data: mockBrands, isFallback: true };
    }
    throw error;
  }
}

export async function fetchBrandById(id: number): Promise<Brand> {
  const res = await apiClient.get<Record<string, unknown>>(`/brands/${id}`);
  return {
    brandId: Number(res.data.brandId ?? res.data.id ?? id),
    brandName: String(res.data.brandName ?? res.data.name ?? ''),
    logoUrl: String(res.data.logoUrl ?? ''),
  };
}

/* ===========================
   AUTH & USERS
   =========================== */

export async function loginUser(payload: LoginPayload): Promise<UserResponse> {
  const res = await apiClient.post<Record<string, unknown>>('/auth/login', payload);
  return normalizeUser(res.data);
}

export async function registerUser(payload: RegisterPayload): Promise<UserResponse> {
  const res = await apiClient.post<Record<string, unknown>>('/auth/register', payload);
  return normalizeUser(res.data);
}

export async function fetchAllUsers(): Promise<UserResponse[]> {
  const res = await apiClient.get<unknown>('/users');
  return extractList<Record<string, unknown>>(res.data).map(normalizeUser);
}

export async function fetchUserById(id: number): Promise<UserResponse> {
  const res = await apiClient.get<Record<string, unknown>>(`/users/${id}`);
  return normalizeUser(res.data);
}

export async function updateUser(id: number, payload: UpdateUserPayload): Promise<UserResponse> {
  const res = await apiClient.put<Record<string, unknown>>(`/users/${id}`, payload);
  return normalizeUser(res.data);
}

export async function deleteUser(id: number): Promise<void> {
  await apiClient.delete(`/users/${id}`);
}

/* ===========================
   ADDRESSES
   =========================== */

export async function fetchUserAddresses(userId: number): Promise<Address[]> {
  const res = await apiClient.get<unknown>(`/addresses/user/${userId}`);
  return extractList<Record<string, unknown>>(res.data).map(normalizeAddress);
}

export async function createAddress(userId: number, payload: AddressPayload): Promise<Address> {
  const res = await apiClient.post<Record<string, unknown>>(
    `/addresses/user/${userId}`,
    buildAddressRequestBody(payload)
  );
  return normalizeAddress(res.data);
}

export async function updateAddress(addressId: number, payload: AddressPayload): Promise<Address> {
  const res = await apiClient.put<Record<string, unknown>>(
    `/addresses/${addressId}`,
    buildAddressRequestBody(payload)
  );
  return normalizeAddress(res.data);
}

export async function deleteAddress(addressId: number): Promise<void> {
  await apiClient.delete(`/addresses/${addressId}`);
}

/* ===========================
   CART
   =========================== */

export async function fetchCart(userId: number): Promise<Cart> {
  const res = await apiClient.get<unknown>(`/cart/user/${userId}`);
  return normalizeCart(res.data);
}

export async function addCartItem(
  userId: number,
  productId: number,
  quantity: number
): Promise<Cart> {
  const res = await apiClient.post<unknown>(`/cart/user/${userId}/items`, { productId, quantity });
  return normalizeCart(res.data);
}

export async function updateCartItemQuantity(
  cartItemId: number,
  quantity: number
): Promise<Cart> {
  const res = await apiClient.put<unknown>(`/cart/items/${cartItemId}`, null, {
    params: { quantity },
  });
  return normalizeCart(res.data);
}

export async function removeCartItem(cartItemId: number): Promise<void> {
  await apiClient.delete(`/cart/items/${cartItemId}`);
}

export async function clearCart(userId: number): Promise<void> {
  await apiClient.delete(`/cart/user/${userId}/clear`);
}

/* ===========================
   WISHLIST
   =========================== */

export async function fetchWishlist(userId: number): Promise<WishlistItem[]> {
  const res = await apiClient.get<unknown>(`/wishlist/user/${userId}`);
  const obj = res.data as Record<string, unknown>;
  const list = Array.isArray(res.data)
    ? (res.data as Record<string, unknown>[])
    : extractList<Record<string, unknown>>(obj?.items ?? obj?.wishlistItems ?? res.data);
  return list.map(normalizeWishlistItem);
}

export async function addWishlistItem(userId: number, productId: number): Promise<unknown> {
  const res = await apiClient.post<unknown>(`/wishlist/user/${userId}/items/${productId}`);
  return res.data;
}

export async function removeWishlistItem(wishlistItemId: number): Promise<void> {
  await apiClient.delete(`/wishlist/items/${wishlistItemId}`);
}

export async function moveWishlistItemToCart(userId: number, productId: number): Promise<void> {
  await apiClient.post(`/wishlist/user/${userId}/items/${productId}/move-to-cart`);
}

/* ===========================
   COUPONS
   =========================== */

export async function fetchCoupons(): Promise<Coupon[]> {
  const res = await apiClient.get<unknown>('/coupons');
  return extractList<Record<string, unknown>>(res.data).map((c) => ({
    couponId: Number(c.couponId ?? c.id ?? 0),
    code: String(c.code ?? ''),
    discountPercentage: Number(c.discountPercentage ?? 0),
    maxDiscountAmount: c.maxDiscountAmount !== undefined ? Number(c.maxDiscountAmount) : undefined,
    minOrderAmount: c.minOrderAmount !== undefined ? Number(c.minOrderAmount) : undefined,
    expiryDate: typeof c.expiryDate === 'string' ? c.expiryDate : undefined,
    active: c.active !== undefined ? Boolean(c.active) : true,
  }));
}

export async function fetchCouponByCode(code: string): Promise<Coupon> {
  const res = await apiClient.get<Record<string, unknown>>(`/coupons/${encodeURIComponent(code)}`);
  return {
    couponId: Number(res.data.couponId ?? res.data.id ?? 0),
    code: String(res.data.code ?? code),
    discountPercentage: Number(res.data.discountPercentage ?? 0),
    maxDiscountAmount:
      res.data.maxDiscountAmount !== undefined ? Number(res.data.maxDiscountAmount) : undefined,
    minOrderAmount:
      res.data.minOrderAmount !== undefined ? Number(res.data.minOrderAmount) : undefined,
    expiryDate: typeof res.data.expiryDate === 'string' ? res.data.expiryDate : undefined,
    active: res.data.active !== undefined ? Boolean(res.data.active) : true,
  };
}

export async function validateCoupon(
  code: string,
  orderAmount: number
): Promise<CouponValidationResponse> {
  const res = await apiClient.get<Record<string, unknown>>('/coupons/validate', {
    params: { code, orderAmount },
  });
  const d = res.data;
  const discountAmount = Number(d.discountAmount ?? 0);
  return {
    valid: d.valid !== undefined ? Boolean(d.valid) : true,
    code: String(d.code ?? code),
    discountPercentage: Number(d.discountPercentage ?? 0),
    discountAmount,
    finalAmount: Number(d.finalAmount ?? Math.max(0, orderAmount - discountAmount)),
    message: String(d.message ?? 'Coupon applied'),
  };
}

export async function createCoupon(payload: CouponPayload): Promise<Coupon> {
  const res = await apiClient.post<Record<string, unknown>>('/coupons', payload);
  return {
    couponId: Number(res.data.couponId ?? res.data.id ?? 0),
    code: String(res.data.code ?? payload.code),
    discountPercentage: Number(res.data.discountPercentage ?? payload.discountPercentage),
    maxDiscountAmount:
      res.data.maxDiscountAmount !== undefined ? Number(res.data.maxDiscountAmount) : undefined,
    minOrderAmount:
      res.data.minOrderAmount !== undefined ? Number(res.data.minOrderAmount) : undefined,
    expiryDate: typeof res.data.expiryDate === 'string' ? res.data.expiryDate : undefined,
    active: res.data.active !== undefined ? Boolean(res.data.active) : payload.active,
  };
}

export async function deleteCoupon(id: number): Promise<void> {
  await apiClient.delete(`/coupons/${id}`);
}

/* ===========================
   ORDERS
   =========================== */

export async function placeOrder(payload: PlaceOrderPayload): Promise<Order> {
  const res = await apiClient.post<Record<string, unknown>>('/orders', payload);
  return normalizeOrder(res.data);
}

export async function fetchAllOrders(): Promise<Order[]> {
  const res = await apiClient.get<unknown>('/orders');
  return extractList<Record<string, unknown>>(res.data).map(normalizeOrder);
}

export async function fetchOrderById(id: number): Promise<Order> {
  const res = await apiClient.get<Record<string, unknown>>(`/orders/${id}`);
  return normalizeOrder(res.data);
}

export async function fetchOrderByNumber(orderNumber: string): Promise<Order> {
  const res = await apiClient.get<Record<string, unknown>>(
    `/orders/number/${encodeURIComponent(orderNumber)}`
  );
  return normalizeOrder(res.data);
}

export async function fetchUserOrders(userId: number): Promise<Order[]> {
  const res = await apiClient.get<unknown>(`/orders/user/${userId}`);
  return extractList<Record<string, unknown>>(res.data).map(normalizeOrder);
}

export async function cancelOrder(orderId: number): Promise<Order> {
  const res = await apiClient.patch<Record<string, unknown>>(`/orders/${orderId}/cancel`);
  return normalizeOrder(res.data);
}

/* ===========================
   REVIEWS
   =========================== */

export async function fetchProductReviews(productId: number): Promise<Review[]> {
  try {
    const res = await apiClient.get<unknown>(`/reviews/product/${productId}`);
    return extractList<Record<string, unknown>>(res.data).map(normalizeReview);
  } catch (error) {
    if (isNetworkOfflineError(error)) {
      return [];
    }
    throw error;
  }
}

export async function fetchUserReviews(userId: number): Promise<Review[]> {
  const res = await apiClient.get<unknown>(`/reviews/user/${userId}`);
  return extractList<Record<string, unknown>>(res.data).map(normalizeReview);
}

export async function createReview(payload: ReviewPayload): Promise<Review> {
  const res = await apiClient.post<Record<string, unknown>>('/reviews', payload);
  return normalizeReview(res.data);
}

export async function updateReview(
  reviewId: number,
  payload: { rating: number; comment: string }
): Promise<Review> {
  const res = await apiClient.put<Record<string, unknown>>(`/reviews/${reviewId}`, payload);
  return normalizeReview(res.data);
}

export async function deleteReview(reviewId: number): Promise<void> {
  await apiClient.delete(`/reviews/${reviewId}`);
}

/* ===========================
   ADMIN CRUD — CATEGORIES, BRANDS, PRODUCTS
   =========================== */

export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const res = await apiClient.post<Record<string, unknown>>('/categories', payload);
  return {
    categoryId: Number(res.data.categoryId ?? res.data.id ?? 0),
    categoryName: String(res.data.categoryName ?? payload.categoryName),
    description: String(res.data.description ?? payload.description),
    imageUrl: String(res.data.imageUrl ?? payload.imageUrl),
  };
}

export async function updateCategory(id: number, payload: CategoryPayload): Promise<Category> {
  const res = await apiClient.put<Record<string, unknown>>(`/categories/${id}`, payload);
  return {
    categoryId: Number(res.data.categoryId ?? res.data.id ?? id),
    categoryName: String(res.data.categoryName ?? payload.categoryName),
    description: String(res.data.description ?? payload.description),
    imageUrl: String(res.data.imageUrl ?? payload.imageUrl),
  };
}

export async function deleteCategory(id: number): Promise<void> {
  await apiClient.delete(`/categories/${id}`);
}

export async function createBrand(payload: BrandPayload): Promise<Brand> {
  const res = await apiClient.post<Record<string, unknown>>('/brands', payload);
  return {
    brandId: Number(res.data.brandId ?? res.data.id ?? 0),
    brandName: String(res.data.brandName ?? payload.brandName),
    logoUrl: String(res.data.logoUrl ?? payload.logoUrl),
  };
}

export async function updateBrand(id: number, payload: BrandPayload): Promise<Brand> {
  const res = await apiClient.put<Record<string, unknown>>(`/brands/${id}`, payload);
  return {
    brandId: Number(res.data.brandId ?? res.data.id ?? id),
    brandName: String(res.data.brandName ?? payload.brandName),
    logoUrl: String(res.data.logoUrl ?? payload.logoUrl),
  };
}

export async function deleteBrand(id: number): Promise<void> {
  await apiClient.delete(`/brands/${id}`);
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const res = await apiClient.post<Record<string, unknown>>('/products', payload);
  return normalizeProduct(res.data);
}

export async function updateProduct(id: number, payload: ProductPayload): Promise<Product> {
  const res = await apiClient.put<Record<string, unknown>>(`/products/${id}`, payload);
  return normalizeProduct(res.data);
}

export async function updateProductStock(id: number, quantity: number): Promise<Product> {
  const res = await apiClient.patch<Record<string, unknown>>(`/products/${id}/stock`, null, {
    params: { quantity },
  });
  return normalizeProduct(res.data);
}

export async function deleteProduct(id: number): Promise<void> {
  await apiClient.delete(`/products/${id}`);
}

export async function addProductImage(
  productId: number,
  payload: { imageUrl: string; isPrimary?: boolean }
): Promise<ProductImage> {
  const res = await apiClient.post<Record<string, unknown>>(
    `/products/${productId}/images`,
    payload
  );
  return normalizeImage(res.data);
}

export async function deleteProductImage(imageId: number): Promise<void> {
  await apiClient.delete(`/products/images/${imageId}`);
}

export async function addProductSpecification(
  productId: number,
  payload: { specKey: string; specValue: string }
): Promise<ProductSpecification> {
  const res = await apiClient.post<Record<string, unknown>>(
    `/products/${productId}/specifications`,
    payload
  );
  return normalizeSpec(res.data);
}

export async function deleteProductSpecification(specId: number): Promise<void> {
  await apiClient.delete(`/products/specifications/${specId}`);
}
