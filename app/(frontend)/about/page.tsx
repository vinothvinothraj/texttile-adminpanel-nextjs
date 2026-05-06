import Image from 'next/image'
import { Award, Users, Truck, Heart, Star, Shield } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const stats = [
  { label: 'Years of Experience', value: '15+' },
  { label: 'Happy Customers', value: '10,000+' },
  { label: 'Products', value: '500+' },
  { label: 'Fabric Types', value: '50+' },
]

const values = [
  {
    icon: Award,
    title: 'Quality First',
    description: 'We source only the finest fabrics and materials, ensuring every product meets our strict quality standards.',
  },
  {
    icon: Users,
    title: 'Customer Focus',
    description: 'Our customers are at the heart of everything we do. We strive to exceed expectations with every interaction.',
  },
  {
    icon: Truck,
    title: 'Reliable Delivery',
    description: 'Fast and secure delivery across Sri Lanka. We handle your orders with care from warehouse to doorstep.',
  },
  {
    icon: Heart,
    title: 'Passion for Fashion',
    description: 'Fashion is our passion. We stay ahead of trends to bring you the latest styles and timeless classics.',
  },
]

const expertise = [
  {
    title: 'Premium Fabrics',
    description: 'From luxurious silk and soft cotton to durable denim and elegant chiffon, we offer a wide range of premium fabrics.',
  },
  {
    title: 'Traditional Craftsmanship',
    description: 'Our sarees and traditional wear showcase the finest Sri Lankan and South Asian craftsmanship.',
  },
  {
    title: 'Modern Fashion',
    description: 'Contemporary styles that blend global trends with local sensibilities for the modern fashion-conscious individual.',
  },
  {
    title: 'Custom Solutions',
    description: 'Need something specific? We work with customers to find the perfect textile solutions for their needs.',
  },
]

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[400px] overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200"
          alt="Textile workshop"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto max-w-7xl px-4">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-bold text-white md:text-5xl">Our Story</h1>
              <p className="mt-4 text-lg text-white/90">
                For over 15 years, TextileMart has been Sri Lanka&apos;s trusted destination for quality textiles and fashion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b bg-muted/30 py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-4xl font-bold text-primary">{stat.value}</p>
                <p className="mt-2 text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-bold">Our Journey</h2>
              <div className="mt-6 space-y-4 text-muted-foreground">
                <p>
                  Founded in 2009, TextileMart began as a small fabric shop in Colombo with a simple mission: 
                  to bring quality textiles to Sri Lankan homes at fair prices.
                </p>
                <p>
                  What started as a passion project has grown into one of Sri Lanka&apos;s most trusted textile 
                  retailers. Our founder&apos;s deep knowledge of fabrics and commitment to quality has been the 
                  cornerstone of our success.
                </p>
                <p>
                  Today, we serve thousands of customers across the island, offering everything from traditional 
                  sarees and formal wear to casual fashion and kids&apos; clothing. Our team of textile experts 
                  carefully curates each product, ensuring you receive only the best.
                </p>
                <p>
                  We&apos;re proud of our journey and excited about the future. As we continue to grow, our 
                  commitment to quality, customer satisfaction, and fair pricing remains unchanged.
                </p>
              </div>
            </div>
            <div className="relative aspect-square overflow-hidden rounded-lg lg:aspect-auto lg:h-[500px]">
              <Image
                src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800"
                alt="Our store"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-muted/30 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold">Our Values</h2>
            <p className="mt-2 text-muted-foreground">What drives us every day</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <Card key={value.title} className="text-center">
                <CardContent className="pt-6">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <value.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mt-4 font-semibold">{value.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Textile Expertise */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold">Textile Expertise</h2>
            <p className="mt-2 text-muted-foreground">Decades of knowledge in every thread</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {expertise.map((item) => (
              <div key={item.title} className="rounded-lg border p-6">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Assurance */}
      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-bold">Quality Assurance</h2>
              <div className="mt-6 space-y-4 opacity-90">
                <p>
                  Every product at TextileMart goes through a rigorous quality check process. Our expert 
                  team inspects fabrics for texture, durability, color fastness, and craftsmanship.
                </p>
                <p>
                  We work directly with trusted manufacturers and artisans who share our commitment to 
                  quality. This direct relationship ensures consistent quality while keeping prices fair.
                </p>
                <p>
                  If you&apos;re ever not satisfied with your purchase, our customer service team is here 
                  to help. We believe in building lasting relationships with our customers through 
                  trust and transparency.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-primary-foreground/10 p-6 text-center">
                <Star className="mx-auto h-8 w-8" />
                <p className="mt-2 font-semibold">Premium Quality</p>
              </div>
              <div className="rounded-lg bg-primary-foreground/10 p-6 text-center">
                <Shield className="mx-auto h-8 w-8" />
                <p className="mt-2 font-semibold">Tested Products</p>
              </div>
              <div className="rounded-lg bg-primary-foreground/10 p-6 text-center">
                <Award className="mx-auto h-8 w-8" />
                <p className="mt-2 font-semibold">Expert Curation</p>
              </div>
              <div className="rounded-lg bg-primary-foreground/10 p-6 text-center">
                <Heart className="mx-auto h-8 w-8" />
                <p className="mt-2 font-semibold">Customer Care</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
