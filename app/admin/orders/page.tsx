"use client"

import { useState, useEffect, useMemo } from "react"
import { Plus, Search, Eye, Edit, Trash2, Phone, Mail, MessageCircle, FileText, Download, LayoutGrid, Table2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { useLocalStorage } from "@/hooks/use-local-storage"
import { useTablePagination } from "@/hooks/use-table-pagination"
import { TablePagination } from "@/components/admin/table-pagination"
import { AdminKanbanBoard, type KanbanStage } from "@/components/admin/admin-kanban-board"
import { Order, OrderItem, OrderStatus, OrderSource } from "@/lib/types"
import { initialOrders } from "@/lib/admin-seed"

const statusColors: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-orange-100 text-orange-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
}

const sourceIcons: Record<OrderSource, React.ReactNode> = {
  whatsapp: <MessageCircle className="h-4 w-4 text-green-600" />,
  phone: <Phone className="h-4 w-4 text-blue-600" />,
  email: <Mail className="h-4 w-4 text-red-600" />,
}

const orderKanbanStages: Array<KanbanStage<OrderStatus>> = [
  { status: "pending", label: "Pending", helper: "Awaiting confirmation", accentClassName: "bg-yellow-500" },
  { status: "confirmed", label: "Confirmed", helper: "Ready to process", accentClassName: "bg-blue-500" },
  { status: "processing", label: "Processing", helper: "Being prepared", accentClassName: "bg-orange-500" },
  { status: "delivered", label: "Delivered", helper: "Completed orders", accentClassName: "bg-green-500" },
  { status: "cancelled", label: "Cancelled", helper: "Not active", accentClassName: "bg-red-500" },
]

