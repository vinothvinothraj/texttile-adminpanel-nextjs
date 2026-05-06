'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Plus, Search, Edit, Trash2, Eye, EyeOff, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import { useProducts, useCategories, useStoreSettings } from '@/hooks/use-local-storage'
import { useTablePagination } from '@/hooks/use-table-pagination'
import { TablePagination } from '@/components/admin/table-pagination'
import type { Product, ProductTag, ProductType, Fabric, SleeveType, NeckType, Pattern, Occasion, Gender, Size, Fit } from '@/lib/types'

const productTypes: ProductType[] = ['casual', 'formal', 'party', 'traditional', 'sportswear']
const fabrics: Fabric[] = ['cotton', 'silk', 'linen', 'denim', 'polyester', 'wool', 'chiffon', 'velvet']
const sleeveTypes: SleeveType[] = ['full', 'half', 'sleeveless', 'three-quarter']
const neckTypes: NeckType[] = ['round', 'v-neck', 'collar', 'boat', 'square', 'mandarin']
const patterns: Pattern[] = ['plain', 'printed', 'checked', 'striped', 'floral', 'embroidered']
const occasions: Occasion[] = ['casual', 'office', 'party', 'wedding', 'festival', 'daily']
const genders: Gender[] = ['men', 'women', 'kids', 'unisex']
const tags: ProductTag[] = ['new-arrival', 'best-seller', 'trending', 'discount']

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct } = useProducts()
  const { categories, getMainCategories, getSubcategories } = useCategories()
  const { settings } = useStoreSettings()

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)

  const mainCategories = getMainCategories()

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    categoryId: '',
    subcategoryId: '',
    gender: 'men' as Gender,
    productType: 'casual' as ProductType,
    fabric: 'cotton' as Fabric,
    sleeveType: '' as SleeveType | '',
    neckType: '' as NeckType | '',
    pattern: 'plain' as Pattern,
    occasion: 'casual' as Occasion,
    sellingPrice: '',
    discountPrice: '',
    costPrice: '',
    images: [''],
    tags: [] as ProductTag[],
    isActive: true,
  })

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      categoryId: '',
      subcategoryId: '',
      gender: 'men',
      productType: 'casual',
      fabric: 'cotton',
      sleeveType: '',
      neckType: '',
      pattern: 'plain',
      occasion: 'casual',
      sellingPrice: '',
      discountPrice: '',
      costPrice: '',
      images: [''],
      tags: [],
      isActive: true,
    })
    setEditingProduct(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId || '',
      gender: product.gender,
      productType: product.productType,
      fabric: product.fabric,
      sleeveType: product.sleeveType || '',
      neckType: product.neckType || '',
      pattern: product.pattern,
      occasion: product.occasion,
      sellingPrice: product.sellingPrice.toString(),
      discountPrice: product.discountPrice?.toString() || '',
      costPrice: product.costPrice.toString(),
      images: product.images.length > 0 ? product.images : [''],
      tags: product.tags,
      isActive: product.isActive,
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    const now = new Date().toISOString()

    const productData: Omit<Product, 'id' | 'variants'> = {
      name: formData.name,
      slug,
      description: formData.description,
      categoryId: formData.categoryId,
      subcategoryId: formData.subcategoryId || undefined,
      gender: formData.gender,
      productType: formData.productType,
      fabric: formData.fabric,
      sleeveType: formData.sleeveType || undefined,
      neckType: formData.neckType || undefined,
      pattern: formData.pattern,
      occasion: formData.occasion,
      sellingPrice: parseFloat(formData.sellingPrice),
      discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : undefined,
      costPrice: parseFloat(formData.costPrice),
      images: formData.images.filter(img => img.trim()),
      tags: formData.tags,
      isActive: formData.isActive,
      viewCount: editingProduct?.viewCount || 0,
      createdAt: editingProduct?.createdAt || now,
      updatedAt: now,
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, productData)
      toast.success('Product updated successfully')
    } else {
      const newProduct: Product = {
        ...productData,
        id: `prod-${Date.now()}`,
        variants: [],
      }
      addProduct(newProduct)
      toast.success('Product created successfully')
    }

    setIsDialogOpen(false)
    resetForm()
  }

  const handleDelete = () => {
    if (deletingProduct) {
      deleteProduct(deletingProduct.id)
      toast.success('Product deleted successfully')
      setIsDeleteDialogOpen(false)
      setDeletingProduct(null)
    }
  }

  const toggleProductStatus = (product: Product) => {
    updateProduct(product.id, { isActive: !product.isActive })
    toast.success(`Product ${product.isActive ? 'disabled' : 'enabled'}`)
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || product.categoryId === categoryFilter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && product.isActive) ||
      (statusFilter === 'inactive' && !product.isActive)
    return matchesSearch && matchesCategory && matchesStatus
  })

  const {
    currentPage,
    endItem,
    paginatedItems: paginatedProducts,
    setCurrentPage,
    startItem,
    totalItems,
    totalPages,
  } = useTablePagination(filteredProducts, {
    pageSize: 10,
    resetKey: `${searchQuery}|${categoryFilter}|${statusFilter}`,
  })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const getCategoryName = (id: string) => categories.find(c => c.id === id)?.name || ''

  const getTotalStock = (product: Product) => product.variants.reduce((sum, v) => sum + v.stock, 0)

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-end">
            <div className="relative w-full xl:flex-1 xl:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={openCreateDialog} className="gap-2 xl:shrink-0">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Image</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead className="hidden lg:table-cell">Type</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="hidden sm:table-cell">Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      No products found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedProducts.map((product) => {
                    const totalStock = getTotalStock(product)
                    const isLowStock = product.variants.some(v => v.stock <= settings.lowStockThreshold && v.stock > 0)
                    return (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="relative h-12 w-12 overflow-hidden rounded-md">
                            <Image
                              src={product.images[0] || '/placeholder.svg'}
                              alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium line-clamp-1">{product.name}</p>
                          <p className="text-sm text-muted-foreground capitalize">{product.fabric}</p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {getCategoryName(product.categoryId)}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell capitalize">
                        {product.productType}
                      </TableCell>
                      <TableCell>
                        <div>
                          {product.discountPrice ? (
                            <>
                              <p className="font-medium">{formatPrice(product.discountPrice)}</p>
                              <p className="text-sm text-muted-foreground line-through">{formatPrice(product.sellingPrice)}</p>
                            </>
                          ) : (
                            <p className="font-medium">{formatPrice(product.sellingPrice)}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant={totalStock === 0 ? 'destructive' : isLowStock ? 'secondary' : 'outline'}>
                          {totalStock}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={product.isActive ? 'default' : 'secondary'}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(product)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleProductStatus(product)}>
                              {product.isActive ? (
                                <>
                                  <EyeOff className="mr-2 h-4 w-4" />
                                  Disable
                                </>
                              ) : (
                                <>
                                  <Eye className="mr-2 h-4 w-4" />
                                  Enable
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setDeletingProduct(product)
                                setIsDeleteDialogOpen(true)
                              }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                      </TableRow>
                    )
                  })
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
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
            <DialogDescription>
              {editingProduct ? 'Update product details' : 'Create a new product for your store'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Category *</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value, subcategoryId: '' })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {mainCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Subcategory</Label>
                <Select
                  value={formData.subcategoryId}
                  onValueChange={(value) => setFormData({ ...formData, subcategoryId: value })}
                  disabled={!formData.categoryId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    {getSubcategories(formData.categoryId).map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Gender *</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value: Gender) => setFormData({ ...formData, gender: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {genders.map((g) => (
                      <SelectItem key={g} value={g} className="capitalize">{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Product Type *</Label>
                <Select
                  value={formData.productType}
                  onValueChange={(value: ProductType) => setFormData({ ...formData, productType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {productTypes.map((t) => (
                      <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Fabric *</Label>
                <Select
                  value={formData.fabric}
                  onValueChange={(value: Fabric) => setFormData({ ...formData, fabric: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fabrics.map((f) => (
                      <SelectItem key={f} value={f} className="capitalize">{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Pattern *</Label>
                <Select
                  value={formData.pattern}
                  onValueChange={(value: Pattern) => setFormData({ ...formData, pattern: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {patterns.map((p) => (
                      <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Sleeve Type</Label>
                <Select
                  value={formData.sleeveType}
                  onValueChange={(value: SleeveType) => setFormData({ ...formData, sleeveType: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Optional" />
                  </SelectTrigger>
                  <SelectContent>
                    {sleeveTypes.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Neck Type</Label>
                <Select
                  value={formData.neckType}
                  onValueChange={(value: NeckType) => setFormData({ ...formData, neckType: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Optional" />
                  </SelectTrigger>
                  <SelectContent>
                    {neckTypes.map((n) => (
                      <SelectItem key={n} value={n} className="capitalize">{n}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Occasion *</Label>
                <Select
                  value={formData.occasion}
                  onValueChange={(value: Occasion) => setFormData({ ...formData, occasion: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {occasions.map((o) => (
                      <SelectItem key={o} value={o} className="capitalize">{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sellingPrice">Selling Price (LKR) *</Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  min="0"
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountPrice">Discount Price (LKR)</Label>
                <Input
                  id="discountPrice"
                  type="number"
                  min="0"
                  value={formData.discountPrice}
                  onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="costPrice">Cost Price (LKR) *</Label>
                <Input
                  id="costPrice"
                  type="number"
                  min="0"
                  value={formData.costPrice}
                  onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label>Image URLs</Label>
                {formData.images.map((img, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={img}
                      onChange={(e) => {
                        const newImages = [...formData.images]
                        newImages[index] = e.target.value
                        setFormData({ ...formData, images: newImages })
                      }}
                      placeholder="https://..."
                    />
                    {index === formData.images.length - 1 ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setFormData({ ...formData, images: [...formData.images, ''] })}
                      >
                        Add
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const newImages = formData.images.filter((_, i) => i !== index)
                          setFormData({ ...formData, images: newImages })
                        }}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-4">
                  {tags.map((tag) => (
                    <div key={tag} className="flex items-center gap-2">
                      <Checkbox
                        id={tag}
                        checked={formData.tags.includes(tag)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData({ ...formData, tags: [...formData.tags, tag] })
                          } else {
                            setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) })
                          }
                        }}
                      />
                      <Label htmlFor={tag} className="capitalize cursor-pointer">
                        {tag.replace('-', ' ')}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:col-span-2">
                <Checkbox
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: !!checked })}
                />
                <Label htmlFor="isActive" className="cursor-pointer">Product is active and visible</Label>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingProduct ? 'Update Product' : 'Create Product'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{deletingProduct?.name}&quot;? This action cannot be undone.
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
