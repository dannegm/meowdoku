import { CodeIcon } from '@/components/stats/icons';
import { TRACKING_CODES } from '@/constants/tracking';

// One row per origin: name, visits and its share of them all.
export const Sources = ({ items, total }) => (
    <section data-block='Sources' className='flex flex-col gap-5 rounded-3xl bg-card p-5'>
        {items.map(({ code, total: visits = 0, uniques = 0 }) => (
            <article key={code} className='flex flex-col gap-2'>
                <div className='flex items-center gap-3'>
                    <CodeIcon name={code} className='size-5 text-brand' />
                    <h2 className='flex min-w-0 flex-1 items-baseline gap-2'>
                        <span className='truncate font-semibold'>
                            {TRACKING_CODES[code]?.label ?? 'Sin nombre'}
                        </span>
                        <code className='text-xs text-muted-foreground'>
                            t={TRACKING_CODES[code]?.t ?? code}
                        </code>
                    </h2>
                    <span className='text-xs text-muted-foreground'>
                        {uniques} {uniques === 1 ? 'persona' : 'personas'}
                    </span>
                    <span className='min-w-10 text-right font-heading text-2xl font-semibold tabular-nums'>
                        {visits}
                    </span>
                </div>
                <div className='h-1 rounded-full bg-background'>
                    <div
                        className='h-full w-(--share) rounded-full bg-brand'
                        style={{ '--share': `${total ? (visits / total) * 100 : 0}%` }}
                    />
                </div>
            </article>
        ))}
    </section>
);
