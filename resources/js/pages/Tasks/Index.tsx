import AppLayout from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
import TasksTable from './TasksTable';
import { Toaster } from 'sonner';

const Index = () => {
    const { tasks, authUserId } = usePage().props as {
        tasks: any[],
        authUserId: number,
    };

    return (
        <AppLayout>
            <Toaster richColors position="top-right" closeButton duration={4000} />
            <Head title="Tasks" />
            <TasksTable tasks={tasks} authUserId={authUserId} />
        </AppLayout>
    );
};

export default Index;
