export type Address = {
  addressId?: string
  label?: string
  fullName: string
  phone: string
  line1: string
  line2?: string
  landmark?: string
  city: string
  state: string
  pincode: string
  latitude?: number
  longitude?: number
}

export type OrderItem = {
  productId: string
  name: string
  imageUrl?: string
  category?: string
  unitPrice: number
  mrp?: number
  quantity: number
  lineTotal: number
}

export type StatusEvent = { status: string; note?: string; at: unknown }

export type Order = {
  id: string
  orderNumber: string
  userId: string
  userName: string
  userEmail: string
  userPhone?: string
  orderType: 'RETAIL' | 'WHOLESALE'
  businessName?: string
  items: OrderItem[]
  totalQuantity: number
  address: Address
  subtotal: number
  savings?: number
  deliveryFee: number
  totalAmount: number
  paymentMethod: 'COD' | 'RAZORPAY'
  paymentStatus: string
  razorpayPaymentId?: string
  status: string
  statusHistory: StatusEvent[]
  notes?: string
  createdAt: unknown
}

export type DealerApplication = {
  id: string
  userId: string
  name: string
  email: string
  phone: string
  businessName: string
  gstNumber?: string
  city: string
  businessAddress: string
  yearsInBusiness?: string
  message?: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  adminNote?: string
  createdAt: unknown
  reviewedAt?: unknown
}

export type ServiceBooking = {
  id: string
  ticketNumber: string
  userId: string
  userName: string
  userEmail: string
  phone: string
  serviceType: string
  productName: string
  issueDescription?: string
  preferredDate: string
  timeSlot: string
  address: Address
  status: string
  technicianName?: string
  technicianPhone?: string
  adminNote?: string
  createdAt: unknown
}

export type Product = {
  productId: string
  name: string
  category: string
  brand?: string
  shortDescription?: string
  description: string
  features?: string[]
  specs?: Record<string, string>
  mrp: number
  retailPrice: number
  dealerPrice: number
  dealerMinQty?: number
  stock: number
  imageUrl?: string | null
  images?: string[]
  rating?: number
  reviewCount?: number
  warrantyMonths?: number
  tags?: string[]
  active: boolean
}

export type UserProfile = {
  uid: string
  name: string
  email: string
  phone?: string
  role: 'CUSTOMER' | 'DEALER' | 'ADMIN'
  dealerStatus?: string
  businessName?: string
  createdAt?: string
  registered: boolean
}

export type Analytics = {
  totalOrders: number
  totalRevenue: number
  retailRevenue: number
  wholesaleRevenue: number
  todayOrders: number
  ordersByStatus: Record<string, number>
  totalProducts: number
  lowStockProducts: number
  customers: number
  dealers: number
  pendingDealerApplications: number
  openServiceTickets: number
  revenueLast7Days: { date: string; revenue: number }[]
}
