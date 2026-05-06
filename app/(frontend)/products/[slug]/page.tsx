'use client'

import { useState, useMemo, use } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { MessageCircle, Phone, Mail, ChevronLeft, ChevronRight, Check, Minus, Plus, ZoomIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { useProducts, useCategories } from '@/hooks/use-local-storage'
import type { Size, Fit, ProductVariant } from '@/lib/types'

export default function ProductDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const { products, getProductBySlug, updateProduct } = useProducts()
  const { categories } = useCategories()

  const product = getProductBySlug(slug)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState<Size | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [selectedFit, setSelectedFit] = useState<Fit | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isZoomOpen, setIsZoomOpen] = useState(false)

  // Increment view count on mount
  useState(() => {
    if (product) {
      updateProduct(product.id, { viewCount: product.viewCount + 1 })
    }
  })

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <p className="mt-2 text-muted-foreground">The product you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/products">
          <Button className="mt-4">Back to Products</Button>
        </Link>
      </div>
    )
  }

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

  // Get unique values
  const availableSizes = [...new Set(product.variants.filter(v => v.stock > 0).map(v => v.size))]
  const availableColors = [...new Map(product.variants.filter(v => v.stock > 0).map(v => [v.color, { color: v.color, colorCode: v.colorCode }])).values()]
  const availableFits = [...new Set(product.variants.filter(v => v.stock > 0).map(v => v.fit))]

  // Get selected variant
  const selectedVariant = useMemo(() => {
    if (!selectedSize || !selectedColor || !selectedFit) return null
    return product.variants.find(
      v => v.size === selectedSize && v.color === selectedColor && v.fit === selectedFit
    )
  }, [product.variants, selectedSize, selectedColor, selectedFit])

  // Check if variant is available
  const isVariantAvailable = (size: Size, color: string, fit: Fit) => {
    return product.variants.some(
      v => v.size === size && v.color === color && v.fit === fit && v.stock > 0
    )
  }

  // Get available options based on current selection
  const getAvailableSizesForColor = (color: string) => {
    return [...new Set(product.variants.filter(v => v.color === color && v.stock > 0).map(v => v.size))]
  }

  const getAvailableFitsForSizeAndColor = (size: Size, color: string) => {
    return [...new Set(product.variants.filter(v => v.size === size && v.color === color && v.stock > 0).map(v => v.fit))]
  }

  const hasDiscount = product.discountPrice && product.discountPrice < product.sellingPrice
  const currentPrice = product.discountPrice || product.sellingPrice
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)

  // Generate WhatsApp message
  const generateWhatsAppMessage = () => {
    let message = `Hi! I'm interested in ordering:\n\n`
    message += `*${product.name}*\n`
    if (selectedVariant) {
      message += `Size: ${selectedSize}\n`
      message += `Color: ${selectedColor}\n`
      message += `Fit: ${selectedFit}\n`
      message += `SKU: ${selectedVariant.sku}\n`
    }
    message += `Quantity: ${quantity}\n`
    message += `Price: ${formatPrice(currentPrice * quantity)}\n\n`
    message += `Please confirm availability and delivery details.`
    return encodeURIComponent(message)
  }

  // Generate email subject and body
  const generateEmailContent = () => {
    let subject = `Order Inquiry: ${product.name}`
    let body = `Hi,\n\nI'm interested in ordering:\n\n`
    body += `Product: ${product.name}\n`
    if (selectedVariant) {
      body += `Size: ${selectedSize}\n`
      body += `Color: ${selectedColor}\n`
      body += `Fit: ${selectedFit}\n`
      body += `SKU: ${selectedVariant.sku}\n`
    }
    body += `Quantity: ${quantity}\n`
    body += `Price: ${formatPrice(currentPrice * quantity)}\n\n`
    body += `Please confirm availability and delivery details.\n\nThank you!`
    return { subject: encodeURIComponent(subject), body: encodeURIComponent(body) }
  }

  // Related products
  const relatedProducts = products
    .filter(p => p.id !== product.id && p.categoryId === product.categoryId && p.isActive)
    .slice(0, 4)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-primary">Products</Link>
        <span>/</span>
        <Link href={`/products?category=${product.categoryId}`} className="hover:text-primary">
          {getCategoryName(product.categoryId)}
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
            <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
              <DialogTrigger asChild>
                <button className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-2 backdrop-blur-sm hover:bg-white">
                  <ZoomIn className="h-5 w-5" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <div className="relative aspect-square">
                  <Image
                    src={product.images[selectedImageIndex]}
                    alt={product.name}
                    fill
                    className="object-contain"
                  />
                </div>
              </DialogContent>
            </Dialog>
            <Image
              src={product.images[selectedImageIndex]}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
            {product.images.length > 1 && (
              <>
                <button
                  onClick={() => setSelectedImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 backdrop-blur-sm hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setSelectedImageIndex((prev) => (prev + 1) % product.images.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 backdrop-blur-sm hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            {/* Tags */}
            <div className="absolute left-4 top-4 flex flex-col gap-2">
              {product.tags.includes('new-arrival') && (
                <Badge className="bg-blue-500">New Arrival</Badge>
              )}
              {product.tags.includes('best-seller') && (
                <Badge className="bg-orange-500">Best Seller</Badge>
              )}
              {product.tags.includes('trending') && (
                <Badge className="bg-pink-500">Trending</Badge>
              )}
              {hasDiscount && (
                <Badge variant="destructive">
                  {Math.round((1 - product.discountPrice! / product.sellingPrice) * 100)}% OFF
                </Badge>
              )}
            </div>
          </div>
          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-md ${
                    index === selectedImageIndex ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} - Image ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <p className="text-sm text-muted-foreground">{getCategoryName(product.categoryId)}</p>
            <h1 className="mt-1 text-3xl font-bold">{product.name}</h1>
            <div className="mt-4 flex items-baseline gap-3">
              {hasDiscount ? (
                <>
                  <span className="text-3xl font-bold text-primary">{formatPrice(product.discountPrice!)}</span>
                  <span className="text-xl text-muted-foreground line-through">{formatPrice(product.sellingPrice)}</span>
                </>
              ) : (
                <span className="text-3xl font-bold text-primary">{formatPrice(product.sellingPrice)}</span>
              )}
            </div>
          </div>

          <Separator />

          {/* Product Details */}
          <div className="space-y-2 text-sm">
            <div className="flex gap-2">
              <span className="text-muted-foreground">Fabric:</span>
              <span className="capitalize font-medium">{product.fabric}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground">Type:</span>
              <span className="capitalize font-medium">{product.productType}</span>
            </div>
            {product.sleeveType && (
              <div className="flex gap-2">
                <span className="text-muted-foreground">Sleeve:</span>
                <span className="capitalize font-medium">{product.sleeveType}</span>
              </div>
            )}
            {product.neckType && (
              <div className="flex gap-2">
                <span className="text-muted-foreground">Neck:</span>
                <span className="capitalize font-medium">{product.neckType}</span>
              </div>
            )}
            <div className="flex gap-2">
              <span className="text-muted-foreground">Pattern:</span>
              <span className="capitalize font-medium">{product.pattern}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground">Occasion:</span>
              <span className="capitalize font-medium">{product.occasion}</span>
            </div>
          </div>

          <Separator />

          {/* Color Selection */}
          <div>
            <h3 className="mb-3 font-semibold">Color: {selectedColor && <span className="font-normal">{selectedColor}</span>}</h3>
            <div className="flex flex-wrap gap-2">
              {availableColors.map(({ color, colorCode }) => (
                <button
                  key={color}
                  onClick={() => {
                    setSelectedColor(color)
                    // Reset size and fit if not available for this color
                    if (selectedSize && !getAvailableSizesForColor(color).includes(selectedSize)) {
                      setSelectedSize(null)
                      setSelectedFit(null)
                    }
                  }}
                  className={`relative h-10 w-10 rounded-full border-2 ${
                    selectedColor === color ? 'border-primary ring-2 ring-primary ring-offset-2' : 'border-border'
                  }`}
                  style={{ backgroundColor: colorCode }}
                  title={color}
                >
                  {selectedColor === color && (
                    <Check className="absolute inset-0 m-auto h-5 w-5 text-white drop-shadow-[0_0_2px_rgba(0,0,0,0.5)]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div>
            <h3 className="mb-3 font-semibold">Size: {selectedSize && <span className="font-normal">{selectedSize}</span>}</h3>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => {
                const isAvailable = !selectedColor || getAvailableSizesForColor(selectedColor).includes(size)
                return (
                  <Button
                    key={size}
                    variant={selectedSize === size ? 'default' : 'outline'}
                    disabled={!isAvailable}
                    onClick={() => {
                      setSelectedSize(size)
                      if (selectedColor && selectedFit && !getAvailableFitsForSizeAndColor(size, selectedColor).includes(selectedFit)) {
                        setSelectedFit(null)
                      }
                    }}
                    className="w-14"
                  >
                    {size}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Fit Selection */}
          <div>
            <h3 className="mb-3 font-semibold">Fit: {selectedFit && <span className="font-normal capitalize">{selectedFit}</span>}</h3>
            <div className="flex flex-wrap gap-2">
              {availableFits.map((fit) => {
                const isAvailable = !selectedSize || !selectedColor || getAvailableFitsForSizeAndColor(selectedSize, selectedColor).includes(fit)
                return (
                  <Button
                    key={fit}
                    variant={selectedFit === fit ? 'default' : 'outline'}
                    disabled={!isAvailable}
                    onClick={() => setSelectedFit(fit)}
                    className="capitalize"
                  >
                    {fit}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Selected Variant Info */}
          {selectedVariant && (
            <div className="rounded-lg bg-muted p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">SKU: {selectedVariant.sku}</span>
                <span className={selectedVariant.stock <= 5 ? 'text-orange-500 font-medium' : 'text-green-600 font-medium'}>
                  {selectedVariant.stock} in stock
                </span>
              </div>
            </div>
          )}

          {/* Quantity */}
          <div>
            <h3 className="mb-3 font-semibold">Quantity</h3>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-12 text-center text-lg font-medium">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.min(selectedVariant?.stock || 10, quantity + 1))}
                disabled={selectedVariant ? quantity >= selectedVariant.stock : false}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Separator />

          {/* Order Buttons */}
          <div className="space-y-3">
            <a
              href={`https://wa.me/94771234567?text=${generateWhatsAppMessage()}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button className="w-full gap-2 bg-green-600 hover:bg-green-700" size="lg">
                <MessageCircle className="h-5 w-5" />
                Order via WhatsApp
              </Button>
            </a>
            <div className="grid grid-cols-2 gap-3">
              <a href="tel:+94771234567">
                <Button variant="outline" className="w-full gap-2" size="lg">
                  <Phone className="h-5 w-5" />
                  Call Now
                </Button>
              </a>
              <a href={`mailto:info@textilemart.lk?subject=${generateEmailContent().subject}&body=${generateEmailContent().body}`}>
                <Button variant="outline" className="w-full gap-2" size="lg">
                  <Mail className="h-5 w-5" />
                  Email Order
                </Button>
              </a>
            </div>
          </div>

          {/* Stock Status */}
          <div className="rounded-lg border p-4">
            {totalStock === 0 ? (
              <p className="text-center font-medium text-red-500">Out of Stock</p>
            ) : totalStock <= 10 ? (
              <p className="text-center font-medium text-orange-500">Hurry! Only {totalStock} items left in stock</p>
            ) : (
              <p className="text-center font-medium text-green-600">In Stock - Ready to Ship</p>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mt-12">
        <h2 className="mb-4 text-2xl font-bold">Description</h2>
        <p className="text-muted-foreground leading-relaxed">{product.description}</p>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-6 text-2xl font-bold">Related Products</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((relatedProduct) => (
              <Link key={relatedProduct.id} href={`/products/${relatedProduct.slug}`}>
                <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
                  <div className="relative aspect-square overflow-hidden">
                    <Image
                      src={relatedProduct.images[0]}
                      alt={relatedProduct.name}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold line-clamp-1">{relatedProduct.name}</h3>
                    <p className="mt-1 font-bold text-primary">
                      {formatPrice(relatedProduct.discountPrice || relatedProduct.sellingPrice)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
