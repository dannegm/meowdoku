import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeftIcon, TrashIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { defaultSettings } from '@/constants/default-settings';
import { useSettings } from '@/hooks/use-settings';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';
import { Switch } from '@/ui/switch';

export const SettingsPage = () => {
    const [colorblindMode, setColorblindMode] = useSettings('colorblindMode', false);
    const [progress, setProgress] = useSettings('progressV2', defaultSettings.progressV2);
    const [confirming, setConfirming] = useState(false);
    const done = Object.keys(progress.completed).length;

    const resetProgress = () => {
        setProgress(defaultSettings.progressV2);
        setConfirming(false);
    };

    return (
        <main className='mx-auto flex max-w-lg flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-10'>
            <header className='flex items-center gap-2'>
                <Button
                    variant='secondary'
                    size='icon'
                    aria-label='Volver a los niveles'
                    render={<Link to='/' />}
                    nativeButton={false}
                >
                    <ArrowLeftIcon weight='bold' />
                </Button>
                <h1 className='flex-1 text-center text-2xl font-semibold'>Ajustes</h1>
                <span className='size-11' />
            </header>

            <label
                data-block='ColorblindSetting'
                className='flex items-center gap-4 rounded-2xl bg-card p-4'
            >
                <span className='flex flex-1 flex-col'>
                    Modo daltónico
                    <span className='text-sm text-muted-foreground'>
                        Marca con líneas el borde de cada región de color.
                    </span>
                </span>
                <Switch checked={colorblindMode} onCheckedChange={setColorblindMode} />
            </label>

            <section
                data-block='ProgressSetting'
                className='flex flex-col gap-3 rounded-2xl bg-card p-4'
            >
                <p className='flex flex-col'>
                    Avance
                    <span className='text-sm text-muted-foreground'>
                        Llevas {done} niveles resueltos, guardados en este dispositivo.
                    </span>
                </p>
                <Button variant='destructive' onClick={() => setConfirming(true)}>
                    <TrashIcon weight='fill' />
                    Restablecer avance
                </Button>
            </section>

            <Dialog
                open={confirming}
                onOpenChange={setConfirming}
                title='¿Restablecer avance?'
                description='Se borran los niveles resueltos y los tableros a medias. No se puede deshacer.'
                art={<CatIcon mood='upset' className='size-24' />}
            >
                <Button variant='destructive' onClick={resetProgress}>
                    Sí, borrar todo
                </Button>
                <Button variant='secondary' onClick={() => setConfirming(false)}>
                    Cancelar
                </Button>
            </Dialog>
        </main>
    );
};
