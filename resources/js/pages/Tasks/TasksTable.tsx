"use client"

import { DataTable } from "@/components/ui/data-table"
import { columns, Task } from "./columns"

export default function TasksTable({ tasks }: { tasks: Task[] }) {
  return (
    <DataTable
      columns={columns}
      data={tasks}
      filterColumn={["title", "description"]} // 🔎 search both
      searchPlaceholder="Search tasks..."
    />
  )
}
