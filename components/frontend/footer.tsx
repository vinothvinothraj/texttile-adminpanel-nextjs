import Link from 'next/link'
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <span className="text-xl font-bold text-primary-foreground">T</span>
              </div>
              <span className="text-xl font-bold">TextileMart</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Your trusted destination for quality textiles and fashion. We bring you the finest fabrics and latest styles at competitive prices.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary">Home</Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-primary">Products</Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-primary">About Us</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary">Contact</Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 font-semibold">Categories</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/products?category=men" className="hover:text-primary">Men</Link>
              </li>
              <li>
                <Link href="/products?category=women" className="hover:text-primary">Women</Link>
              </li>
              <li>
                <Link href="/products?category=kids" className="hover:text-primary">Kids</Link>
              </li>
              <li>
                <Link href="/products?category=accessories" className="hover:text-primary">Accessories</Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-semibold">Contact Us</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>123 Main Street, Colombo 03, Sri Lanka</span>
              </li>
              <li>
                <a href="tel:+94771234567" className="flex items-center gap-2 hover:text-primary">
                  <Phone className="h-4 w-4" />
                  +94 77 123 4567
                </a>
              </li>
              <li>
                <a href="mailto:info@textilemart.lk" className="flex items-center gap-2 hover:text-primary">
                  <Mail className="h-4 w-4" />
                  info@textilemart.lk
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} TextileMart. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
