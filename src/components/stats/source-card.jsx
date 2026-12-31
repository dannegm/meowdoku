import { useState } from 'react';
import { InfoIcon } from '@phosphor-icons/react';

import { CodeIcon, DeviceIcon } from '@/components/stats/icons';
import { TRACKING_CODES } from '@/constants/tracking';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/helpers/utils';
import { Button } from '@/ui/button';
import { Drawer, DrawerContent } from '@/ui/drawer';

const formatDate = date =>
    new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(date),
    );

const Detail = ({ code, total = 0, uniques = 0, mobile = 0, desktop = 0, last, badge }) => (
    <div className='flex flex-col gap-2 text-left text-sm'>
        <p className='text-muted-foreground'>
            {TRACKING_CODES[code]?.description ?? 'Código que no está en la lista'}
        </p>
        <p className='flex items-center justify-between gap-3 tabular-nums'>
            <span>
                {total} visitas · {uniques} personas
            </span>
            <code className={cn('rounded-lg px-2 py-1', badge)}>
                t={TRACKING_CODES[code]?.t ?? code}
            </code>
        </p>
        <p className='flex gap-4 tabular-nums'>
            <span className='flex items-center gap-1'>
                <DeviceIcon name='mobile' />
                Celular {mobile}
            </span>
            <span className='flex items-center gap-1'>
                <DeviceIcon name='desktop' />
                Computadora {desktop}
            </span>
        </p>
        <p className='text-muted-foreground'>
            {last && `Última: ${formatDate(last)}`}
            {!last && 'Todavía sin visitas'}
        </p>
    </div>
);

const Figure = ({ uniques }) => (
    <p className='flex items-baseline gap-2'>
        <span className='font-heading text-5xl font-semibold tabular-nums'>{uniques}</span>
        <span className='text-muted-foreground'>{uniques === 1 ? 'persona' : 'personas'}</span>
    </p>
);

// A single figure, its people. The info button grows the card on desktop and opens a drawer on
// phones.
export const SourceCard = item => {
    const { code, uniques = 0 } = item;
    const [open, setOpen] = useState(false);
    const isMobile = useMediaQuery('(max-width: 639px)');
    const label = TRACKING_CODES[code]?.label ?? `t=${code}`;
    const expanded = open && !isMobile;

    return (
        <article data-block='SourceCard' className='flex flex-col rounded-3xl bg-card p-5'>
            <h3 className='flex items-center gap-2 text-muted-foreground'>
                <CodeIcon name={code} className='size-5' />
                <span className='flex-1 truncate'>{label}</span>
                <Button
                    variant='ghost'
                    size='icon'
                    className={cn('-my-2 -mr-2', { 'text-brand': expanded })}
                    aria-label={`Detalle de ${label}`}
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                >
                    <InfoIcon weight={expanded ? 'fill' : 'bold'} />
                </Button>
            </h3>
            <div className='mt-2'>
                <Figure uniques={uniques} />
            </div>
            {!isMobile && (
                <div
                    className={cn(
                        'grid grid-rows-[0fr] transition-[grid-template-rows] duration-300',
                        { 'grid-rows-[1fr]': open },
                    )}
                >
                    <div className='overflow-hidden' inert={!open}>
                        <div className='mt-4 rounded-2xl bg-background p-4'>
                            <Detail {...item} badge='bg-card' />
                        </div>
                    </div>
                </div>
            )}
            {isMobile && (
                <Drawer open={open} onOpenChange={setOpen}>
                    <DrawerContent
                        title={label}
                        art={<CodeIcon name={code} className='size-12 text-brand' />}
                    >
                        <div className='flex flex-col items-center gap-4'>
                            <Figure uniques={uniques} />
                            <div className='w-full rounded-2xl bg-background p-4'>
                                <Detail {...item} badge='bg-card' />
                            </div>
                        </div>
                    </DrawerContent>
                </Drawer>
            )}
        </article>
    );
};
