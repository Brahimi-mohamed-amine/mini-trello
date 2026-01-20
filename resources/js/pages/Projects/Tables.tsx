"use client"

import { DataTable } from "@/components/ui/data-table"
import { columns } from "./columns"

export default function ProjectsTable({
    projects,
    authUserId,
    allUsers,
}: {
    projects: any[]
    authUserId: number
    allUsers: any[]
}) {
    return (
        <DataTable
            columns={columns(authUserId, allUsers)}
            data={projects}
            filterColumn={["title", "description"]}
            searchPlaceholder="Search projects..."
        />
    )
}
