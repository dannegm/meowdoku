import { SourceCard } from '@/components/stats/source-card';

export const Sources = ({ items }) => (
    <section data-block='Sources' className='flex flex-col gap-2'>
        <h2 className='font-heading text-lg font-semibold'>Personas por origen</h2>
        {/* `items-start` lets one card grow without stretching its neighbors. */}
        <div className='grid items-start gap-3 sm:grid-cols-3'>
            {items.map(item => (
                <SourceCard key={item.code} {...item} />
            ))}
        </div>
    </section>
);
