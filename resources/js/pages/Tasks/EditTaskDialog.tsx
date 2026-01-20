"use client"

import * as React from "react"
import { useForm } from "@inertiajs/react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { StatusSelect } from "../Projects/StatusSelect"

type Task = {
    id: number
    title: string
    description?: string
    status: string
    due_date?: string | null
}

export function EditTaskDialog({ task }: { task: Task }) {
    const [open, setOpen] = React.useState(false)

    const { data, setData, put, processing, errors } = useForm({
        title: task.title,
        description: task.description ?? "",
        status: task.status,
        due_date: task.due_date ? task.due_date.substring(0, 10) : "",
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        put(route("tasks.update", task.id), {
            onSuccess: () => {
                toast.success("Task updated successfully.")
                setOpen(false)
            },
            onError: () => {
                toast.error("Failed to update task.")
            }
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="text-white">Edit</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Edit Task</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            value={data.title}
                            onChange={e => setData("title", e.target.value)}
                        />
                        {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={data.description}
                            onChange={e => setData("description", e.target.value)}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label>Status</Label>
                        <StatusSelect
                            value={data.status}
                            onChange={val => setData("status", val)}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="due_date">Due Date</Label>
                        <Input
                            id="due_date"
                            type="date"
                            value={data.due_date || ""}
                            onChange={e => setData("due_date", e.target.value)}
                        />
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" className="text-white" disabled={processing}>
                            Save
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}

