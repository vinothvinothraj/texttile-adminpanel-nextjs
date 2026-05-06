'use client'

import { useState, useEffect, useCallback } from 'react'
import type { 
  Product, 
  Category, 
  Order, 
  Sale, 
  Customer, 
  StockLog, 
  StoreSettings 
} from '@/lib/types'
import { initialProducts, initialCategories, defaultStoreSettings } from '@/lib/data'
import { initialCustomers, initialInquiries, initialOrders, initialSales } from '@/lib/admin-seed'

// Simple generic useLocalStorage hook for component use
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
    }
  }, [key])

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      setStoredValue(prev => {
        const valueToStore = value instanceof Function ? value(prev) : value
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore))
        }
        return valueToStore
      })
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }, [key])

  return [isClient ? storedValue : initialValue, setValue]
}

// Storage keys
const STORAGE_KEYS = {
  PRODUCTS: 'textile_products',
  CATEGORIES: 'textile_categories',
  ORDERS: 'textile_orders',
  SALES: 'textile_sales',
  CUSTOMERS: 'textile_customers',
  STOCK_LOGS: 'textile_stock_logs',
  INQUIRIES: 'textile_inquiries',
  SETTINGS: 'textile_settings',
  INITIALIZED: 'textile_initialized',
} as const

// Generic localStorage hook
function useLocalStorageState<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
    }
  }, [key])

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }, [key, storedValue])

  return [isClient ? storedValue : initialValue, setValue]
}

// Initialize data on first load
function initializeData() {
  if (typeof window === 'undefined') return

  const initialized = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED)
  if (!initialized) {
    window.localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(initialProducts))
    window.localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(initialCategories))
    window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(initialOrders))
    window.localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(initialSales))
    window.localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(initialCustomers))
    window.localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(initialInquiries))
    window.localStorage.setItem(STORAGE_KEYS.STOCK_LOGS, JSON.stringify([]))
    window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultStoreSettings))
    window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true')
    return
  }

  const seedIfEmpty = <T,>(key: string, seed: T[]) => {
    const current = window.localStorage.getItem(key)
    if (!current) {
      window.localStorage.setItem(key, JSON.stringify(seed))
      return
    }

    try {
      const parsed = JSON.parse(current)
      if (Array.isArray(parsed) && parsed.length === 0 && seed.length > 0) {
        window.localStorage.setItem(key, JSON.stringify(seed))
      }
    } catch {
      window.localStorage.setItem(key, JSON.stringify(seed))
    }
  }

  seedIfEmpty(STORAGE_KEYS.ORDERS, initialOrders)
  seedIfEmpty(STORAGE_KEYS.SALES, initialSales)
  seedIfEmpty(STORAGE_KEYS.CUSTOMERS, initialCustomers)
  seedIfEmpty(STORAGE_KEYS.INQUIRIES, initialInquiries)
}

// Products Hook
export function useProducts() {
  useEffect(() => { initializeData() }, [])
  const [products, setProducts] = useLocalStorageState<Product[]>(STORAGE_KEYS.PRODUCTS, initialProducts)

  const addProduct = useCallback((product: Product) => {
    setProducts(prev => [...prev, product])
  }, [setProducts])

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
  }, [setProducts])

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id))
  }, [setProducts])

  const getProduct = useCallback((id: string) => {
    return products.find(p => p.id === id)
  }, [products])

  const getProductBySlug = useCallback((slug: string) => {
    return products.find(p => p.slug === slug)
  }, [products])

  return { products, addProduct, updateProduct, deleteProduct, getProduct, getProductBySlug, setProducts }
}

// Categories Hook
export function useCategories() {
  useEffect(() => { initializeData() }, [])
  const [categories, setCategories] = useLocalStorageState<Category[]>(STORAGE_KEYS.CATEGORIES, initialCategories)

  const addCategory = useCallback((category: Category) => {
    setCategories(prev => [...prev, category])
  }, [setCategories])

  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c))
  }, [setCategories])

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id))
  }, [setCategories])

  const getCategory = useCallback((id: string) => {
    return categories.find(c => c.id === id)
  }, [categories])

  const getMainCategories = useCallback(() => {
    return categories.filter(c => c.parentId === null)
  }, [categories])

  const getSubcategories = useCallback((parentId: string) => {
    return categories.filter(c => c.parentId === parentId)
  }, [categories])

  return { categories, addCategory, updateCategory, deleteCategory, getCategory, getMainCategories, getSubcategories, setCategories }
}

