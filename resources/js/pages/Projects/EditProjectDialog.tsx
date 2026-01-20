"use client"

import * as React from "react"
import { useMediaQuery } from "@uidotdev/usehooks"
import { useForm } from "@inertiajs/react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer"

import { StatusSelect } from "./StatusSelect"
import { CategorySelect } from "./CategorySelect"

type User = { id: number; name: string }
type Task = {
    id?: number
    title: string
    description?: string
    status: string
    due_date?: string
    assigned_to?: string
}
type Project = {
    id: number
    title: string
    description: string
    status: string
    due_date: string | null
    categories: string[]
    users: User[]
    tasks?: Task[]
}

type Props = {
    project: Project
    allUsers: User[]
}

export function EditProjectDialog({ project, allUsers }: Props) {
    const [open, setOpen] = React.useState(false)
    const isDesktop = useMediaQuery("(min-width: 768px)")
    const [deletedTaskIds, setDeletedTaskIds] = React.useState<number[]>([])

    const { data, setData, processing, errors, put } = useForm({
        title: project.title,
        description: project.description ?? "",
        status: project.status,
        due_date: project.due_date ?? "",
        categories: project.categories ?? [],
        members: project.users.map(u => u.id),
        tasks: (project.tasks ?? []).map(t => ({
            id: t.id,
            title: t.title,
            description: t.description ?? "",
            status: t.status,
            due_date: t.due_date ? String(t.due_date).substring(0, 10) : "",
            assigned_to: t.assigned_to ?? "",
        })),
        deleted_task_ids: [] as number[],
    })

    // --- Task helpers ---
    const updateTask = (index: number, field: keyof Task, value: any) => {
        const copy = [...data.tasks]
        copy[index] = { ...copy[index], [field]: value }
        setData("tasks", copy)
    }

    const addTask = () => {
        setData("tasks", [
            ...data.tasks,
            { title: "", description: "", status: "pending", due_date: "", assigned_to: "" },
        ])
    }

    const removeTask = (index: number) => {
        const t = data.tasks[index]
        if (t?.id) {
            setDeletedTaskIds(prev => {
                const updated = [...prev, t.id!]
                setData("deleted_task_ids", updated)
                return updated
            })
        }
        const copy = [...data.tasks]
        copy.splice(index, 1)
        setData("tasks", copy)
    }

    // --- Form submit ---
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault()
        put(route("projects.update", project.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success("✅ Project updated successfully.")
                setOpen(false)
            },
            onError: (errs) => {
                if (Object.keys(errs).length > 0) {
                    Object.values(errs).forEach((msg) => {
                        if (typeof msg === "string") toast.error(msg)
                    })
                } else {
                    toast.error("❌ Something went wrong, please check the form.")
                }
                // ❌ Do NOT close the dialog on error
            },
        })
    }

    const Form = (
        <form onSubmit={handleSave} className={cn("grid gap-6")}>
            {/* Project details */}
            <section className="grid gap-4">
                {Object.keys(errors).length > 0 && (
                    <div className="rounded-md bg-red-50 p-3 text-red-700 text-sm">
                        Please fix the errors below before saving.
                    </div>
                )}

                <h3 className="text-base font-semibold">Project</h3>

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
                    {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
                </div>

                <div className="grid gap-2">
                    <Label>Status</Label>
                    <StatusSelect
                        value={data.status}
                        onChange={val => setData("status", val)}
                    />
                    {errors.status && <p className="text-red-500 text-sm">{errors.status}</p>}
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="due_date">Due date</Label>
                    <Input
                        id="due_date"
                        type="date"
                        value={data.due_date || ""}
                        onChange={e => setData("due_date", e.target.value)}
                    />
                    {errors.due_date && <p className="text-red-500 text-sm">{errors.due_date}</p>}
                </div>

                <div className="grid gap-2">
                    <CategorySelect
                        value={data.categories}
                        onChange={val => setData("categories", val)}
                    />
                    {errors.categories && <p className="text-red-500 text-sm">{errors.categories}</p>}
                </div>
            </section>

            {/* Members */}
            <section className="grid gap-3">
                <h3 className="text-base font-semibold">Members</h3>
                <div className="space-y-2">
                    {project.users.map(u => (
                        <div key={u.id} className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={data.members.includes(u.id)}
                                onChange={() => {
                                    const set = new Set(data.members)
                                    if (set.has(u.id)) set.delete(u.id)
                                    else set.add(u.id)
                                    setData("members", Array.from(set))
                                }}
                            />
                            <span>{u.name}</span>
                        </div>
                    ))}
                </div>
                <div className="text-xs text-muted-foreground">
                    Selected: {data.members.length}
                </div>
            </section>

            {/* Tasks */}
            <section className="grid gap-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold">Tasks</h3>
                    <Button type="button" variant="secondary" onClick={addTask}>
                        + Add task
                    </Button>
                </div>

                {data.tasks.length === 0 && (
                    <p className="text-sm text-muted-foreground">No tasks yet.</p>
                )}

                <div className="grid gap-4">
                    {data.tasks.map((t, i) => (
                        <div key={i} className="rounded-lg border p-3 grid gap-3">
                            <div className="flex items-center justify-between gap-2">
                                <Label className="text-sm">Task #{i + 1}</Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => removeTask(i)}
                                >
                                    Remove
                                </Button>
                            </div>

                            <div className="grid md:grid-cols-2 gap-3">
                                <div className="grid gap-2">
                                    <Label>Title</Label>
                                    <Input
                                        value={t.title}
                                        onChange={e => updateTask(i, "title", e.target.value)}
                                        placeholder="Task title"
                                        required
                                    />
                                    {errors[`tasks.${i}.title`] && (
                                        <p className="text-red-500 text-sm">{errors[`tasks.${i}.title`]}</p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <Label>Status</Label>
                                    <StatusSelect
                                        value={t.status}
                                        onChange={val => updateTask(i, "status", val)}
                                    />
                                    {errors[`tasks.${i}.status`] && (
                                        <p className="text-red-500 text-sm">{errors[`tasks.${i}.status`]}</p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <Label>Description</Label>
                                    <Input
                                        value={t.description || ""}
                                        onChange={e => updateTask(i, "description", e.target.value)}
                                        placeholder="Optional description"
                                    />
                                    {errors[`tasks.${i}.description`] && (
                                        <p className="text-red-500 text-sm">{errors[`tasks.${i}.description`]}</p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <Label>Due date</Label>
                                    <Input
                                        type="date"
                                        value={t.due_date || ""}
                                        onChange={e => updateTask(i, "due_date", e.target.value)}
                                    />
                                    {errors[`tasks.${i}.due_date`] && (
                                        <p className="text-red-500 text-sm">{errors[`tasks.${i}.due_date`]}</p>
                                    )}
                                </div>
                                <div className="grid gap-2 md:col-span-2">
                                    <Label>Assigned to (email or name)</Label>
                                    <Input
                                        placeholder="user1@example.com or name"
                                        value={t.assigned_to || ""}
                                        onChange={e => updateTask(i, "assigned_to", e.target.value)}
                                    />
                                    {errors[`tasks.${i}.assigned_to`] && (
                                        <p className="text-red-500 text-sm">{errors[`tasks.${i}.assigned_to`]}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                </Button>
                <Button type="submit" className="text-white" disabled={processing}>
                    Save changes
                </Button>
            </div>
        </form>
    )

    // --- Dialog for desktop ---
    if (isDesktop) {
        return (
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button className="text-white">Edit</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Project</DialogTitle>
                        <DialogDescription>
                            Update project details, members, and tasks.
                        </DialogDescription>
                    </DialogHeader>
                    {Form}
                </DialogContent>
            </Dialog>
        )
    }

    // --- Drawer for mobile ---
    return (
        <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>
                <Button className="text-white">Edit</Button>
            </DrawerTrigger>
            <DrawerContent>
                <DrawerHeader className="text-left">
                    <DrawerTitle>Edit Project</DrawerTitle>
                    <DrawerDescription>
                        Update project details, members, and tasks.
                    </DrawerDescription>
                </DrawerHeader>
                <div className="px-4 max-h-[70vh] overflow-y-auto">{Form}</div>
                <DrawerFooter className="pt-2">
                    <DrawerClose asChild>
                        <Button variant="outline">Close</Button>
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}
