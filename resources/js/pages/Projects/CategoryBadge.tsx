import { Badge } from "@/components/ui/badge"
import { Layers, Code2, PenTool, Server, Bug } from "lucide-react"
import { ReactNode } from "react"

const categoryIcons: Record<string, ReactNode> = {
  frontend: <Layers className="h-3 w-3" />,
  backend: <Code2 className="h-3 w-3" />,
  design: <PenTool className="h-3 w-3" />,
  devops: <Server className="h-3 w-3" />,
  testing: <Bug className="h-3 w-3" />,
}

export function CategoryBadge({ category }: { category: string }) {
  return (
    <Badge variant="secondary" className="flex items-center gap-1 px-2 text-xs">
      {categoryIcons[category] ?? null}
      <span className="capitalize">{category}</span>
    </Badge>
  )
}

