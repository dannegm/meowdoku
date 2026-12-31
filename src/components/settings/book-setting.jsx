import { lazy, Suspense, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { BookOpenIcon, QrCodeIcon } from '@phosphor-icons/react';

import { isBookQr } from '@/helpers/book-qr';
import { playSound } from '@/helpers/sound';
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

    const read = text => {
        if (!isBookQr(text)) return setWrong(true);
        setScanning(false);
        setBookOwner(true);
        setHomeTab('book');
        playSound('spell');
    };

    return (
        <section data-block='BookSetting' className='flex flex-col gap-3 rounded-2xl bg-card p-4'>
            <p className='flex flex-col'>
                ¿Tienes el libro?
                <span className='text-sm text-muted-foreground'>
                    {bookOwner && 'Sus niveles ya están desbloqueados.'}
                    {!bookOwner && 'Escanea su código QR para jugar aquí sus 100 niveles.'}
                </span>
            </p>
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
