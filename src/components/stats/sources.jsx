import { CodeIcon } from '@/components/stats/icons';
import { SourcesInfo } from '@/components/stats/sources-info';
import { TRACKING_CODES } from '@/constants/tracking';

// One card per origin with just its name and figure; the rest is behind the info button.
export const Sources = ({ items }) => (
    <section data-block='Sources' className='flex flex-col gap-2'>
        <header className='flex items-center justify-between'>
            <h2 className='font-heading text-lg font-semibold'>Orígenes</h2>
            <SourcesInfo items={items} />
        </header>
        <div className='grid gap-3 sm:grid-cols-3'>
            {items.map(({ code, total = 0, uniques = 0 }) => (
                <article key={code} className='flex flex-col gap-3 rounded-3xl bg-card p-5'>
                    <h3 className='flex items-center justify-between gap-2 text-muted-foreground'>
                        <span className='truncate'>
                            {TRACKING_CODES[code]?.label ?? `t=${code}`}
                        </span>
                        <CodeIcon name={code} className='size-5' />
                    </h3>
                    <p className='flex items-baseline gap-2'>
                        <span className='font-heading text-5xl font-semibold tabular-nums'>
                            {total}
                        </span>
                        <span className='text-sm text-muted-foreground'>
                            {uniques} {uniques === 1 ? 'persona' : 'personas'}
                        </span>
                    </p>
                </article>
            ))}
        </div>
    </section>
);
