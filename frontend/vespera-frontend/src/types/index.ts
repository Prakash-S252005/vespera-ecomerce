export type ProductStatus = 'IN_STOCK' | 'OUT_OF_STOCK';
export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface ProductImage {
  imageId: number;
  imageUrl: string;
  isPrimary?: boolean;
}

export interface ProductSpecification {
  specId: number;
  specKey: string;
  specValue: string;
}

export interface Product {
  productId: number;
  productName: string;
  description: string;
  basePrice: number;
  discountPercentage: number;
  finalPrice: number;
  quantity: number;
  imageUrl: string;
  productStatus: ProductStatus;
  categoryId?: number;
  categoryName: string;
  brandId?: number;
  brandName: string;
  averageRating?: number;
  reviewCount?: number;
  images?: ProductImage[];
  specifications?: ProductSpecification[];
}

export interface ProductPayload {
  productName: string;
  description: string;
  basePrice: number;
  discountPercentage: number;
  quantity: number;
  imageUrl: string;
  categoryId: number;
  brandId: number;
  productStatus?: ProductStatus;
}

export interface Category {
  categoryId: number;
  categoryName: string;
  description: string;
  imageUrl: string;
}

export interface CategoryPayload {
  categoryName: string;
  description: string;
  imageUrl: string;
}

export interface Brand {
  brandId: number;
  brandName: string;
  logoUrl: string;
}

export interface BrandPayload {
  brandName: string;
  logoUrl: string;
}

export interface UserResponse {
  userId: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  token?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  fullName: string;
  email?: string;
  phoneNumber: string;
  role?: UserRole;
}

export interface Address {
  addressId: number;
  userId?: number;
  fullName: string;
  phoneNumber: string;
  houseNumber?: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressType?: string;
  isDefault?: boolean;
}

export interface AddressPayload {
  fullName: string;
  phoneNumber: string;
  houseNumber: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressType?: string;
  isDefault?: boolean;
}

export interface CartItem {
  cartItemId: number;
  productId: number;
  productName: string;
  imageUrl: string;
  brandName?: string;
  categoryName?: string;
  basePrice: number;
  discountPercentage: number;
  unitPrice: number;
  finalPrice: number;
  quantity: number;
  availableStock: number;
  subtotal: number;
}

export interface Cart {
  cartId?: number;
  userId?: number;
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
}

export interface WishlistItem {
  wishlistItemId: number;
  productId: number;
  productName: string;
  imageUrl: string;
  brandName?: string;
  categoryName?: string;
  basePrice: number;
  discountPercentage: number;
  finalPrice: number;
  quantity: number;
  productStatus: ProductStatus;
}

export interface Coupon {
  couponId: number;
  code: string;
  discountPercentage: number;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  expiryDate?: string;
  active: boolean;
}

export interface CouponPayload {
  code: string;
  discountPercentage: number;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  expiryDate?: string;
  active: boolean;
}

export interface CouponValidationResponse {
  valid: boolean;
  code: string;
  discountPercentage: number;
  discountAmount: number;
  finalAmount: number;
  message: string;
}

export interface OrderItem {
  orderItemId?: number;
  productId: number;
  productName: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  orderId: number;
  orderNumber: string;
  userId: number;
  customerName?: string;
  shippingAddress?: string;
  address?: Partial<Address>;
  couponCode?: string;
  subtotalAmount: number;
  discountAmount: number;
  deliveryCharge: number;
  finalAmount: number;
  orderStatus: string;
  createdAt?: string;
  orderDate?: string;
  items: OrderItem[];
}

export interface PlaceOrderPayload {
  userId: number;
  addressId: number;
  couponCode?: string;
}

export interface Review {
  reviewId: number;
  userId: number;
  userName?: string;
  fullName?: string;
  productId: number;
  productName?: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export interface ReviewPayload {
  userId: number;
  productId: number;
  rating: number;
  comment: string;
}

export interface CuratedCollection {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  filterCategory?: string;
}
