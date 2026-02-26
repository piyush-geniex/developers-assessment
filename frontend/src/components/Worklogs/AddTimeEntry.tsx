import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/hooks/useCustomToast"

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000"
const API_V1 = `${API_BASE}/api/v1`

async function createTimeEntry(
  worklogId: string,
  payload: { hours: number; rate: number; entry_date: string }
): Promise<any> {
  const token = localStorage.getItem("access_token")
  const res = await fetch(`${API_V1}/worklogs/${worklogId}/entries/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || "Failed to add time entry")
  }
  return res.json()
}

type FormData = {
  hours: string
  rate: string
  entry_date: string
}

export default function AddTimeEntry({ worklogId }: { worklogId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const form = useForm<FormData>({
    defaultValues: {
      hours: "",
      rate: "",
      entry_date: new Date().toISOString().slice(0, 10),
    },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      createTimeEntry(worklogId, {
        hours: Number(data.hours),
        rate: Number(data.rate),
        entry_date: data.entry_date,
      }),
    onSuccess: () => {
      showSuccessToast("Time entry added")
      form.reset({
        hours: "",
        rate: "",
        entry_date: new Date().toISOString().slice(0, 10),
      })
      setIsOpen(false)
    },
    onError: (err: Error) => {
      showErrorToast(err.message)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["worklog", worklogId] })
      queryClient.invalidateQueries({ queryKey: ["worklogs"] })
    },
  })

  const onSubmit = (data: FormData) => {
    const h = Number(data.hours)
    const r = Number(data.rate)
    if (isNaN(h) || h < 0 || isNaN(r) || r < 0) {
      showErrorToast("Hours and rate must be non-negative numbers")
      return
    }
    mutation.mutate(data)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" aria-label="Add time entry">
          <Plus className="mr-2" />
          Add time entry
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add time entry</DialogTitle>
          <DialogDescription>
            Log hours and rate for this worklog.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="hours"
                rules={{ required: "Hours is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hours *</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.25" min={0} placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rate"
                rules={{ required: "Rate is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rate *</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min={0} placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="entry_date"
                rules={{ required: "Date is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={mutation.isPending}
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
              <LoadingButton type="submit" loading={mutation.isPending}>
                Save
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
