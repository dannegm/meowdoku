import { cn } from '@/helpers/utils';

const Block = ({ className }) => (
    <div className={cn('animate-pulse rounded-3xl bg-card', className)} />
);

// Takes the shape of the panel while the figures arrive.
export const StatsSkeleton = () => (
    <div
        data-block='StatsSkeleton'
        role='status'
        aria-label='Cargando estadísticas'
        className='flex flex-col gap-4'
    >
        <div className='flex gap-3'>
            {[0, 1, 2].map(item => (
                <Block key={item} className='h-24 flex-1' />
            ))}
        </div>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {[0, 1, 2].map(item => (
                <Block key={item} className='h-44' />
            ))}
        </div>
        <Block className='h-72' />
    </div>
);
