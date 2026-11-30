export type Role = 'CUSTOMER' | 'DEALER' | 'ADMIN';

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  dealerStatus: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
  businessName?: string;
  photoUrl?: string;
  referralCode?: string;
  createdAt?: string;
  registered: boolean;
};

export type Category = { id: string; name: string; description?: string; sortOrder?: number };

export type Product = {
  productId: string;
  name: string;
  category: string;
  brand?: string;
  shortDescription?: string;
  description: string;
  features?: string[];
  specs?: Record<string, string>;
  mrp: number;
  price: number;
  retailPrice?: number;
  priceType: 'RETAIL' | 'WHOLESALE';
  discountPercent?: number;
  minOrderQty: number;
  stock: number;
  inStock: boolean;
  imageUrl?: string | null;
  images?: string[];
  rating?: number;
  reviewCount?: number;
  warrantyMonths?: number;
  tags?: string[];
};

export type ProductPage = {
  content: Product[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
};

export type QuoteLine = {
  productId: string;
  name: string;
  imageUrl?: string;
  unitPrice: number;
  mrp?: number;
  quantity: number;
  minOrderQty: number;
  stock: number;
  lineTotal: number;
  problem?: string | null;
};

export type Quote = {
  lines: QuoteLine[];
  priceType: 'RETAIL' | 'WHOLESALE';
  totalQuantity: number;
  subtotal: number;
  savings: number;
  deliveryFee: number;
  totalAmount: number;
  orderable: boolean;
};

export type Address = {
  addressId: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  defaultAddress: boolean;
};

export type AddressInput = Omit<Address, 'addressId'>;

export type OrderItem = {
  productId: string;
  name: string;
  imageUrl?: string;
  unitPrice: number;
  mrp?: number;
  quantity: number;
  lineTotal: number;
};

export type StatusEvent = { status: string; note?: string; at: unknown };

export type Order = {
  orderId: string;
  orderNumber: string;
  orderType: 'RETAIL' | 'WHOLESALE';
  businessName?: string;
  items: OrderItem[];
  totalQuantity: number;
  address: Address;
  subtotal: number;
  savings?: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: 'COD' | 'RAZORPAY';
  paymentStatus: string;
  status: string;
  statusHistory: StatusEvent[];
  createdAt: unknown;
};

export type CheckoutResponse = {
  order: Order;
  razorpayOrderId?: string;
  razorpayKeyId?: string;
  amountInPaise?: number;
  currency?: string;
};

export type DealerApplication = {
  applicationId: string;
  businessName: string;
  gstNumber?: string;
  phone: string;
  city: string;
  businessAddress: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNote?: string;
  createdAt: string;
};

export type ServiceBooking = {
  bookingId: string;
  ticketNumber: string;
  serviceType: string;
  productName: string;
  issueDescription?: string;
  preferredDate: string;
  timeSlot: string;
  address: Address;
  status: string;
  technicianName?: string;
  technicianPhone?: string;
  adminNote?: string;
  statusHistory: StatusEvent[];
  createdAt: string;
};

export type AppNotification = {
  notificationId: string;
  title: string;
  body: string;
  type: 'ORDER' | 'SERVICE' | 'DEALER' | 'PROMO';
  refId?: string;
  read: boolean;
  createdAt: string;
};
