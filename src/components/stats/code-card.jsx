import { TRACKING_CODES } from '@/constants/tracking';

const formatDate = date =>
    new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(date),
    );

export const CodeCard = ({ code, total = 0, uniques = 0, mobile = 0, desktop = 0, last }) => {
    const known = TRACKING_CODES[code];

    return (
        <article data-block='CodeCard' className='flex flex-col gap-2 rounded-3xl bg-card p-4'>
            <header className='flex items-start gap-3'>
                <div className='flex flex-1 flex-col'>
                    <h2 className='font-heading text-lg font-semibold'>
                        {known?.label ?? 'Sin nombre'}
                    </h2>
                    <p className='text-sm text-muted-foreground'>
                        {known?.description ?? 'Código que no está en la lista'}
                    </p>
                </div>
                <code className='rounded-lg bg-background px-2 py-1 text-sm'>
                    t={known?.t ?? code}
                </code>
            </header>
            <p className='flex items-baseline gap-2'>
                <span className='font-heading text-3xl font-semibold'>{total}</span>
                <span className='text-sm text-muted-foreground'>visitas · {uniques} personas</span>
            </p>
            <p className='text-sm text-muted-foreground'>
                Celular {mobile} · Computadora {desktop}
            </p>
            <p className='text-sm text-muted-foreground'>
                {last && `Última: ${formatDate(last)}`}
                {!last && 'Todavía sin visitas'}
            </p>
        </article>
    );
};
