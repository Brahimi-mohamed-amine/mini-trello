import AppLayout from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
import CreateDrawer from './CreateDrawer';
import Tables from './Tables';
import { SuccessAlert } from '../SuccessAlert';
import { Toaster } from 'sonner';

const Index = () => {
    const { projects, authUserId, flash } = usePage().props as {
        projects: Project[],
        authUserId: number,
        flash?: { success?: string, error?: string }
    };

    return (
        <AppLayout>
            <Toaster richColors position="top-right" closeButton duration={4000} />
            <Head title="Projects" />
            {flash?.success && (
                    <SuccessAlert message={flash.success} />
            )}

            <CreateDrawer />
            <Tables projects={projects} authUserId={authUserId} />
        </AppLayout>
    );
};

export default Index;
