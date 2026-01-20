"use client"

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card"
import { UsersRound, BadgeCheck, ClipboardList, UserRoundPlus } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { router, useForm } from "@inertiajs/react"

import { StatusBadge } from "./StatusBadge"
import { CategoryBadge } from "./CategoryBadge"
import { EditProjectDialog } from "./EditProjectDialog"

import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
} from "@/components/ui/dialog"

import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { StatusSelect } from "./StatusSelect"

type User = { id: number; name: string }

export type Project = {
    id: number
    title: string
    description: string
    status: string
    due_date: string | null
    owner_id: number
    users: User[]
    categories: string[]
}

export const columns = (
    authUserId: number,
    allUsers: User[],
): ColumnDef<Project>[] => [
        { accessorKey: "title", header: "Title" },
        { accessorKey: "description", header: "Description" },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => <StatusBadge status={row.original.status} />,
        },
        {
            accessorKey: "categories",
            header: "Categories",
            cell: ({ row }) => (
                <div className="flex justify-center gap-1">
                    {row.original.categories?.map((cat) => (
                        <CategoryBadge key={cat} category={cat} />
                    ))}
                </div>
            ),
        },
        {
            accessorKey: "due_date",
            header: "Due Date",
            cell: ({ row }) => row.original.due_date ?? "—",
        },
        {
            id: "members",
            header: "Members",
            cell: ({ row }) => {
                const project = row.original
                return (
                    <HoverCard>
                        <HoverCardTrigger asChild>
                            <Button variant="link" className="p-0">
                                <UsersRound />
                            </Button>
                        </HoverCardTrigger>
                        <HoverCardContent className="w-64">
                            <h4 className="text-sm font-semibold">Project Members</h4>
                            <div className="flex flex-col gap-2">
                                {project.users.map((user) => (
                                    <div key={user.id} className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarFallback>{user.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <span className="text-sm font-medium">{user.name}</span>
                                        {user.id === project.owner_id && (
                                            <Tooltip>
                                                <TooltipTrigger>
                                                    <BadgeCheck />
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <span className="text-white">Owner</span>
                                                </TooltipContent>
                                            </Tooltip>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </HoverCardContent>
                    </HoverCard>
                )
            },
        },
        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => {
                const project = row.original
                const [openMember, setOpenMember] = React.useState(false)
                const [openTask, setOpenTask] = React.useState(false)

                // 🔹 Each row has its own forms
                const addMemberForm = useForm({ user_ids: "" })
                const addTaskForm = useForm({
                    title: "",
                    description: "",
                    status: "pending",
                    due_date: "",
                    assigned_to: "",
                    categories: [] as string[],
                })

                function submitAddMember(e: React.FormEvent) {
                    e.preventDefault()
                    addMemberForm.post(route("projects.add-member", { project: project.id }), {
                        onSuccess: () => {
                            addMemberForm.reset()
                            setOpenMember(false)
                        },
                    })
                }

                function submitAddTask(e: React.FormEvent) {
                    e.preventDefault()
                    const data = new FormData()
                    data.append("title", addTaskForm.data.title)
                    data.append("description", addTaskForm.data.description)
                    data.append("status", addTaskForm.data.status)
                    data.append("due_date", addTaskForm.data.due_date)
                    data.append("project_id", project.id.toString())

                    const assignedUsers = addTaskForm.data.assigned_to
                        .split(",")
                        .map((val) => val.trim())
                        .filter(Boolean)

                    assignedUsers.forEach((userId, idx) => {
                        data.append(`assigned_to[${idx}]`, userId)
                    })

                    router.post(route("tasks.store"), data, {
                        onSuccess: () => {
                            addTaskForm.reset()
                            setOpenTask(false)
                        },
                    })
                }

                return (
                    <div className="flex justify-center gap-1">
                        {/* Add Member */}
                        {project.owner_id === authUserId && (
                            <Dialog open={openMember} onOpenChange={setOpenMember}>
                                <DialogTrigger asChild>
                                    <Button variant="secondary">
                                        Add Member <UserRoundPlus size={60} strokeWidth={2.75} />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <form onSubmit={submitAddMember}>
                                        <DialogHeader>
                                            <DialogTitle>Add Members</DialogTitle>
                                            <DialogDescription>Add members to the project</DialogDescription>
                                        </DialogHeader>
                                        <Label>Members</Label>
                                        <Input
                                            placeholder="email or name"
                                            value={addMemberForm.data.user_ids}
                                            onChange={(e) => addMemberForm.setData("user_ids", e.target.value)}
                                        />
                                        <DialogFooter>
                                            <DialogClose asChild>
                                                <Button variant="outline">Cancel</Button>
                                            </DialogClose>
                                            <Button type="submit" className="text-white">
                                                Add Members
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}

                        {/* Add Task */}
                        {project.owner_id === authUserId && (
                            <Dialog open={openTask} onOpenChange={setOpenTask}>
                                <DialogTrigger asChild>
                                    <Button variant="secondary">
                                        Add Task <ClipboardList size={60} strokeWidth={2.25} />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                    <form onSubmit={submitAddTask}>
                                        <DialogHeader>
                                            <DialogTitle>Add Task</DialogTitle>
                                            <DialogDescription>Add tasks related to this project</DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4">
                                            <div className="grid gap-3">
                                                <Label>Title</Label>
                                                <Input
                                                    value={addTaskForm.data.title}
                                                    onChange={(e) => addTaskForm.setData("title", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="grid gap-3">

                                                <Label>Description</Label>
                                                <Input
                                                    value={addTaskForm.data.description}
                                                    onChange={(e) => addTaskForm.setData("description", e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="grid gap-3">
                                                <Label>Status</Label>
                                                <StatusSelect
                                                    value={addTaskForm.data.status}
                                                    onChange={(val) => addTaskForm.setData("status", val)}
                                                />
                                            </div>
                                            <div className="grid gap-3">

                                                <Label>Due Date</Label>
                                                <Input
                                                    type="date"
                                                    value={addTaskForm.data.due_date}
                                                    onChange={(e) => addTaskForm.setData("due_date", e.target.value)}
                                                />
                                            </div>
                                            <div className="grid gap-3">

                                                <Label>Assign To (comma separated)</Label>
                                                <Input
                                                    placeholder="user1@example.com, user2@example.com"
                                                    value={addTaskForm.data.assigned_to}
                                                    onChange={(e) => addTaskForm.setData("assigned_to", e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <DialogClose asChild>
                                                <Button variant="outline">Cancel</Button>
                                            </DialogClose>
                                            <Button type="submit" className="text-white">
                                                Add Task
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}

                        {/* Edit */}
                        {project.owner_id === authUserId && (
                            <EditProjectDialog project={project} allUsers={allUsers} />
                        )}

                        {/* Delete */}
                        {project.owner_id === authUserId && (
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive" className="text-white">
                                        Delete
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <p>This will permanently delete the project and all related tasks and members.</p>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction asChild>
                                            <Button
                                                variant="destructive"
                                                className="text-white"
                                                onClick={() => router.delete(`/projects/${project.id}`)}
                                            >
                                                Delete
                                            </Button>
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                    </div>
                )
            },
        },
    ]

