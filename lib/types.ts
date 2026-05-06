// Category Types
export interface Category {
  id: string
  name: string
  slug: string
  parentId: string | null
  description?: string
  image?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// Product Attribute Types
export type Gender = 'men' | 'women' | 'kids' | 'unisex'
export type ProductType = 'casual' | 'formal' | 'party' | 'traditional' | 'sportswear'
export type Fabric = 'cotton' | 'silk' | 'linen' | 'denim' | 'polyester' | 'wool' | 'chiffon' | 'velvet'
export type SleeveType = 'full' | 'half' | 'sleeveless' | 'three-quarter'
export type NeckType = 'round' | 'v-neck' | 'collar' | 'boat' | 'square' | 'mandarin'
export type Pattern = 'plain' | 'printed' | 'checked' | 'striped' | 'floral' | 'embroidered'
export type Occasion = 'casual' | 'office' | 'party' | 'wedding' | 'festival' | 'daily'
export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'XXXL'
export type Fit = 'slim' | 'regular' | 'loose'

// Product Variant
export interface ProductVariant {
  id: string
  sku: string
  size: Size
  color: string
  colorCode: string
  fit: Fit
  stock: number
  priceVariation?: number // Additional price for this variant
}

// Product Tags
export type ProductTag = 'new-arrival' | 'best-seller' | 'trending' | 'discount'

// Product
export interface Product {
  id: string
  name: string
  slug: string
  description: string
  categoryId: string
  subcategoryId?: string
  gender: Gender
  productType: ProductType
  fabric: Fabric
  sleeveType?: SleeveType
  neckType?: NeckType
  pattern: Pattern
  occasion: Occasion
  sellingPrice: number // LKR
  discountPrice?: number // LKR
  costPrice: number // LKR for profit tracking
  images: string[]
  variants: ProductVariant[]
  tags: ProductTag[]
  isActive: boolean
  viewCount: number
  createdAt: string
  updatedAt: string
}

// Order Types
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'delivered' | 'cancelled'
export type OrderSource = 'whatsapp' | 'phone' | 'email'

export interface OrderItem {
  productId: string
  productName: string
  variantId?: string
  variantSku: string
  sku?: string
  size?: Size
  color?: string
  fit?: Fit
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface Order {
  id: string
  orderNumber?: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  customerAddress?: string
  items: OrderItem[]
  subtotal: number
  discount: number
  total: number
  status: OrderStatus
  source: OrderSource
  notes?: string
  createdAt: string
  updatedAt: string
}

// Sale Record (converted from completed orders)
export interface Sale {
  id: string
  orderId: string
  orderNumber: string
  customerName: string
  items: OrderItem[]
  subtotal: number
  total: number
  costTotal: number // Total cost price for profit calculation
  profit: number
  saleDate: string
  createdAt: string
}

// Alias for Sales Record
export type SalesRecord = Sale

// Customer
export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  address?: string
  notes?: string
  totalOrders: number
  totalSpent: number
  lastOrderDate?: string
  createdAt: string
  updatedAt?: string
}

// Stock Log
export interface StockLog {
  id: string
  productId: string
  variantId: string
  sku: string
  previousStock: number
  newStock: number
  change: number
  reason: string
  createdAt: string
}

// Store Settings
export interface StoreSettings {
  storeName: string
  storeDescription: string
  phone: string
  whatsapp: string
  email: string
  address: string
  currency: string
  lowStockThreshold: number
  logoUrl?: string
  socialLinks: {
    facebook?: string
    instagram?: string
    twitter?: string
  }
}

// Inquiry Types
export type InquiryStatus = 'new' | 'in-progress' | 'resolved' | 'closed'

export interface Inquiry {
  id: string
  name: string
  email: string
  phone?: string
  subject: string
  message: string
  status: InquiryStatus
  response?: string
  respondedAt?: string
  createdAt: string
}

// Dashboard Stats
export interface DashboardStats {
  totalProducts: number
  totalOrders: number
  pendingOrders: number
  totalRevenue: number
  todayRevenue: number
  monthlyRevenue: number
  lowStockProducts: number
  totalCustomers: number
}
