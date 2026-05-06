'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Search, AlertTriangle, Package, ArrowUpDown, History } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useProducts, useStoreSettings, useStockLogs } from '@/hooks/use-local-storage'
import { useTablePagination } from '@/hooks/use-table-pagination'
import { TablePagination } from '@/components/admin/table-pagination'

export default function StockPage() {
  const { products, updateProduct } = useProducts()
  const { settings } = useStoreSettings()
  const { stockLogs, addStockLog } = useStockLogs()

  const [searchQuery, setSearchQuery] = useState('')
  const [stockFilter, setStockFilter] = useState<string>('all')
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [selectedVariant, setSelectedVariant] = useState<{
    productId: string
    variantId: string
    productName: string
    sku: string
    currentStock: number
  } | null>(null)
  const [stockChange, setStockChange] = useState('')
  const [stockReason, setStockReason] = useState('')

  // Get all variants with product info
  const allVariants = products.flatMap(product =>
    product.variants.map(variant => ({
      product,
      variant,
    }))
  )

  const filteredVariants = allVariants.filter(({ product, variant }) => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      variant.sku.toLowerCase().includes(searchQuery.toLowerCase())
    
    let matchesFilter = true
    if (stockFilter === 'low') {
      matchesFilter = variant.stock <= settings.lowStockThreshold && variant.stock > 0
    } else if (stockFilter === 'out') {
      matchesFilter = variant.stock === 0
    } else if (stockFilter === 'in') {
      matchesFilter = variant.stock > settings.lowStockThreshold
    }
    
    return matchesSearch && matchesFilter
  })

  const sortedStockLogs = [...stockLogs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  const {
    currentPage: inventoryPage,
    endItem: inventoryEndItem,
    paginatedItems: paginatedVariants,
    setCurrentPage: setInventoryPage,
    startItem: inventoryStartItem,
    totalItems: inventoryTotalItems,
    totalPages: inventoryTotalPages,
  } = useTablePagination(filteredVariants, {
    pageSize: 10,
    resetKey: `${searchQuery}|${stockFilter}`,
  })

  const {
    currentPage: historyPage,
    endItem: historyEndItem,
    paginatedItems: paginatedStockLogs,
    setCurrentPage: setHistoryPage,
    startItem: historyStartItem,
    totalItems: historyTotalItems,
    totalPages: historyTotalPages,
  } = useTablePagination(sortedStockLogs, {
    pageSize: 10,
    resetKey: sortedStockLogs.length,
  })

  const lowStockCount = allVariants.filter(({ variant }) => 
    variant.stock <= settings.lowStockThreshold && variant.stock > 0
  ).length

  const outOfStockCount = allVariants.filter(({ variant }) => variant.stock === 0).length

  const totalStockValue = products.reduce((sum, product) => {
    const productStock = product.variants.reduce((vSum, v) => vSum + v.stock, 0)
    return sum + (productStock * product.costPrice)
  }, 0)

  const handleStockUpdate = () => {
    if (!selectedVariant) return

    const change = parseInt(stockChange)
    if (isNaN(change)) {
      toast.error('Please enter a valid number')
      return
    }

    const newStock = selectedVariant.currentStock + change
    if (newStock < 0) {
      toast.error('Stock cannot be negative')
      return
    }

    const product = products.find(p => p.id === selectedVariant.productId)
    if (product) {
      const updatedVariants = product.variants.map(v =>
        v.id === selectedVariant.variantId ? { ...v, stock: newStock } : v
      )
      updateProduct(product.id, { variants: updatedVariants })

      // Add stock log
      addStockLog({
        id: `log-${Date.now()}`,
        productId: selectedVariant.productId,
        variantId: selectedVariant.variantId,
        sku: selectedVariant.sku,
        previousStock: selectedVariant.currentStock,
        newStock,
        change,
        reason: stockReason || 'Manual adjustment',
        createdAt: new Date().toISOString(),
      })

      toast.success(`Stock updated: ${selectedVariant.currentStock} → ${newStock}`)
    }

    setIsUpdateDialogOpen(false)
    setSelectedVariant(null)
    setStockChange('')
    setStockReason('')
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-LK', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Variants</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{allVariants.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-orange-500">{lowStockCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-destructive">{outOfStockCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Stock Value</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{formatPrice(totalStockValue)}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="inventory">
        <TabsList>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="history">Stock History</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
                <div className="relative w-full sm:flex-1 sm:max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by product or SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={stockFilter} onValueChange={setStockFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Stock status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stock</SelectItem>
                    <SelectItem value="in">In Stock</SelectItem>
                    <SelectItem value="low">Low Stock</SelectItem>
                    <SelectItem value="out">Out of Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Image</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Variant</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-24">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedVariants.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          No variants found
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedVariants.map(({ product, variant }) => {
                        const isLowStock = variant.stock <= settings.lowStockThreshold && variant.stock > 0
                        const isOutOfStock = variant.stock === 0
                        return (
                          <TableRow key={`${product.id}-${variant.id}`}>
                          <TableCell>
                            <div className="relative h-10 w-10 overflow-hidden rounded-md">
                              <Image
                                src={product.images[0] || '/placeholder.svg'}
                                alt={product.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium line-clamp-1">{product.name}</p>
                          </TableCell>
                          <TableCell>
                            <code className="text-sm">{variant.sku}</code>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div
                                className="h-4 w-4 rounded-full border"
                                style={{ backgroundColor: variant.colorCode }}
                              />
                              <span className="text-sm">{variant.size} / {variant.color}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{variant.stock}</span>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={isOutOfStock ? 'destructive' : isLowStock ? 'secondary' : 'outline'}
                            >
                              {isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'In Stock'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedVariant({
                                  productId: product.id,
                                  variantId: variant.id,
                                  productName: product.name,
                                  sku: variant.sku,
                                  currentStock: variant.stock,
                                })
                                setIsUpdateDialogOpen(true)
                              }}
                            >
                              <ArrowUpDown className="h-4 w-4" />
                            </Button>
                          </TableCell>
                          </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
              <TablePagination
                currentPage={inventoryPage}
                totalPages={inventoryTotalPages}
                totalItems={inventoryTotalItems}
                startItem={inventoryStartItem}
                endItem={inventoryEndItem}
                onPageChange={setInventoryPage}
                className="px-6"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Stock Change History</CardTitle>
              <CardDescription>Recent stock adjustments and changes</CardDescription>
            </CardHeader>
            <CardContent>
              {stockLogs.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  <History className="mx-auto h-8 w-8 mb-2" />
                  <p>No stock history yet</p>
                </div>
              ) : (
                <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Previous</TableHead>
                      <TableHead>Change</TableHead>
                      <TableHead>New</TableHead>
                      <TableHead>Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedStockLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-sm">
                            {formatDate(log.createdAt)}
                          </TableCell>
                          <TableCell>
                            <code className="text-sm">{log.sku}</code>
                          </TableCell>
                          <TableCell>{log.previousStock}</TableCell>
                          <TableCell>
                            <Badge variant={log.change > 0 ? 'default' : 'destructive'}>
                              {log.change > 0 ? '+' : ''}{log.change}
                            </Badge>
                          </TableCell>
                          <TableCell>{log.newStock}</TableCell>
                          <TableCell className="text-muted-foreground">{log.reason}</TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
                <TablePagination
                  currentPage={historyPage}
                  totalPages={historyTotalPages}
                  totalItems={historyTotalItems}
                  startItem={historyStartItem}
                  endItem={historyEndItem}
                  onPageChange={setHistoryPage}
                  className="mt-6"
                />
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Update Stock Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Stock</DialogTitle>
            <DialogDescription>
              Adjust stock for {selectedVariant?.productName} ({selectedVariant?.sku})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground">Current Stock</p>
              <p className="text-3xl font-bold">{selectedVariant?.currentStock}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stockChange">Stock Change (+ or -)</Label>
              <Input
                id="stockChange"
                type="number"
                value={stockChange}
                onChange={(e) => setStockChange(e.target.value)}
                placeholder="e.g., +10 or -5"
              />
              <p className="text-sm text-muted-foreground">
                Enter a positive number to add stock, negative to remove
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                value={stockReason}
                onChange={(e) => setStockReason(e.target.value)}
                placeholder="e.g., Restock from supplier, Sold offline, Damaged items..."
                rows={2}
              />
            </div>

            {stockChange && !isNaN(parseInt(stockChange)) && (
              <div className="rounded-lg border p-4 text-center">
                <p className="text-sm text-muted-foreground">New Stock Level</p>
                <p className="text-xl font-bold">
                  {Math.max(0, (selectedVariant?.currentStock || 0) + parseInt(stockChange))}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleStockUpdate}>
              Update Stock
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
