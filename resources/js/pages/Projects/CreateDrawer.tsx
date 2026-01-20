import { StatusSelect } from "./StatusSelect"
import {
    Drawer,
    DrawerTrigger,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerDescription,
    DrawerFooter,
    DrawerClose,
} from "@/components/ui/drawer"

import { Button } from "@/components/ui/button"
import { useForm } from '@inertiajs/react'
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CategorySelect } from "./CategorySelect"
import { BadgePlus } from "lucide-react"

const CreateDrawer = () => {
    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        description: '',
        status: '',
        due_date: '',
        members: '',
        categories: [],
    })

    function submit(e: React.FormEvent) {
        e.preventDefault()
        post('/projects', {
            onSuccess: (page) => {
                if (page.props.project) {
                    setData('id', page.props.project.id)
                }
                reset();
            },
        });
    }
    return (
        <Drawer>
            <DrawerTrigger asChild>
                <Button className='w-60 ml-auto mt-2 text-white'>
                    Create Project
                    <BadgePlus size={44} strokeWidth={2.25} />
                </Button>
            </DrawerTrigger>
            <DrawerContent>
                <DrawerHeader>
                    <DrawerTitle className='text-center m-auto'>Projects</DrawerTitle>
                    <DrawerDescription className='m-auto'>hello</DrawerDescription>
                </DrawerHeader>
                <form onSubmit={submit} className="space-y-4 w-200 m-auto">
                    {/* Title */}
                    <div className="space-y-1">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            value={data.title}
                            onChange={e => setData('title', e.target.value)}
                        />
                        {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={data.description}
                            onChange={e => setData('description', e.target.value)}
                            className="h-12"
                        />
                        {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
                    </div>

                    {/* Status */}
                    <div className="space-y-1 flex-row">
                        <StatusSelect value={data.status} onChange={(val) => setData("status", val)} />
                        {errors.status && <p className="text-red-500 text-sm">{errors.status}</p>}
                        {/* Due Date */}
                        <Label htmlFor="due_date" className="ml-4 mr-2">Due Date</Label>
                        <Input
                            className="inline w-[400]"
                            type="date"
                            id="due_date"
                            value={data.due_date}
                            onChange={e => setData('due_date', e.target.value)}
                        />
                        {errors.due_date && <p className="text-red-500 text-sm">{errors.due_date}</p>}

                    </div>

                    {/* Members */}
                    <div className="space-y-1">
                        <Label htmlFor="members">Members</Label>
                        <Input
                            id="members"
                            value={data.members}
                            onChange={e => setData('members', e.target.value)}
                            placeholder="Comma-separated names or IDs"
                        />
                        {errors.members && <p className="text-red-500 text-sm">{errors.members}</p>}
                    </div>
                    {/* Members */}

                    <div className="space-y-1">
                        <CategorySelect
                            value={data.categories || []}
                            onChange={(val) => setData("categories", val)}
                        />
                        {errors.categories && <p className="text-red-500 text-sm">{errors.categories}</p>}
                    </div>


                    <DrawerFooter className="flex-row justify-end">
                        <Button type="submit" disabled={processing} variant='default' className='w-60  text-white'>Submit</Button>
                        <DrawerClose asChild>
                            <Button variant="outline" className='w-60'>Cancel</Button>
                        </DrawerClose>
                    </DrawerFooter>
                </form>
            </DrawerContent>
        </Drawer>
    )
}

export default CreateDrawer;
