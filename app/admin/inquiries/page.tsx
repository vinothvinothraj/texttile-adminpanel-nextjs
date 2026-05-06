"use client"

import { useState, useEffect, useMemo } from "react"
import { Search, Eye, Trash2, Mail, Phone, MessageSquare, CheckCircle, Clock, XCircle, LayoutGrid, Table2 } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useLocalStorage } from "@/hooks/use-local-storage"
import { useTablePagination } from "@/hooks/use-table-pagination"
import { TablePagination } from "@/components/admin/table-pagination"
import { AdminKanbanBoard, type KanbanStage } from "@/components/admin/admin-kanban-board"
import { Inquiry, InquiryStatus } from "@/lib/types"
import { initialInquiries } from "@/lib/admin-seed"

const statusColors: Record<InquiryStatus, string> = {
  new: "bg-blue-100 text-blue-800",
  "in-progress": "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
}

const statusIcons: Record<InquiryStatus, React.ReactNode> = {
  new: <MessageSquare className="h-4 w-4" />,
  "in-progress": <Clock className="h-4 w-4" />,
  resolved: <CheckCircle className="h-4 w-4" />,
  closed: <XCircle className="h-4 w-4" />,
}

const inquiryKanbanStages: Array<KanbanStage<InquiryStatus>> = [
  { status: "new", label: "New", helper: "Fresh inquiries", accentClassName: "bg-blue-500" },
  { status: "in-progress", label: "In Progress", helper: "Being handled", accentClassName: "bg-yellow-500" },
  { status: "resolved", label: "Resolved", helper: "Completed replies", accentClassName: "bg-green-500" },
  { status: "closed", label: "Closed", helper: "Archived items", accentClassName: "bg-slate-500" },
]

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useLocalStorage<Inquiry[]>("textile-inquiries", initialInquiries)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table")
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [viewingInquiry, setViewingInquiry] = useState<Inquiry | null>(null)
  const [responseText, setResponseText] = useState("")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const filteredInquiries = inquiries.filter((inquiry) => {
    const matchesSearch =
      inquiry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inquiry.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inquiry.subject.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || inquiry.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const {
    currentPage,
    endItem,
    paginatedItems: paginatedInquiries,
    setCurrentPage,
    startItem,
    totalItems,
    totalPages,
  } = useTablePagination(filteredInquiries, {
    pageSize: 10,
    resetKey: `${searchTerm}|${statusFilter}`,
  })

  const inquiriesByStatus = useMemo(() => {
    const groups = {
      new: [],
      "in-progress": [],
      resolved: [],
      closed: [],
    } as Record<InquiryStatus, Inquiry[]>

    filteredInquiries.forEach((inquiry) => {
      groups[inquiry.status].push(inquiry)
    })

    return groups
  }, [filteredInquiries])

  const handleView = (inquiry: Inquiry) => {
    setViewingInquiry(inquiry)
    setResponseText(inquiry.response || "")
    setIsViewDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this inquiry?")) {
      setInquiries(inquiries.filter((i) => i.id !== id))
    }
  }

  const updateInquiryStatus = (id: string, status: InquiryStatus) => {
    setInquiries(
      inquiries.map((i) =>
        i.id === id ? { ...i, status } : i
      )
    )
  }

  const handleRespond = () => {
    if (!viewingInquiry || !responseText) return

    setInquiries(
      inquiries.map((i) =>
        i.id === viewingInquiry.id
          ? {
              ...i,
              response: responseText,
              respondedAt: new Date().toISOString(),
              status: "in-progress" as InquiryStatus,
            }
          : i
      )
    )
    setViewingInquiry({
      ...viewingInquiry,
      response: responseText,
      respondedAt: new Date().toISOString(),
      status: "in-progress",
    })
  }

  const handleResolve = () => {
    if (!viewingInquiry) return

    setInquiries(
      inquiries.map((i) =>
        i.id === viewingInquiry.id
          ? { ...i, status: "resolved" as InquiryStatus }
          : i
      )
    )
    setViewingInquiry({ ...viewingInquiry, status: "resolved" })
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">New</CardTitle>
            <MessageSquare className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-blue-600">
              {inquiries.filter((i) => i.status === "new").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-yellow-600">
              {inquiries.filter((i) => i.status === "in-progress").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-green-600">
              {inquiries.filter((i) => i.status === "resolved").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{inquiries.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="inline-flex self-start rounded-lg border bg-muted p-1">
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
            <div className="relative w-full lg:flex-1 lg:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search inquiries..."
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
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {viewMode === "table" ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedInquiries.map((inquiry) => (
                      <TableRow key={inquiry.id}>
                        <TableCell className="font-medium">{inquiry.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{inquiry.name}</div>
                            <div className="text-sm text-muted-foreground">{inquiry.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs truncate">{inquiry.subject}</div>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={inquiry.status}
                            onValueChange={(value: InquiryStatus) => updateInquiryStatus(inquiry.id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <Badge className={statusColors[inquiry.status]}>
                                <span className="flex items-center gap-1">
                                  {statusIcons[inquiry.status]}
                                  {inquiry.status}
                                </span>
                              </Badge>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="in-progress">In Progress</SelectItem>
                              <SelectItem value="resolved">Resolved</SelectItem>
                              <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>{new Date(inquiry.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleView(inquiry)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(inquiry.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredInquiries.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                          No inquiries found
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
              stages={inquiryKanbanStages}
              itemsByStage={inquiriesByStatus}
              getItemId={(inquiry) => inquiry.id}
              onMove={updateInquiryStatus}
              emptyLabel="Drop inquiries here"
              minWidthClassName="min-w-[980px]"
              getTitle={(inquiry) => inquiry.name}
              getSubtitle={(inquiry) => inquiry.subject}
              getChips={(inquiry) => [
                { label: inquiry.email },
                ...(inquiry.phone ? [{ label: inquiry.phone }] : []),
              ]}
              getMeta={(inquiry) => new Date(inquiry.createdAt).toLocaleString()}
              getFooter={(inquiry) => (
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => handleView(inquiry)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(inquiry.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Inquiry Details - {viewingInquiry?.id}</DialogTitle>
          </DialogHeader>
          {viewingInquiry && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold">Customer Information</h4>
                  <p className="text-sm">{viewingInquiry.name}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {viewingInquiry.email}
                  </div>
                  {viewingInquiry.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      {viewingInquiry.phone}
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold">Inquiry Information</h4>
                  <p className="text-sm">Status: <Badge className={statusColors[viewingInquiry.status]}>{viewingInquiry.status}</Badge></p>
                  <p className="text-sm">Date: {new Date(viewingInquiry.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold">Subject</h4>
                <p className="text-sm">{viewingInquiry.subject}</p>
              </div>

              <div>
                <h4 className="font-semibold">Message</h4>
                <p className="whitespace-pre-wrap rounded-lg bg-muted p-3 text-sm">{viewingInquiry.message}</p>
              </div>

              {viewingInquiry.response && (
                <div>
                  <h4 className="font-semibold">Response</h4>
                  <p className="whitespace-pre-wrap rounded-lg bg-green-50 p-3 text-sm">{viewingInquiry.response}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Responded on {new Date(viewingInquiry.respondedAt!).toLocaleString()}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="response">Your Response</Label>
                <Textarea
                  id="response"
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Type your response to the customer..."
                  rows={4}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={handleRespond} disabled={!responseText}>
                  <Mail className="mr-2 h-4 w-4" />
                  Save Response
                </Button>
                {viewingInquiry.status !== "resolved" && (
                  <Button onClick={handleResolve}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Mark as Resolved
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
