"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "../Projects/StatusBadge"
import { EditTaskDialog } from "./EditTaskDialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { router } from "@inertiajs/react"
import { toast } from "sonner"

type Project = {
  id: number
  title: string
}

export type Task = {
  id: number
  title: string
  description?: string
  status: string
  due_date: string | null
  project: Project
  created_at: string
  updated_at: string
}

export const columns: ColumnDef<Task>[] = [
  {
    accessorKey: "title",
    header: "Task Title",
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => row.original.description ?? "—",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "due_date",
    header: "Due Date",
    cell: ({ row }) => row.original.due_date ?? "—",
  },
  {
    accessorKey: "project.title",
    header: "Project Title",
    cell: ({ row }) => row.original.project?.title ?? "—",
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const task = row.original
      return (
        <div className="flex gap-1 justify-center">
          <EditTaskDialog task={task} />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <p>This will permanently delete the task.</p>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Button
                    variant="destructive"
                    className="text-white"
                    onClick={() =>
                      router.delete(route("tasks.destroy", task.id), {
                        onSuccess: () =>
                          toast.success("Task removed successfully."),
                        onError: () => toast.error("Failed to remove task."),
                      })
                    }
                  >
                    Delete
                  </Button>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )
    },
  },
]