export default function OrdersPage() {
  const [orders, setOrders] = useLocalStorage<Order[]>("textile-orders", initialOrders)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [sourceFilter, setSourceFilter] = useState<string>("all")
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null)
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    customerAddress: "",
    source: "whatsapp" as OrderSource,
    status: "pending" as OrderStatus,
    notes: "",
    discount: 0,
  })
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerPhone.includes(searchTerm)
    const matchesStatus = statusFilter === "all" || order.status === statusFilter
    const matchesSource = sourceFilter === "all" || order.source === sourceFilter
    return matchesSearch && matchesStatus && matchesSource
  })

  const {
    currentPage,
    endItem,
    paginatedItems: paginatedOrders,
    setCurrentPage,
    startItem,
    totalItems,
    totalPages,
  } = useTablePagination(filteredOrders, {
    pageSize: 10,
    resetKey: `${searchTerm}|${statusFilter}|${sourceFilter}`,
  })

  const ordersByStatus = useMemo(() => {
    const groups = {
      pending: [] as Order[],
      confirmed: [] as Order[],
      processing: [] as Order[],
      delivered: [] as Order[],
      cancelled: [] as Order[],
    }

    filteredOrders.forEach((order) => {
      groups[order.status].push(order)
    })

    return groups
  }, [filteredOrders])

  const handleSubmit = () => {
    const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0)
    const total = subtotal - formData.discount

    if (editingOrder) {
      setOrders(
        orders.map((o) =>
          o.id === editingOrder.id
            ? {
                ...o,
                ...formData,
                items: orderItems,
                subtotal,
                total,
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      )
    } else {
      const newOrder: Order = {
        id: `ORD${String(orders.length + 1).padStart(3, "0")}`,
        ...formData,
        items: orderItems,
        subtotal,
        total,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setOrders([...orders, newOrder])
    }
    resetForm()
  }

  const resetForm = (closeDialog = true) => {
    setFormData({
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      customerAddress: "",
      source: "whatsapp",
      status: "pending",
      notes: "",
      discount: 0,
    })
    setOrderItems([])
    setEditingOrder(null)
    if (closeDialog) {
      setIsDialogOpen(false)
    }
  }

  const openCreateDialog = () => {
    resetForm(false)
    setIsDialogOpen(true)
  }

  const handleEdit = (order: Order) => {
    setEditingOrder(order)
    setFormData({
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail || "",
      customerAddress: order.customerAddress || "",
      source: order.source,
      status: order.status,
      notes: order.notes || "",
      discount: order.discount,
    })
    setOrderItems(order.items)
    setIsDialogOpen(true)
  }

  const handleView = (order: Order) => {
    setViewingOrder(order)
    setIsViewDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this order?")) {
      setOrders(orders.filter((o) => o.id !== id))
    }
  }

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders(
      orders.map((o) =>
        o.id === orderId
          ? { ...o, status: newStatus, updatedAt: new Date().toISOString() }
          : o
      )
    )
  }

  const addOrderItem = () => {
    setOrderItems([
      ...orderItems,
      {
        productId: "",
        productName: "",
        variantSku: "",
        quantity: 1,
        unitPrice: 0,
        totalPrice: 0,
      },
    ])
  }

  const updateOrderItem = (index: number, field: keyof OrderItem, value: string | number) => {
    const updated = [...orderItems]
    updated[index] = { ...updated[index], [field]: value }
    if (field === "quantity" || field === "unitPrice") {
      updated[index].totalPrice = updated[index].quantity * updated[index].unitPrice
    }
    setOrderItems(updated)
  }

  const removeOrderItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index))
  }

  const generateInvoice = (order: Order) => {
    const invoiceContent = `
TEXTILE STORE - INVOICE
========================
Invoice #: ${order.id}
Date: ${new Date(order.createdAt).toLocaleDateString()}

CUSTOMER DETAILS:
Name: ${order.customerName}
Phone: ${order.customerPhone}
Email: ${order.customerEmail || "N/A"}
Address: ${order.customerAddress || "N/A"}

ITEMS:
${order.items.map((item) => `${item.productName} (${item.variantSku}) x ${item.quantity} = LKR ${item.totalPrice.toLocaleString()}`).join("\n")}

------------------------
Subtotal: LKR ${order.subtotal.toLocaleString()}
Discount: LKR ${order.discount.toLocaleString()}
TOTAL: LKR ${order.total.toLocaleString()}
------------------------

Thank you for your order!
    `
    const blob = new Blob([invoiceContent], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `Invoice-${order.id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="space-y-6">
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingOrder ? "Edit Order" : "Create New Order"}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Customer Name *</Label>
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number *</Label>
                  <Input
                    id="customerPhone"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">Email</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source">Order Source</Label>
                  <Select
                    value={formData.source}
                    onValueChange={(value: OrderSource) => setFormData({ ...formData, source: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="phone">Phone</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerAddress">Address</Label>
                <Textarea
                  id="customerAddress"
                  value={formData.customerAddress}
                  onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Order Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addOrderItem}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Item
                  </Button>
                </div>
                {orderItems.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 gap-2 rounded-lg border p-3 sm:grid-cols-5">
                    <Input
                      placeholder="Product Name"
                      value={item.productName}
                      onChange={(e) => updateOrderItem(index, "productName", e.target.value)}
                    />
                    <Input
                      placeholder="SKU"
                      value={item.variantSku}
                      onChange={(e) => updateOrderItem(index, "variantSku", e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => updateOrderItem(index, "quantity", parseInt(e.target.value) || 0)}
                    />
                    <Input
                      type="number"
                      placeholder="Price"
                      value={item.unitPrice}
                      onChange={(e) => updateOrderItem(index, "unitPrice", parseFloat(e.target.value) || 0)}
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">LKR {item.totalPrice.toLocaleString()}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOrderItem(index)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="discount">Discount (LKR)</Label>
                  <Input
                    id="discount"
                    type="number"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: OrderStatus) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="rounded-lg bg-muted p-4">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>LKR {orderItems.reduce((sum, item) => sum + item.totalPrice, 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Discount:</span>
                  <span>-LKR {formData.discount.toLocaleString()}</span>
                </div>
                <div className="mt-2 flex justify-between border-t pt-2 font-bold">
                  <span>Total:</span>
                  <span>
                    LKR {(orderItems.reduce((sum, item) => sum + item.totalPrice, 0) - formData.discount).toLocaleString()}
                  </span>
                </div>
              </div>

              <Button onClick={handleSubmit} disabled={!formData.customerName || !formData.customerPhone || orderItems.length === 0}>
                {editingOrder ? "Update Order" : "Create Order"}
              </Button>
            </div>
          </DialogContent>
      </Dialog>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-yellow-600">
              {orders.filter((o) => o.status === "pending").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Processing</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-orange-600">
              {orders.filter((o) => o.status === "processing").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Delivered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-green-600">
              {orders.filter((o) => o.status === "delivered").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              LKR {orders.filter((o) => o.status === "delivered").reduce((sum, o) => sum + o.total, 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="inline-flex rounded-lg border bg-muted p-1 self-start">
              <Button
                type="button"
                variant={viewMode === "table" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("table")}
                className="gap-2"
              >
                <Table2 className="h-4 w-4" />
                Table
              </Button>
              <Button
                type="button"
                variant={viewMode === "kanban" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("kanban")}
                className="gap-2"
              >
                <LayoutGrid className="h-4 w-4" />
                Kanban
              </Button>
            </div>
            <div className="relative w-full xl:flex-1 xl:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="email">Email</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={openCreateDialog} className="gap-2 xl:shrink-0">
              <Plus className="h-4 w-4" />
              New Order
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {viewMode === "table" ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{order.customerName}</div>
                            <div className="text-sm text-muted-foreground">{order.customerPhone}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {sourceIcons[order.source]}
                            <span className="capitalize">{order.source}</span>
                          </div>
                        </TableCell>
                        <TableCell>{order.items.length} items</TableCell>
                        <TableCell className="font-medium">LKR {order.total.toLocaleString()}</TableCell>
                        <TableCell>
                          <Select
                            value={order.status}
                            onValueChange={(value: OrderStatus) => updateOrderStatus(order.id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <Badge className={statusColors[order.status]}>{order.status}</Badge>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleView(order)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(order)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => generateInvoice(order)}>
                              <FileText className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(order.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredOrders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                          No orders found
                        </TableCell>
                      </TableRow>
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
            </>
          ) : (
            <AdminKanbanBoard
              stages={orderKanbanStages}
              itemsByStage={ordersByStatus}
              getItemId={(order) => order.id}
              onMove={updateOrderStatus}
              emptyLabel="Drop orders here"
              getTitle={(order) => order.id}
              getSubtitle={(order) => order.customerName}
              getChips={(order) => [
                { label: `${order.source} source`, className: "capitalize" },
                { label: `${order.items.length} items` },
              ]}
              getMeta={(order) => `LKR ${order.total.toLocaleString()} • ${new Date(order.createdAt).toLocaleDateString()}`}
              getFooter={(order) => (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {sourceIcons[order.source]}
                    <span className="capitalize">{order.source}</span>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => handleView(order)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(order)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => generateInvoice(order)}>
                      <FileText className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(order.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              )}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details - {viewingOrder?.id}</DialogTitle>
          </DialogHeader>
          {viewingOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold">Customer Information</h4>
                  <p className="text-sm">{viewingOrder.customerName}</p>
                  <p className="text-sm text-muted-foreground">{viewingOrder.customerPhone}</p>
                  <p className="text-sm text-muted-foreground">{viewingOrder.customerEmail}</p>
                  <p className="text-sm text-muted-foreground">{viewingOrder.customerAddress}</p>
                </div>
                <div>
                  <h4 className="font-semibold">Order Information</h4>
                  <p className="text-sm">Source: {viewingOrder.source}</p>
                  <p className="text-sm">Status: {viewingOrder.status}</p>
                  <p className="text-sm">Date: {new Date(viewingOrder.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div>
                <h4 className="mb-2 font-semibold">Order Items</h4>
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {viewingOrder.items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.productName}</TableCell>
                          <TableCell>{item.variantSku}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>LKR {item.unitPrice.toLocaleString()}</TableCell>
                          <TableCell>LKR {item.totalPrice.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
              <div className="rounded-lg bg-muted p-4">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>LKR {viewingOrder.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount:</span>
                  <span>-LKR {viewingOrder.discount.toLocaleString()}</span>
                </div>
                <div className="mt-2 flex justify-between border-t pt-2 font-bold">
                  <span>Total:</span>
                  <span>LKR {viewingOrder.total.toLocaleString()}</span>
                </div>
              </div>
              {viewingOrder.notes && (
                <div>
                  <h4 className="font-semibold">Notes</h4>
                  <p className="text-sm text-muted-foreground">{viewingOrder.notes}</p>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => generateInvoice(viewingOrder)}>
                  <Download className="mr-2 h-4 w-4" />
                  Download Invoice
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
