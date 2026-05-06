import { Suspense } from 'react'
import ProductsClient from './products-client'

function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 space-y-2">
        <div className="h-9 w-56 rounded bg-muted" />
        <div className="h-5 w-96 max-w-full rounded bg-muted" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <div className="hidden h-[40rem] rounded-lg bg-muted/40 lg:block" />
        <div className="space-y-6">
          <div className="h-12 rounded bg-muted/40" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="aspect-[4/5] rounded-lg bg-muted/40" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsClient />
    </Suspense>
  )
}
