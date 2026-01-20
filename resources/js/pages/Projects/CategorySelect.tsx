import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Separator } from "@/components/ui/separator"
import { Layers, Code2, PenTool, Server, Bug } from "lucide-react"

const categories = [
    { value: "frontend", label: "Frontend", icon: <Layers className="h-4 w-4" /> },
    { value: "backend", label: "Backend", icon: <Code2 className="h-4 w-4" /> },
    { value: "design", label: "Design", icon: <PenTool className="h-4 w-4" /> },
    { value: "devops", label: "DevOps", icon: <Server className="h-4 w-4" /> },
    { value: "testing", label: "Testing", icon: <Bug className="h-4 w-4" /> },
]

export function CategorySelect({ value, onChange }: { value: string[]; onChange: (val: string[]) => void }) {
    return (
        <div className="space-y-2">
            <h4 className="text-sm font-medium">Categories</h4>
            <Separator className="my-2" />
            <ToggleGroup
                type="multiple"
                size="lg"
                value={value}
                onValueChange={onChange}
                className="flex flex-wrap"
            >
                {categories.map((cat) => (
                    <ToggleGroupItem key={cat.value} value={cat.value} aria-label={cat.label} className="mx-1 rounded-2xl">
                        <div className="flex items-center gap-2">
                            {cat.icon}
                            <span>{cat.label}</span>
                        </div>
                    </ToggleGroupItem>
                ))}

            </ToggleGroup>
        </div>
    )
}

