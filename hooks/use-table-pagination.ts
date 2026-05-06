'use client'

import { useEffect, useMemo, useState } from 'react'

type TablePaginationOptions = {
  pageSize?: number
  resetKey?: string | number
}

export function useTablePagination<T>(items: T[], options: TablePaginationOptions = {}) {
  const { pageSize = 10, resetKey } = options
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    setCurrentPage(1)
  }, [resetKey])

  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages))
  }, [totalPages])

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return items.slice(start, start + pageSize)
  }, [items, currentPage, pageSize])

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)

  return {
    currentPage,
    endItem,
    pageSize,
    paginatedItems,
    setCurrentPage,
    startItem,
    totalItems,
    totalPages,
  }
}
