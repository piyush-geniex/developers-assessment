import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { UsersService } from "@/client"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/hooks/useCustomToast"

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000"
const API_V1 = `${API_BASE}/api/v1`

async function createWorklog(payload: { task_name: string; owner_id: string }): Promise<any> {
  const token = localStorage.getItem("access_token")
  const res = await fetch(`${API_V1}/worklogs/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || "Failed to create worklog")
  }
  return res.json()
}

type FormData = {
  task_name: string
  owner_id: string
}

export default function AddWorklog() {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const { data: usersData } = useQuery({
    queryKey: ["users"],
    queryFn: () => UsersService.readUsers({ skip: 0, limit: 100 }),
    enabled: isOpen,
  })

  const form = useForm<FormData>({
    defaultValues: { task_name: "", owner_id: "" },
  })

  const mutation = useMutation({
    mutationFn: createWorklog,
    onSuccess: () => {
      showSuccessToast("Worklog created successfully")
      form.reset()
      setIsOpen(false)
    },
    onError: (err: Error) => {
      showErrorToast(err.message)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["worklogs"] })
    },
  })

  const onSubmit = (data: FormData) => {
    mutation.mutate({ task_name: data.task_name, owner_id: data.owner_id })
  }

  const users = usersData?.data ?? []

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="my-4" aria-label="Add worklog">
          <Plus className="mr-2" />
          Add Worklog
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Worklog</DialogTitle>
          <DialogDescription>
            Create a new worklog for a task and freelancer.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="task_name"
                rules={{ required: "Task name is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Task name <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Task name" type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="owner_id"
                rules={{ required: "Freelancer is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Freelancer <span className="text-destructive">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!users.length}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select freelancer" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {users.map((u: any) => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.full_name || u.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