// Orders Hook
export function useOrders() {
  useEffect(() => { initializeData() }, [])
  const [orders, setOrders] = useLocalStorageState<Order[]>(STORAGE_KEYS.ORDERS, initialOrders)

  const addOrder = useCallback((order: Order) => {
    setOrders(prev => [...prev, order])
  }, [setOrders])

  const updateOrder = useCallback((id: string, updates: Partial<Order>) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o))
  }, [setOrders])

  const deleteOrder = useCallback((id: string) => {
    setOrders(prev => prev.filter(o => o.id !== id))
  }, [setOrders])

  const getOrder = useCallback((id: string) => {
    return orders.find(o => o.id === id)
  }, [orders])

  const generateOrderNumber = useCallback(() => {
    const prefix = 'ORD'
    const timestamp = Date.now().toString(36).toUpperCase()
    const random = Math.random().toString(36).substring(2, 5).toUpperCase()
    return `${prefix}-${timestamp}-${random}`
  }, [])

  return { orders, addOrder, updateOrder, deleteOrder, getOrder, generateOrderNumber, setOrders }
}

// Sales Hook
export function useSales() {
  useEffect(() => { initializeData() }, [])
  const [sales, setSales] = useLocalStorageState<Sale[]>(STORAGE_KEYS.SALES, initialSales)

  const addSale = useCallback((sale: Sale) => {
    setSales(prev => [...prev, sale])
  }, [setSales])

  const getSalesByDateRange = useCallback((startDate: Date, endDate: Date) => {
    return sales.filter(s => {
      const saleDate = new Date(s.saleDate)
      return saleDate >= startDate && saleDate <= endDate
    })
  }, [sales])

  const getTodaySales = useCallback(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    return getSalesByDateRange(today, tomorrow)
  }, [getSalesByDateRange])

  const getMonthSales = useCallback(() => {
    const now = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return getSalesByDateRange(firstDay, lastDay)
  }, [getSalesByDateRange])

  return { sales, addSale, getSalesByDateRange, getTodaySales, getMonthSales, setSales }
}

// Customers Hook
export function useCustomers() {
  useEffect(() => { initializeData() }, [])
  const [customers, setCustomers] = useLocalStorageState<Customer[]>(STORAGE_KEYS.CUSTOMERS, initialCustomers)

  const addCustomer = useCallback((customer: Customer) => {
    setCustomers(prev => [...prev, customer])
  }, [setCustomers])

  const updateCustomer = useCallback((id: string, updates: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c))
  }, [setCustomers])

  const deleteCustomer = useCallback((id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id))
  }, [setCustomers])

  const getCustomer = useCallback((id: string) => {
    return customers.find(c => c.id === id)
  }, [customers])

  const getCustomerByPhone = useCallback((phone: string) => {
    return customers.find(c => c.phone === phone)
  }, [customers])

  return { customers, addCustomer, updateCustomer, deleteCustomer, getCustomer, getCustomerByPhone, setCustomers }
}

// Stock Logs Hook
export function useStockLogs() {
  useEffect(() => { initializeData() }, [])
  const [stockLogs, setStockLogs] = useLocalStorageState<StockLog[]>(STORAGE_KEYS.STOCK_LOGS, [])

  const addStockLog = useCallback((log: StockLog) => {
    setStockLogs(prev => [...prev, log])
  }, [setStockLogs])

  const getLogsByProduct = useCallback((productId: string) => {
    return stockLogs.filter(l => l.productId === productId)
  }, [stockLogs])

  const getLogsByVariant = useCallback((variantId: string) => {
    return stockLogs.filter(l => l.variantId === variantId)
  }, [stockLogs])

  return { stockLogs, addStockLog, getLogsByProduct, getLogsByVariant, setStockLogs }
}

// Store Settings Hook
export function useStoreSettings() {
  useEffect(() => { initializeData() }, [])
  const [settings, setSettings] = useLocalStorageState<StoreSettings>(STORAGE_KEYS.SETTINGS, defaultStoreSettings)

  const updateSettings = useCallback((updates: Partial<StoreSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }))
  }, [setSettings])

  return { settings, updateSettings }
}

// Dashboard Stats Hook
export function useDashboardStats() {
  const { products } = useProducts()
  const { orders } = useOrders()
  const { sales, getTodaySales, getMonthSales } = useSales()
  const { customers } = useCustomers()
  const { settings } = useStoreSettings()

  const stats = {
    totalProducts: products.filter(p => p.isActive).length,
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    totalRevenue: sales.reduce((sum, s) => sum + s.total, 0),
    todayRevenue: getTodaySales().reduce((sum, s) => sum + s.total, 0),
    monthlyRevenue: getMonthSales().reduce((sum, s) => sum + s.total, 0),
    lowStockProducts: products.filter(p => 
      p.variants.some(v => v.stock <= settings.lowStockThreshold)
    ).length,
    totalCustomers: customers.length,
  }

  return stats
}
