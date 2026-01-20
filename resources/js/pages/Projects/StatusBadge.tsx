import { Badge } from "@/components/ui/badge"
import { CircleEllipsis, CircleCheck, CircleX, Loader } from "lucide-react"
import React from "react"

export function StatusBadge({ status }: { status: string }) {
    const map: Record<
        string,
        { badgeClass: string; icon: React.ReactNode }
    > = {
        pending: {
            badgeClass: "bg-gray-500 text-white font-semibold",
            icon: <CircleEllipsis className="w-6 h-6" strokeWidth={2.25} />,
        },
        in_progress: {
            badgeClass: "bg-blue-500 text-white font-semibold",
            icon: <Loader className="w-6 h-6 " strokeWidth={2.25} />,
        },
        done: {
            badgeClass: "bg-green-500 text-white font-semibold",
            icon: <CircleCheck className="w-6 h-6" strokeWidth={2.25} />,
        },
        cancelled: {
            badgeClass: "bg-red-500 text-white font-semibold",
            icon: <CircleX className="w-6 h-6" strokeWidth={2.25} />,
        },
    }

    const current = map[status] || {
        badgeClass: "bg-gray-300 text-black",
        icon: null,
    }

    return (
        <div className="flex items-center gap-1">
            {current.icon}
            <Badge className={`${current.badgeClass} p-1 `}>
                {status.replace("_", " ")}
            </Badge>
        </div>
    )
}
