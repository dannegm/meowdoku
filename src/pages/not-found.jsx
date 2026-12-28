import { Link } from '@tanstack/react-router';

import { CatIcon } from '@/components/cat-icon';
import { Button } from '@/ui/button';

export const NotFoundPage = () => (
    <main className='flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center'>
        <CatIcon className='size-16 text-brand' />
        <h1 className='font-heading text-xl font-bold'>Aquí no hay ningún gato</h1>
        <Button render={<Link to='/' />} nativeButton={false}>
            Ver niveles
        </Button>
    </main>
);
