'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Plus, Search, Edit, Trash2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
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
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useProducts, useStoreSettings, useStockLogs } from '@/hooks/use-local-storage'
import { useTablePagination } from '@/hooks/use-table-pagination'
import { TablePagination } from '@/components/admin/table-pagination'
import type { ProductVariant, Size, Fit } from '@/lib/types'

const sizes: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']
const fits: Fit[] = ['slim', 'regular', 'loose']

export default function VariantsPage() {
  const { products, updateProduct } = useProducts()
  const { settings } = useStoreSettings()
  const { addStockLog } = useStockLogs()

  const [searchQuery, setSearchQuery] = useState('')
  const [productFilter, setProductFilter] = useState<string>('all')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [editingVariant, setEditingVariant] = useState<{ productId: string; variant: ProductVariant } | null>(null)
  const [deletingVariant, setDeletingVariant] = useState<{ productId: string; variant: ProductVariant } | null>(null)

  const [formData, setFormData] = useState({
    sku: '',
    size: 'M' as Size,
    color: '',
    colorCode: '#000000',
    fit: 'regular' as Fit,
    stock: '',
    priceVariation: '',
  })

  const resetForm = () => {
    setFormData({
      sku: '',
      size: 'M',
      color: '',
      colorCode: '#000000',
      fit: 'regular',
      stock: '',
      priceVariation: '',
    })
    setEditingVariant(null)
    setSelectedProduct('')
  }

  const openCreateDialog = (productId?: string) => {
    resetForm()
    if (productId) setSelectedProduct(productId)
    setIsDialogOpen(true)
  }

  const openEditDialog = (productId: string, variant: ProductVariant) => {
    setEditingVariant({ productId, variant })
    setSelectedProduct(productId)
    setFormData({
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      colorCode: variant.colorCode,
      fit: variant.fit,
      stock: variant.stock.toString(),
      priceVariation: variant.priceVariation?.toString() || '',
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const product = products.find(p => p.id === selectedProduct)
    if (!product) {
      toast.error('Please select a product')
      return
    }

    const variantData: ProductVariant = {
      id: editingVariant?.variant.id || `v-${Date.now()}`,
      sku: formData.sku,
      size: formData.size,
      color: formData.color,
      colorCode: formData.colorCode,
      fit: formData.fit,
      stock: parseInt(formData.stock),
      priceVariation: formData.priceVariation ? parseFloat(formData.priceVariation) : undefined,
    }

    if (editingVariant) {
      // Update existing variant
      const updatedVariants = product.variants.map(v =>
        v.id === editingVariant.variant.id ? variantData : v
      )
      updateProduct(product.id, { variants: updatedVariants })
      
      // Log stock change if different
      if (editingVariant.variant.stock !== variantData.stock) {
        addStockLog({
          id: `log-${Date.now()}`,
          productId: product.id,
          variantId: variantData.id,
          sku: variantData.sku,
          previousStock: editingVariant.variant.stock,
          newStock: variantData.stock,
          change: variantData.stock - editingVariant.variant.stock,
          reason: 'Manual update',
          createdAt: new Date().toISOString(),
        })
      }
      
      toast.success('Variant updated successfully')
    } else {
      // Add new variant
      const updatedVariants = [...product.variants, variantData]
      updateProduct(product.id, { variants: updatedVariants })
      toast.success('Variant created successfully')
    }

    setIsDialogOpen(false)
    resetForm()
  }

  const handleDelete = () => {
    if (deletingVariant) {
      const product = products.find(p => p.id === deletingVariant.productId)
      if (product) {
        const updatedVariants = product.variants.filter(v => v.id !== deletingVariant.variant.id)
        updateProduct(product.id, { variants: updatedVariants })
        toast.success('Variant deleted successfully')
      }
      setIsDeleteDialogOpen(false)
      setDeletingVariant(null)
    }
  }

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
      variant.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      variant.color.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesProduct = productFilter === 'all' || product.id === productFilter
    return matchesSearch && matchesProduct
  })

  const {
    currentPage,
    endItem,
    paginatedItems: paginatedVariants,
    setCurrentPage,
    startItem,
    totalItems,
    totalPages,
  } = useTablePagination(filteredVariants, {
    pageSize: 10,
    resetKey: `${searchQuery}|${productFilter}`,
  })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-end">
            <div className="relative w-full xl:flex-1 xl:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by product, SKU, or color..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={productFilter} onValueChange={setProductFilter}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Filter by product" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => openCreateDialog()} className="gap-2 xl:shrink-0">
              <Plus className="h-4 w-4" />
              Add Variant
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Image</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Color</TableHead>
                  <TableHead className="hidden md:table-cell">Fit</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead className="hidden lg:table-cell">Price Var.</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVariants.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      No variants found
                    </TableCell>
                  </TableRow>
                ) : (
                paginatedVariants.map(({ product, variant }) => (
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
                      <Badge variant="outline">{variant.size}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-5 w-5 rounded-full border"
                          style={{ backgroundColor: variant.colorCode }}
                        />
                        <span className="text-sm">{variant.color}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell capitalize">
                      {variant.fit}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          variant.stock === 0 ? 'destructive' : 
                          variant.stock <= settings.lowStockThreshold ? 'secondary' : 
                          'outline'
                        }
                      >
                        {variant.stock}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {variant.priceVariation ? formatPrice(variant.priceVariation) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(product.id, variant)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeletingVariant({ productId: product.id, variant })
                            setIsDeleteDialogOpen(true)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            startItem={startItem}
            endItem={endItem}
            onPageChange={setCurrentPage}
            className="px-6"
          />
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingVariant ? 'Edit Variant' : 'Add New Variant'}</DialogTitle>
            <DialogDescription>
              {editingVariant ? 'Update variant details' : 'Create a new variant for a product'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Product *</Label>
              <Select
                value={selectedProduct}
                onValueChange={setSelectedProduct}
                disabled={!!editingVariant}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                  placeholder="e.g., PROD-BLU-M-SL"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Size *</Label>
                <Select
                  value={formData.size}
                  onValueChange={(value: Size) => setFormData({ ...formData, size: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sizes.map((size) => (
                      <SelectItem key={size} value={size}>{size}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="color">Color Name *</Label>
                <Input
                  id="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="e.g., Navy Blue"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="colorCode">Color Code *</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={formData.colorCode}
                    onChange={(e) => setFormData({ ...formData, colorCode: e.target.value })}
                    className="w-14 p-1 h-10"
                  />
                  <Input
                    id="colorCode"
                    value={formData.colorCode}
                    onChange={(e) => setFormData({ ...formData, colorCode: e.target.value })}
                    placeholder="#000000"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Fit *</Label>
                <Select
                  value={formData.fit}
                  onValueChange={(value: Fit) => setFormData({ ...formData, fit: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fits.map((fit) => (
                      <SelectItem key={fit} value={fit} className="capitalize">{fit}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">Stock Quantity *</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="priceVariation">Price Variation (LKR)</Label>
                <Input
                  id="priceVariation"
                  type="number"
                  min="0"
                  value={formData.priceVariation}
                  onChange={(e) => setFormData({ ...formData, priceVariation: e.target.value })}
                  placeholder="Additional price for this variant"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingVariant ? 'Update Variant' : 'Create Variant'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Variant</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete variant &quot;{deletingVariant?.variant.sku}&quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
