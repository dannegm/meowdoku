import { useState } from 'react';
import { InfoIcon } from '@phosphor-icons/react';

import { CodeIcon, DeviceIcon } from '@/components/stats/icons';
import { TRACKING_CODES } from '@/constants/tracking';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';

const formatDate = date =>
    new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(date),
    );

const Detail = ({ code, total = 0, uniques = 0, mobile = 0, desktop = 0, last }) => {
    const known = TRACKING_CODES[code];

    return (
        <article className='flex flex-col gap-1 rounded-2xl bg-background p-4 text-left'>
            <h3 className='flex items-center gap-2 font-semibold'>
                <CodeIcon name={code} className='size-5 text-brand' />
                <span className='flex-1'>{known?.label ?? 'Sin nombre'}</span>
                <code className='text-xs font-normal text-muted-foreground'>
                    t={known?.t ?? code}
                </code>
            </h3>
            <p className='text-sm text-muted-foreground'>
                {known?.description ?? 'Código que no está en la lista'}
            </p>
            <p className='flex items-center gap-3 text-sm tabular-nums'>
                <span>
                    {total} visitas · {uniques} personas
                </span>
                <span className='ml-auto flex items-center gap-1' aria-label={`Celular: ${mobile}`}>
                    <DeviceIcon name='mobile' />
                    {mobile}
                </span>
                <span className='flex items-center gap-1' aria-label={`Computadora: ${desktop}`}>
                    <DeviceIcon name='desktop' />
                    {desktop}
                </span>
            </p>
            <p className='text-xs text-muted-foreground'>
                {last && `Última: ${formatDate(last)}`}
                {!last && 'Todavía sin visitas'}
            </p>
        </article>
    );
};

export const SourcesInfo = ({ items }) => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                variant='ghost'
                size='icon'
                aria-label='Detalle de los orígenes'
                onClick={() => setOpen(true)}
            >
                <InfoIcon weight='bold' />
            </Button>
            <Dialog
                open={open}
                onOpenChange={setOpen}
                title='Orígenes'
                description='De dónde llegan las visitas y qué significa cada código.'
            >
                <div className='flex flex-col gap-3 sm:max-h-[60dvh] sm:overflow-y-auto'>
                    {items.map(item => (
                        <Detail key={item.code} {...item} />
                    ))}
                </div>
            </Dialog>
        </>
    );
};
