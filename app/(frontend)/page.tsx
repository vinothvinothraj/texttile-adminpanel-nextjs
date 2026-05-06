'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Phone, MessageCircle, Mail, Star, Truck, Shield, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useProducts, useCategories } from '@/hooks/use-local-storage'
import { useState, useEffect } from 'react'

const heroSlides = [
  {
    title: 'New Summer Collection',
    subtitle: 'Up to 40% Off on Selected Items',
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200',
    cta: 'Shop Now',
    href: '/products',
  },
  {
    title: 'Premium Silk Sarees',
    subtitle: 'Handcrafted Traditional Elegance',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1200',
    cta: 'Explore Collection',
    href: '/products?category=women',
  },
  {
    title: 'Men\'s Formal Wear',
    subtitle: 'Professional Style Redefined',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200',
    cta: 'View Collection',
    href: '/products?category=men',
  },
]

const testimonials = [
  {
    name: 'Priya Fernando',
    location: 'Colombo',
    rating: 5,
    text: 'Excellent quality fabrics and amazing customer service. The silk saree I ordered was absolutely stunning!',
  },
  {
    name: 'Kamal Perera',
    location: 'Kandy',
    rating: 5,
    text: 'Best place for formal shirts. Great fit and premium quality. Will definitely order again.',
  },
  {
    name: 'Nimali Silva',
    location: 'Galle',
    rating: 5,
    text: 'Love the variety they offer. Quick delivery and the products exactly matched the description.',
  },
]

