import { useState } from 'react';

import { cn } from '@/helpers/utils';

// The day comes as `YYYY-MM-DD`; noon keeps it on that date in any time zone.
const formatDay = day =>
    new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(
        new Date(`${day}T12:00`),
    );

const visits = total => `${total} ${total === 1 ? 'visita' : 'visitas'}`;

export const DailyChart = ({ days }) => {
    const [picked, setPicked] = useState(null);
    const current = picked ?? days.at(-1);
    const max = Math.max(1, ...days.map(day => day.total));

    return (
        <section data-block='DailyChart' className='flex flex-col gap-3 rounded-3xl bg-card p-4'>
            <header className='flex flex-col'>
                <h2 className='font-heading text-lg font-semibold'>Visitas por día</h2>
                <p className='text-sm text-muted-foreground'>
                    {formatDay(current.day)}: {visits(current.total)}
                </p>
            </header>
            <div className='flex h-40 items-stretch gap-0.5 border-b border-muted-foreground/30'>
                {days.map(day => (
                    <button
                        key={day.day}
                        type='button'
                        aria-label={`${formatDay(day.day)}: ${visits(day.total)}`}
                        onPointerEnter={() => setPicked(day)}
                        onClick={() => setPicked(day)}
                        className='flex flex-1 items-end outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    >
                        <span
                            className={cn('h-(--height) w-full rounded-t-sm bg-brand', {
                                'bg-foreground': day.day === current.day,
                            })}
                            style={{ '--height': `${(day.total / max) * 100}%` }}
                        />
                    </button>
                ))}
            </div>
            <p className='flex justify-between text-xs text-muted-foreground'>
                <span>{formatDay(days[0].day)}</span>
                <span>Máximo: {max}</span>
                <span>Hoy</span>
            </p>
            <details className='text-sm'>
                <summary className='text-muted-foreground'>Ver como tabla</summary>
                <table className='mt-2 w-full tabular-nums'>
                    <tbody>
                        {days.toReversed().map(day => (
                            <tr key={day.day}>
                                <td>{formatDay(day.day)}</td>
                                <td className='text-right'>{day.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </details>
        </section>
    );
};
