import { useEffect, useRef, useState } from 'react';
import { BrowserQRCodeReader } from '@zxing/browser';

const ERRORS = {
    NotAllowedError: 'Sin permiso para usar la cámara. Actívalo en los ajustes del teléfono.',
    NotFoundError: 'No encontré una cámara en este dispositivo.',
};

// Keeps one camera session at a time: the double effects of development would otherwise open two
// over the same video, and closing one blanks the other.
let session = Promise.resolve(null);

// Camera view that reports every QR it reads (from `../stuffbox`).
export const QrScanner = ({ onRead }) => {
    const $video = useRef(null);
    const $onRead = useRef(onRead);
    const [error, setError] = useState(null);

    useEffect(() => {
        $onRead.current = onRead;
    });

    useEffect(() => {
        let cancelled = false;

        session = session.then(async () => {
            if (cancelled) return null;
            try {
                return await new BrowserQRCodeReader().decodeFromConstraints(
                    { video: { facingMode: 'environment' } },
                    $video.current,
                    result => {
                        if (!cancelled && result) $onRead.current(result.getText());
                    },
                );
            } catch (cause) {
                if (!cancelled) setError(ERRORS[cause.name] ?? 'No se pudo abrir la cámara.');
                return null;
            }
        });

        return () => {
            cancelled = true;
            session = session.then(controls => {
                controls?.stop();
                return null;
            });
        };
    }, []);

    return (
        <div data-block='QrScanner' className='flex flex-col gap-3'>
            <div className='relative overflow-hidden rounded-3xl bg-black'>
                <video
                    ref={$video}
                    className='aspect-square w-full object-cover'
                    muted
                    playsInline
                />
                <span className='pointer-events-none absolute inset-1/5 rounded-2xl border-4 border-white/80' />
            </div>
            {error && (
                <p role='alert' className='text-sm text-destructive'>
                    {error}
                </p>
            )}
        </div>
    );
};
