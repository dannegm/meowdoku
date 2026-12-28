import { LEVEL_GROUPS } from '@/helpers/levels';
import { Button } from '@/ui/button';

const scrollToSize = size =>
    document.getElementById(`size-${size}`)?.scrollIntoView({ behavior: 'smooth' });

export const SizeNav = () => (
    <nav
        data-block='SizeNav'
        aria-label='Ir a un tamaño'
        className='sticky top-0 z-20 -mx-4 flex scrollbar-none gap-2 overflow-x-auto bg-background/90 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-3 backdrop-blur-sm'
    >
        {LEVEL_GROUPS.map(group => (
            <Button
                key={group.size}
                variant='secondary'
                className='h-10 px-4 text-base'
                onClick={() => scrollToSize(group.size)}
            >
                {group.size}×{group.size}
            </Button>
        ))}
    </nav>
);
