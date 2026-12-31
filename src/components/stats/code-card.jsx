import { CodeIcon, DeviceIcon } from '@/components/stats/icons';
import { TRACKING_CODES } from '@/constants/tracking';

const formatDate = date =>
    new Intl.DateTimeFormat('es-MX', { dateStyle: 'short', timeStyle: 'short' }).format(
        new Date(date),
    );

// What the code means and when it was last used show on hover.
export const CodeCard = ({ code, total = 0, uniques = 0, mobile = 0, desktop = 0, last }) => {
    const known = TRACKING_CODES[code];
    const hint = [known?.description, last && `Última: ${formatDate(last)}`]
        .filter(Boolean)
        .join(' · ');

    return (
        <article
            data-block='CodeCard'
            title={hint}
            className='flex min-w-0 flex-col items-center gap-1 rounded-3xl bg-card p-3 text-center'
        >
            <h2 className='flex max-w-full items-center gap-1.5 text-sm text-muted-foreground'>
                <CodeIcon name={code} className='text-brand' />
                <span className='truncate'>{known?.label ?? code}</span>
            </h2>
            <p className='font-heading text-4xl font-semibold tabular-nums'>{total}</p>
            <p className='text-xs text-muted-foreground'>
                {uniques} {uniques === 1 ? 'persona' : 'personas'}
            </p>
            <p className='flex items-center gap-2 text-xs text-muted-foreground tabular-nums'>
                <span className='flex items-center gap-0.5' aria-label={`Celular: ${mobile}`}>
                    <DeviceIcon name='mobile' className='size-3.5' />
                    {mobile}
                </span>
                <span className='flex items-center gap-0.5' aria-label={`Computadora: ${desktop}`}>
                    <DeviceIcon name='desktop' className='size-3.5' />
                    {desktop}
                </span>
            </p>
            <code className='text-[0.65rem] text-muted-foreground'>t={known?.t ?? code}</code>
        </article>
    );
};