export default function HomePage() {
  const { products } = useProducts()
  const { categories, getMainCategories, getSubcategories } = useCategories()
  const [currentSlide, setCurrentSlide] = useState(0)

  const mainCategories = getMainCategories()
  const featuredProducts = products.filter(p => p.isActive).slice(0, 4)
  const newArrivals = products.filter(p => p.tags.includes('new-arrival') && p.isActive).slice(0, 4)
  const bestSellers = products.filter(p => p.tags.includes('best-seller') && p.isActive).slice(0, 4)
  const trendingProducts = products.filter(p => p.tags.includes('trending') && p.isActive).slice(0, 4)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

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

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[500px] overflow-hidden md:h-[600px]">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-500 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              className="object-cover"
              priority={index === 0}
            />
            <div className="absolute inset-0 bg-black/40" />
            <div className="absolute inset-0 flex items-center">
              <div className="mx-auto max-w-7xl px-4">
                <div className="max-w-xl">
                  <h1 className="mb-4 text-4xl font-bold text-white md:text-5xl lg:text-6xl">
                    {slide.title}
                  </h1>
                  <p className="mb-6 text-lg text-white/90 md:text-xl">
                    {slide.subtitle}
                  </p>
                  <Link href={slide.href}>
                    <Button size="lg" className="gap-2">
                      {slide.cta}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
        {/* Slide controls */}
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2 w-2 rounded-full transition-all ${
                index === currentSlide ? 'w-8 bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2 backdrop-blur-sm hover:bg-white/30"
        >
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 p-2 backdrop-blur-sm hover:bg-white/30"
        >
          <ChevronRight className="h-6 w-6 text-white" />
        </button>
      </section>

      {/* Trust Indicators */}
      <section className="border-b bg-muted/30 py-6">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="flex items-center justify-center gap-3">
              <Truck className="h-8 w-8 text-primary" />
              <div>
                <p className="font-semibold">Free Delivery</p>
                <p className="text-sm text-muted-foreground">On orders over LKR 5,000</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <p className="font-semibold">Quality Assured</p>
                <p className="text-sm text-muted-foreground">Premium fabrics only</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Clock className="h-8 w-8 text-primary" />
              <div>
                <p className="font-semibold">Fast Processing</p>
                <p className="text-sm text-muted-foreground">Quick order handling</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Star className="h-8 w-8 text-primary" />
              <div>
                <p className="font-semibold">5-Star Service</p>
                <p className="text-sm text-muted-foreground">Customer satisfaction</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold">Shop by Category</h2>
            <p className="mt-2 text-muted-foreground">Explore our wide range of textile collections</p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {mainCategories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group relative overflow-hidden rounded-lg"
              >
                <div className="aspect-square bg-gradient-to-br from-primary/10 to-primary/5">
                  <div className="flex h-full items-center justify-center">
                    <div className="text-center">
                      <div className="mb-2 text-5xl font-bold text-primary/20">
                        {category.name.charAt(0)}
                      </div>
                      <h3 className="text-lg font-semibold transition-colors group-hover:text-primary">
                        {category.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {getSubcategories(category.id).length} subcategories
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-muted/30 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold">Featured Products</h2>
              <p className="mt-2 text-muted-foreground">Handpicked selections for you</p>
            </div>
            <Link href="/products">
              <Button variant="outline" className="gap-2">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} formatPrice={formatPrice} getCategoryName={getCategoryName} />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold">New Arrivals</h2>
                <p className="mt-2 text-muted-foreground">Fresh styles just landed</p>
              </div>
              <Link href="/products?tag=new-arrival">
                <Button variant="outline" className="gap-2">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} formatPrice={formatPrice} getCategoryName={getCategoryName} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Promotional Banner */}
      <section className="bg-primary py-12 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">Ready to Order?</h2>
          <p className="mb-6 text-lg opacity-90">
            Contact us via WhatsApp, Phone, or Email for easy ordering
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="https://wa.me/94771234567" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="secondary" className="gap-2">
                <MessageCircle className="h-5 w-5" />
                WhatsApp Order
              </Button>
            </a>
            <a href="tel:+94771234567">
              <Button size="lg" variant="secondary" className="gap-2">
                <Phone className="h-5 w-5" />
                Call Now
              </Button>
            </a>
            <a href="mailto:info@textilemart.lk">
              <Button size="lg" variant="secondary" className="gap-2">
                <Mail className="h-5 w-5" />
                Email Order
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold">Best Sellers</h2>
                <p className="mt-2 text-muted-foreground">Our most popular items</p>
              </div>
              <Link href="/products?tag=best-seller">
                <Button variant="outline" className="gap-2">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} formatPrice={formatPrice} getCategoryName={getCategoryName} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending */}
      {trendingProducts.length > 0 && (
        <section className="bg-muted/30 py-12 md:py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold">Trending Now</h2>
                <p className="mt-2 text-muted-foreground">{"What's hot right now"}</p>
              </div>
              <Link href="/products?tag=trending">
                <Button variant="outline" className="gap-2">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} formatPrice={formatPrice} getCategoryName={getCategoryName} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold">What Our Customers Say</h2>
            <p className="mt-2 text-muted-foreground">Trusted by thousands of happy customers</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="mb-4 flex gap-1">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="mb-4 text-muted-foreground">{`"${testimonial.text}"`}</p>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function ProductCard({ 
  product, 
  formatPrice, 
  getCategoryName 
}: { 
  product: any
  formatPrice: (price: number) => string
  getCategoryName: (id: string) => string
}) {
  const hasDiscount = product.discountPrice && product.discountPrice < product.sellingPrice
  const totalStock = product.variants.reduce((sum: number, v: any) => sum + v.stock, 0)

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
        </div>
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground">{getCategoryName(product.categoryId)}</p>
          <h3 className="mt-1 font-semibold line-clamp-2">{product.name}</h3>
          <div className="mt-2 flex items-center gap-2">
            {hasDiscount ? (
              <>
                <span className="font-bold text-primary">{formatPrice(product.discountPrice)}</span>
                <span className="text-sm text-muted-foreground line-through">{formatPrice(product.sellingPrice)}</span>
              </>
            ) : (
              <span className="font-bold text-primary">{formatPrice(product.sellingPrice)}</span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {[...new Set(product.variants.map((v: any) => v.color))].slice(0, 4).map((color: any) => {
              const variant = product.variants.find((v: any) => v.color === color)
              return (
                <div
                  key={color}
                  className="h-4 w-4 rounded-full border"
                  style={{ backgroundColor: variant?.colorCode }}
                  title={color}
                />
              )
            })}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
