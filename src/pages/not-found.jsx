import { Link } from '@tanstack/react-router';

import { PlayCat } from '@/components/play-cat';
import { Button } from '@/ui/button';

export const NotFoundPage = () => (
    <main className='flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center'>
        <PlayCat mood='upset' className='size-32' />
        <h1 className='text-2xl font-semibold'>Aquí no hay ningún gato</h1>
        <Button render={<Link to='/' />} nativeButton={false}>
            Ver niveles
        </Button>
    </main>
);
