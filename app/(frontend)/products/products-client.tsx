'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { Search, SlidersHorizontal, X, ChevronDown, Grid3X3, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useProducts, useCategories } from '@/hooks/use-local-storage'
import type { Product, ProductType, Fabric, Gender, Size } from '@/lib/types'

const productTypes: ProductType[] = ['casual', 'formal', 'party', 'traditional', 'sportswear']
const fabrics: Fabric[] = ['cotton', 'silk', 'linen', 'denim', 'polyester', 'wool', 'chiffon', 'velvet']
const sizes: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']
const sortOptions = [
  { value: 'latest', label: 'Latest' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'popular', label: 'Most Popular' },
]

export default function ProductsClient() {
  const searchParams = useSearchParams()
  const { products } = useProducts()
  const { categories, getMainCategories, getSubcategories } = useCategories()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedTypes, setSelectedTypes] = useState<ProductType[]>([])
  const [selectedFabrics, setSelectedFabrics] = useState<Fabric[]>([])
  const [selectedSizes, setSelectedSizes] = useState<Size[]>([])
  const [selectedColors, setSelectedColors] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 20000])
  const [sortBy, setSortBy] = useState('latest')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const mainCategories = getMainCategories()
  const activeProducts = products.filter(p => p.isActive)

  // Get all unique colors from products
  const allColors = useMemo(() => {
    const colors = new Map<string, string>()
    activeProducts.forEach(p => {
      p.variants.forEach(v => {
        colors.set(v.color, v.colorCode)
      })
    })
    return Array.from(colors.entries())
  }, [activeProducts])

  // Get price range
  const maxPrice = useMemo(() => {
    return Math.max(...activeProducts.map(p => p.discountPrice || p.sellingPrice), 20000)
  }, [activeProducts])

  // Initialize from URL params
  useEffect(() => {
    const category = searchParams.get('category')
    const tag = searchParams.get('tag')
    
    if (category) {
      const cat = categories.find(c => c.slug === category)
      if (cat) setSelectedCategories([cat.id])
    }
    if (tag) {
      // Filter by tag will be handled in filteredProducts
    }
  }, [searchParams, categories])

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...activeProducts]

    // Search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.fabric.toLowerCase().includes(query)
      )
    }

    // URL tag filter
    const tagFilter = searchParams.get('tag')
    if (tagFilter) {
      result = result.filter(p => p.tags.includes(tagFilter as any))
    }

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter(p =>
        selectedCategories.includes(p.categoryId) ||
        selectedCategories.includes(p.subcategoryId || '')
      )
    }

    // Product type filter
    if (selectedTypes.length > 0) {
      result = result.filter(p => selectedTypes.includes(p.productType))
    }

    // Fabric filter
    if (selectedFabrics.length > 0) {
      result = result.filter(p => selectedFabrics.includes(p.fabric))
    }

    // Size filter
    if (selectedSizes.length > 0) {
      result = result.filter(p =>
        p.variants.some(v => selectedSizes.includes(v.size) && v.stock > 0)
      )
    }

    // Color filter
    if (selectedColors.length > 0) {
      result = result.filter(p =>
        p.variants.some(v => selectedColors.includes(v.color) && v.stock > 0)
      )
    }

    // Price range filter
    result = result.filter(p => {
      const price = p.discountPrice || p.sellingPrice
      return price >= priceRange[0] && price <= priceRange[1]
    })

    // Sort
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => (a.discountPrice || a.sellingPrice) - (b.discountPrice || b.sellingPrice))
        break
      case 'price-high':
        result.sort((a, b) => (b.discountPrice || b.sellingPrice) - (a.discountPrice || a.sellingPrice))
        break
      case 'popular':
        result.sort((a, b) => b.viewCount - a.viewCount)
        break
      case 'latest':
      default:
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    }

    return result
  }, [activeProducts, searchQuery, selectedCategories, selectedTypes, selectedFabrics, selectedSizes, selectedColors, priceRange, sortBy, searchParams])

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategories([])
    setSelectedTypes([])
    setSelectedFabrics([])
    setSelectedSizes([])
    setSelectedColors([])
    setPriceRange([0, maxPrice])
    setSortBy('latest')
  }

  const hasActiveFilters = selectedCategories.length > 0 || selectedTypes.length > 0 || selectedFabrics.length > 0 || selectedSizes.length > 0 || selectedColors.length > 0 || priceRange[0] > 0 || priceRange[1] < maxPrice

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId)
    return category?.name || ''
  }

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Categories */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-semibold">
          Categories
          <ChevronDown className="h-4 w-4" />
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 pt-2">
          {mainCategories.map((category) => (
            <div key={category.id}>
              <div className="flex items-center gap-2">
                <Checkbox
                  id={category.id}
                  checked={selectedCategories.includes(category.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedCategories([...selectedCategories, category.id])
                    } else {
                      setSelectedCategories(selectedCategories.filter(id => id !== category.id))
                    }
                  }}
                />
                <Label htmlFor={category.id} className="cursor-pointer">{category.name}</Label>
              </div>
              <div className="ml-6 space-y-1 pt-1">
                {getSubcategories(category.id).map((sub) => (
                  <div key={sub.id} className="flex items-center gap-2">
                    <Checkbox
                      id={sub.id}
                      checked={selectedCategories.includes(sub.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedCategories([...selectedCategories, sub.id])
                        } else {
                          setSelectedCategories(selectedCategories.filter(id => id !== sub.id))
                        }
                      }}
                    />
                    <Label htmlFor={sub.id} className="cursor-pointer text-sm">{sub.name}</Label>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>

      {/* Price Range */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-semibold">
          Price Range
          <ChevronDown className="h-4 w-4" />
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4 pt-2">
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as [number, number])}
            min={0}
            max={maxPrice}
            step={500}
          />
          <div className="flex items-center justify-between text-sm">
            <span>{formatPrice(priceRange[0])}</span>
            <span>{formatPrice(priceRange[1])}</span>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Product Type */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-semibold">
          Product Type
          <ChevronDown className="h-4 w-4" />
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 pt-2">
          {productTypes.map((type) => (
            <div key={type} className="flex items-center gap-2">
              <Checkbox
                id={type}
                checked={selectedTypes.includes(type)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedTypes([...selectedTypes, type])
                  } else {
                    setSelectedTypes(selectedTypes.filter(t => t !== type))
                  }
                }}
              />
              <Label htmlFor={type} className="cursor-pointer capitalize">{type}</Label>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>

      {/* Fabric */}
      <Collapsible>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-semibold">
          Fabric
          <ChevronDown className="h-4 w-4" />
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 pt-2">
          {fabrics.map((fabric) => (
            <div key={fabric} className="flex items-center gap-2">
              <Checkbox
                id={fabric}
                checked={selectedFabrics.includes(fabric)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedFabrics([...selectedFabrics, fabric])
                  } else {
                    setSelectedFabrics(selectedFabrics.filter(f => f !== fabric))
                  }
                }}
              />
              <Label htmlFor={fabric} className="cursor-pointer capitalize">{fabric}</Label>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>

      {/* Size */}
      <Collapsible>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-semibold">
          Size
          <ChevronDown className="h-4 w-4" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <Button
                key={size}
                variant={selectedSizes.includes(size) ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  if (selectedSizes.includes(size)) {
                    setSelectedSizes(selectedSizes.filter(s => s !== size))
                  } else {
                    setSelectedSizes([...selectedSizes, size])
                  }
                }}
              >
                {size}
              </Button>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Color */}
      <Collapsible>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 font-semibold">
          Color
          <ChevronDown className="h-4 w-4" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <div className="flex flex-wrap gap-2">
            {allColors.map(([color, colorCode]) => (
              <button
                key={color}
                onClick={() => {
                  if (selectedColors.includes(color)) {
                    setSelectedColors(selectedColors.filter(c => c !== color))
                  } else {
                    setSelectedColors([...selectedColors, color])
                  }
                }}
                className={`h-8 w-8 rounded-full border-2 ${
                  selectedColors.includes(color) ? 'border-primary ring-2 ring-primary ring-offset-2' : 'border-border'
                }`}
                style={{ backgroundColor: colorCode }}
                title={color}
              />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      {hasActiveFilters && (
        <Button variant="outline" className="w-full" onClick={clearFilters}>
          Clear All Filters
        </Button>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Our Products</h1>
        <p className="mt-2 text-muted-foreground">
          Discover our collection of quality textiles and fashion
        </p>
      </div>

      <div className="flex gap-8">
        {/* Desktop Filters Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24">
            <h2 className="mb-4 text-lg font-semibold">Filters</h2>
            <FilterContent />
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Search and Sort Bar */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              {/* Mobile Filter Button */}
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild className="lg:hidden">
                  <Button variant="outline" className="gap-2">
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                    {hasActiveFilters && (
                      <Badge variant="secondary" className="ml-1">
                        Active
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* View Mode */}
              <div className="hidden items-center gap-1 sm:flex">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">Active filters:</span>
              {selectedCategories.map(id => (
                <Badge key={id} variant="secondary" className="gap-1">
                  {getCategoryName(id)}
                  <button onClick={() => setSelectedCategories(selectedCategories.filter(c => c !== id))}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {selectedTypes.map(type => (
                <Badge key={type} variant="secondary" className="gap-1 capitalize">
                  {type}
                  <button onClick={() => setSelectedTypes(selectedTypes.filter(t => t !== type))}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {selectedFabrics.map(fabric => (
                <Badge key={fabric} variant="secondary" className="gap-1 capitalize">
                  {fabric}
                  <button onClick={() => setSelectedFabrics(selectedFabrics.filter(f => f !== fabric))}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {selectedSizes.map(size => (
                <Badge key={size} variant="secondary" className="gap-1">
                  Size: {size}
                  <button onClick={() => setSelectedSizes(selectedSizes.filter(s => s !== size))}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear all
              </Button>
            </div>
          )}

          {/* Results Count */}
          <p className="mb-4 text-sm text-muted-foreground">
            Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
          </p>

          {/* Products Grid/List */}
          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-lg text-muted-foreground">No products found</p>
              <p className="mt-2 text-sm text-muted-foreground">Try adjusting your filters or search query</p>
              <Button variant="outline" className="mt-4" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} formatPrice={formatPrice} getCategoryName={getCategoryName} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <ProductListCard key={product.id} product={product} formatPrice={formatPrice} getCategoryName={getCategoryName} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductCard({ 
  product, 
  formatPrice, 
  getCategoryName 
}: { 
  product: Product
  formatPrice: (price: number) => string
  getCategoryName: (id: string) => string
}) {
  const hasDiscount = product.discountPrice && product.discountPrice < product.sellingPrice
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)

  return (
    <Link href={`/products/${product.slug}`}>
      <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
          />
          {product.tags.length > 0 && (
            <div className="absolute left-2 top-2 flex flex-col gap-1">
              {product.tags.includes('new-arrival') && (
                <Badge className="bg-blue-500">New</Badge>
              )}
              {product.tags.includes('best-seller') && (
                <Badge className="bg-orange-500">Best Seller</Badge>
              )}
              {product.tags.includes('trending') && (
                <Badge className="bg-pink-500">Trending</Badge>
              )}
              {hasDiscount && (
                <Badge variant="destructive">Sale</Badge>
              )}
            </div>
          )}
          {totalStock <= 5 && totalStock > 0 && (
            <Badge variant="secondary" className="absolute bottom-2 right-2">
              Only {totalStock} left
            </Badge>
          )}
          {totalStock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <Badge variant="secondary">Out of Stock</Badge>
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground">{getCategoryName(product.categoryId)}</p>
          <h3 className="mt-1 font-semibold line-clamp-2">{product.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground capitalize">{product.fabric} - {product.productType}</p>
          <div className="mt-2 flex items-center gap-2">
            {hasDiscount ? (
              <>
                <span className="font-bold text-primary">{formatPrice(product.discountPrice!)}</span>
                <span className="text-sm text-muted-foreground line-through">{formatPrice(product.sellingPrice)}</span>
              </>
            ) : (
              <span className="font-bold text-primary">{formatPrice(product.sellingPrice)}</span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {[...new Set(product.variants.map(v => v.color))].slice(0, 4).map((color) => {
              const variant = product.variants.find(v => v.color === color)
              return (
                <div
                  key={color}
                  className="h-4 w-4 rounded-full border"
                  style={{ backgroundColor: variant?.colorCode }}
                  title={color}
                />
              )
            })}
            {[...new Set(product.variants.map(v => v.color))].length > 4 && (
              <span className="text-xs text-muted-foreground">+{[...new Set(product.variants.map(v => v.color))].length - 4}</span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function ProductListCard({ 
  product, 
  formatPrice, 
  getCategoryName 
}: { 
  product: Product
  formatPrice: (price: number) => string
  getCategoryName: (id: string) => string
}) {
  const hasDiscount = product.discountPrice && product.discountPrice < product.sellingPrice
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)

  return (
    <Link href={`/products/${product.slug}`}>
      <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
        <div className="flex">
          <div className="relative aspect-square w-48 shrink-0 overflow-hidden">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover transition-transform group-hover:scale-105"
            />
            {product.tags.length > 0 && (
              <div className="absolute left-2 top-2 flex flex-col gap-1">
                {product.tags.includes('new-arrival') && (
                  <Badge className="bg-blue-500">New</Badge>
                )}
                {hasDiscount && (
                  <Badge variant="destructive">Sale</Badge>
                )}
              </div>
            )}
          </div>
          <CardContent className="flex flex-1 flex-col justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">{getCategoryName(product.categoryId)}</p>
              <h3 className="mt-1 text-lg font-semibold">{product.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{product.description}</p>
              <p className="mt-2 text-sm capitalize">
                <span className="text-muted-foreground">Fabric:</span> {product.fabric} | 
                <span className="text-muted-foreground"> Type:</span> {product.productType}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {hasDiscount ? (
                  <>
                    <span className="text-lg font-bold text-primary">{formatPrice(product.discountPrice!)}</span>
                    <span className="text-sm text-muted-foreground line-through">{formatPrice(product.sellingPrice)}</span>
                  </>
                ) : (
                  <span className="text-lg font-bold text-primary">{formatPrice(product.sellingPrice)}</span>
                )}
              </div>
              {totalStock <= 5 && totalStock > 0 && (
                <Badge variant="secondary">Only {totalStock} left</Badge>
              )}
              {totalStock === 0 && (
                <Badge variant="secondary">Out of Stock</Badge>
              )}
            </div>
          </CardContent>
        </div>
      </Card>
    </Link>
  )
}
