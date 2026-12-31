import { lazy, Suspense, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { BookOpenIcon, CheckIcon, QrCodeIcon } from '@phosphor-icons/react';

import { isBookQr } from '@/helpers/book-qr';
import { cn } from '@/helpers/utils';
import { useSettings } from '@/hooks/use-settings';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';

// The QR reader is heavy and rarely needed.
const QrScanner = lazy(async () => ({
    default: (await import('@/components/settings/qr-scanner')).QrScanner,
}));

// Unlocks the book's levels from inside the app: the installed app on iPhone doesn't share what
// Safari got from the QR.
export const BookSetting = () => {
    const [bookOwner, setBookOwner] = useSettings('bookOwner', false);
    const [, setHomeTab] = useSettings('homeTab', 'app');
    const [scanning, setScanning] = useState(false);
    const [wrong, setWrong] = useState(false);
    // Unlocked right now, not on an earlier visit.
    const [fresh, setFresh] = useState(false);

    const read = text => {
        if (!isBookQr(text)) return setWrong(true);
        setScanning(false);
        setFresh(true);
        setBookOwner(true);
        setHomeTab('book');
    };

    return (
        <section data-block='BookSetting' className='flex flex-col gap-3 rounded-2xl bg-card p-4'>
            {!bookOwner && (
                <p className='flex flex-col'>
                    ¿Tienes el libro?
                    <span className='text-sm text-muted-foreground'>
                        Escanea su código QR para jugar aquí sus 100 niveles.
                    </span>
                </p>
            )}
            {bookOwner && (
                <div role='status' className='flex items-center gap-3'>
                    {/* The delay lets the camera dialog get out of the way. */}
                    <span className='relative flex size-12 shrink-0'>
                        {fresh && (
                            <span className='absolute inset-0 animate-ping rounded-full bg-success [animation-delay:300ms] [animation-fill-mode:both] [animation-iteration-count:2]' />
                        )}
                        <span
                            className={cn(
                                'relative flex size-12 items-center justify-center rounded-full bg-success text-success-foreground',
                                { 'animate-pop-in [animation-delay:300ms]': fresh },
                            )}
                        >
                            <CheckIcon weight='bold' className='size-7' />
                        </span>
                    </span>
                    <p className={cn('flex flex-col', { 'animate-rise [animation-delay:300ms]': fresh })}>
                        ¡Ya tienes los 100 niveles!
                        <span className='text-sm text-muted-foreground'>
                            Los del libro ya están desbloqueados.
                        </span>
                    </p>
                </div>
            )}
            {bookOwner && (
                <Button render={<Link to='/' />} nativeButton={false}>
                    <BookOpenIcon weight='fill' />
                    Ver niveles del libro
                </Button>
            )}
            {!bookOwner && (
                <Button
                    onClick={() => {
                        setWrong(false);
                        setScanning(true);
                    }}
                >
                    <QrCodeIcon weight='bold' />
                    Escanear el QR del libro
                </Button>
            )}
            <Dialog
                open={scanning}
                onOpenChange={setScanning}
                title='Escanea el libro'
                description='Apunta la cámara al código QR de tu libro.'
            >
                <Suspense
                    fallback={<div className='aspect-square animate-pulse rounded-3xl bg-muted' />}
                >
                    <QrScanner onRead={read} />
                </Suspense>
                {wrong && (
                    <p role='status' className='text-sm'>
                        Ese código no es el del libro.
                    </p>
                )}
                <Button variant='secondary' onClick={() => setScanning(false)}>
                    Cancelar
                </Button>
            </Dialog>
        </section>
    );
};
