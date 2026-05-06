"use client"

import { useState, type DragEvent, type ReactNode } from "react"
import { GripVertical } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type KanbanStage<TStage extends string> = {
  status: TStage
  label: string
  helper?: string
  accentClassName?: string
}

export type KanbanChip = {
  label: ReactNode
  className?: string
}

type AdminKanbanBoardProps<TItem, TStage extends string> = {
  stages: Array<KanbanStage<TStage>>
  itemsByStage: Record<TStage, TItem[]>
  getItemId: (item: TItem) => string
  onMove: (itemId: string, toStage: TStage) => void
  getTitle: (item: TItem) => ReactNode
  getSubtitle?: (item: TItem) => ReactNode
  getChips?: (item: TItem) => KanbanChip[]
  getMeta?: (item: TItem) => ReactNode
  getFooter?: (item: TItem) => ReactNode
  emptyLabel?: string
  className?: string
  minWidthClassName?: string
}

export function AdminKanbanBoard<TItem, TStage extends string>({
  stages,
  itemsByStage,
  getItemId,
  onMove,
  getTitle,
  getSubtitle,
  getChips,
  getMeta,
  getFooter,
  emptyLabel = "Drop items here",
  className,
  minWidthClassName = "min-w-[1120px]",
}: AdminKanbanBoardProps<TItem, TStage>) {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null)
  const [hoveredStage, setHoveredStage] = useState<TStage | null>(null)

  const handleDragStart = (itemId: string) => {
    setDraggedItemId(itemId)
  }

  const handleDragEnd = () => {
    setDraggedItemId(null)
    setHoveredStage(null)
  }

  const handleDragOver = (stage: TStage, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setHoveredStage((current) => (current === stage ? current : stage))
  }

  const handleDrop = (stage: TStage) => {
    if (draggedItemId) {
      onMove(draggedItemId, stage)
    }
    setDraggedItemId(null)
    setHoveredStage(null)
  }

  return (
    <div className={cn("overflow-x-auto pb-2", className)}>
      <div className={cn("grid gap-4 xl:grid-cols-4", minWidthClassName)}>
        {stages.map((stage) => {
          const stageItems = itemsByStage[stage.status] ?? []

          return (
            <div
              key={stage.status}
              onDragOver={(event) => handleDragOver(stage.status, event)}
              onDrop={() => handleDrop(stage.status)}
              onDragLeave={() => {
                if (hoveredStage === stage.status) {
                  setHoveredStage(null)
                }
              }}
              className={cn(
                "rounded-2xl border bg-muted/30 p-3 transition-colors",
                hoveredStage === stage.status && "border-primary bg-primary/5"
              )}
            >
              <div className={cn("mb-3 h-1 rounded-full", stage.accentClassName || "bg-primary")} />
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{stage.label}</h3>
                    <Badge variant="outline" className="text-[11px]">
                      {stageItems.length}
                    </Badge>
                  </div>
                  {stage.helper && <p className="text-xs text-muted-foreground">{stage.helper}</p>}
                </div>
                <GripVertical className="h-4 w-4 text-muted-foreground" />
              </div>

              <div className="space-y-3">
                {stageItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed bg-background/70 p-4 text-center text-xs text-muted-foreground">
                    {emptyLabel}
                  </div>
                ) : (
                  stageItems.map((item) => {
                    const itemId = getItemId(item)

                    return (
                      <Card
                        key={itemId}
                        draggable
                        onDragStart={() => handleDragStart(itemId)}
                        onDragEnd={handleDragEnd}
                        className={cn(
                          "cursor-grab border shadow-sm transition-all active:cursor-grabbing",
                          draggedItemId === itemId && "scale-[0.98] opacity-60",
                          "hover:-translate-y-0.5 hover:shadow-md"
                        )}
                      >
                        <CardContent className="space-y-3 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="text-sm font-semibold">{getTitle(item)}</div>
                              {getSubtitle && (
                                <div className="text-xs text-muted-foreground">{getSubtitle(item)}</div>
                              )}
                            </div>
                            <GripVertical className="mt-0.5 h-4 w-4 text-muted-foreground" />
                          </div>

                          {getChips && (
                            <div className="flex flex-wrap gap-1.5">
                              {getChips(item).map((chip, index) => (
                                <Badge
                                  key={`${itemId}-chip-${index}`}
                                  variant="outline"
                                  className={cn("text-[11px]", chip.className)}
                                >
                                  {chip.label}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {getMeta && <div className="text-xs text-muted-foreground">{getMeta(item)}</div>}

                          {getFooter && <div className="pt-1">{getFooter(item)}</div>}
                        </CardContent>
                      </Card>
                    )
                  })
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
