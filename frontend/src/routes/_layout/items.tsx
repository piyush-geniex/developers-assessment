import { createFileRoute } from "@tanstack/react-router"
import { Search } from "lucide-react"
import { useMemo } from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface MockItem {
  id: string
  title: string
  description: string | null
}

const mockItems: MockItem[] = [
  { id: "item-001", title: "Landing Page Copy", description: "Write and review the landing page content" },
  { id: "item-002", title: "API Rate Limiter", description: "Implement rate limiting middleware for public endpoints" },
  { id: "item-003", title: "Dark Mode Toggle", description: "Add theme switching support across the app" },
  { id: "item-004", title: "Invoice PDF Export", description: null },
  { id: "item-005", title: "Onboarding Walkthrough", description: "Interactive first-time user guide" },
]

export const Route = createFileRoute("/_layout/items")({
  component: Items,
  head: () => ({
    meta: [
      {
        title: "Items - WorkLog Dashboard",
      },
    ],
  }),
})

function ItemsTable({ data }: { data: MockItem[] }) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">You don't have any items yet</h3>
        <p className="text-muted-foreground">Add a new item to get started</p>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Description</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {item.id}
            </TableCell>
            <TableCell className="font-medium">{item.title}</TableCell>
            <TableCell className="text-muted-foreground max-w-xs truncate">
              {item.description || <span className="italic">No description</span>}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function Items() {
  const items = useMemo(() => mockItems, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Items</h1>
        <p className="text-muted-foreground">Create and manage your items</p>
      </div>
      <ItemsTable data={items} />
    </div>
  )
}
