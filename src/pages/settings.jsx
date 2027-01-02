import { useId, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
    ArrowClockwiseIcon,
    ArrowLeftIcon,
    ChartBarIcon,
    DownloadSimpleIcon,
    TrashIcon,
    UploadSimpleIcon,
} from '@phosphor-icons/react';

import { PlayCat } from '@/components/play-cat';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { BookSetting } from '@/components/settings/book-setting';
import { PaletteSetting } from '@/components/settings/palette-setting';
import { defaultSettings } from '@/constants/default-settings';
import { useSettings } from '@/hooks/use-settings';
import { forceRefresh } from '@/helpers/app-update';
import { hasBook, mergeAlbum, mergeBackup, saveBackup } from '@/helpers/backup';
import { playClick } from '@/helpers/sound';
import { cn } from '@/helpers/utils';
import { BarSlider } from '@/ui/bar-slider';
import { settings } from '@/services/settings';
import { Button } from '@/ui/button';
import { Dialog } from '@/ui/dialog';
import { Switch } from '@/ui/switch';

// The whole card flips the switch. When it shares the card with other controls (`compact`), only
// the texts and the switch do, so a near miss doesn't turn it off.
const Toggle = ({ compact, label, description, ...props }) => {
    const id = useId();
    const Card = compact ? 'div' : 'label';
    const Text = compact ? 'label' : 'span';

    return (
        <Card data-block='Toggle' className='flex items-center gap-4 rounded-2xl bg-card p-4'>
            <span className='flex flex-1'>
                <Text htmlFor={compact ? id : undefined} className='flex flex-col'>
                    {label}
                    <span className='text-sm text-muted-foreground'>{description}</span>
                </Text>
            </span>
            <Switch id={id} {...props} />
        </Card>
    );
};

export const SettingsPage = () => {
    const [colorblindMode, setColorblindMode] = useSettings('colorblindMode', false);
    const [progress, setProgress] = useSettings('progressV4', defaultSettings.progressV4);
    const [album, setAlbum] = useSettings('album', defaultSettings.album);
    const [reloading, setReloading] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const done = Object.keys(progress.completed).length;
    const [autoMark, setAutoMark] = useSettings('autoMark', false);
    const [sound, setSound] = useSettings('sound', true);
    const [volume, setVolume] = useSettings('volume', defaultSettings.volume);
    const [restored, setRestored] = useState(null);
    const $file = useRef(null);
    const [admin, setAdmin] = useSettings('admin', false);
    const [bookOwner, setBookOwner] = useSettings('bookOwner', false);
    const [, setHomeTab] = useSettings('homeTab', 'app');
    const $taps = useRef(0);

    // Seven taps on the version number switch admin mode.
    const tapVersion = () => {
        $taps.current += 1;
        if ($taps.current < 7) return;
        $taps.current = 0;
        setAdmin(value => !value);
    };

    const restore = async event => {
        const input = event.target;
        const file = input.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            setProgress(mergeBackup(progress, text));
            setAlbum(mergeAlbum(album, text));
            if (hasBook(text)) setBookOwner(true);
            setRestored('Listo: tu avance quedó restaurado.');
        } catch {
            setRestored('Ese archivo no es un respaldo de Purrdoku.');
        }
        // Lets the same file be chosen again.
        input.value = '';
    };

    const resetProgress = () => {
        setProgress(defaultSettings.progressV4);
        setAlbum(defaultSettings.album);
        settings.set('love', defaultSettings.love);
        setBookOwner(false);
        setHomeTab('app');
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
                <ThemeToggle />
            </header>

            <section data-block='SoundSetting' className='flex flex-col rounded-2xl bg-card'>
                <Toggle
                    compact
                    label='Sonidos'
                    description='Efectos al jugar.'
                    checked={sound}
                    onCheckedChange={setSound}
                />
                {sound && (
                    <div className='flex animate-in flex-col gap-2 px-4 pb-4 duration-200 fade-in-0'>
                        <span className='flex justify-between text-sm text-muted-foreground'>
                            Volumen
                            <span className='tabular-nums'>{Math.round(volume * 100)}%</span>
                        </span>
                        <BarSlider
                            className='w-full flex-none'
                            value={Math.round(volume * 20)}
                            onValueChange={bars => setVolume(bars / 20)}
                            // A sample of how loud it is now.
                            onValueCommitted={playClick}
                        />
                    </div>
                )}
            </section>
            <Toggle
                label='Modo daltónico'
                description='Separa más cada región de color.'
                checked={colorblindMode}
                onCheckedChange={setColorblindMode}
            />
            <Toggle
                label='Marcado automático'
                description='Al poner un gato correcto, marca con X lo que descarta.'
                checked={autoMark}
                onCheckedChange={setAutoMark}
            />

            <PaletteSetting />

            <BookSetting />

            <section
                data-block='BackupSetting'
                className='flex flex-col gap-3 rounded-2xl bg-card p-4'
            >
                <p className='flex flex-col'>
                    Respaldo
                    <span className='text-sm text-muted-foreground'>
                        Guarda tu avance en un archivo para recuperarlo aquí o en otro dispositivo.
                    </span>
                </p>
                <Button onClick={() => saveBackup(progress, album, bookOwner)}>
                    <DownloadSimpleIcon weight='bold' />
                    Exportar avance
                </Button>
                <Button onClick={() => $file.current.click()}>
                    <UploadSimpleIcon weight='bold' />
                    Importar avance
                </Button>
                <input
                    ref={$file}
                    type='file'
                    accept='.json,application/json'
                    className='hidden'
                    onChange={restore}
                />
                {restored && (
                    <p role='status' className='text-sm'>
                        {restored}
                    </p>
                )}
            </section>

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
                description='Se borran los niveles resueltos, los tableros a medias, los gatos que desbloqueaste con sus nombres y los niveles del libro (puedes volver a escanear su QR). No se puede deshacer.'
                art={<PlayCat mood='upset' className='size-24' />}
            >
                <Button variant='destructive' onClick={resetProgress}>
                    Sí, borrar todo
                </Button>
                <Button variant='secondary' onClick={() => setConfirming(false)}>
                    Cancelar
                </Button>
            </Dialog>

            {admin && (
                <Button
                    data-block='StatsLink'
                    variant='secondary'
                    render={<Link to='/stats' />}
                    nativeButton={false}
                >
                    <ChartBarIcon weight='bold' />
                    Estadísticas
                </Button>
            )}

            <Button
                data-block='Reload'
                variant='secondary'
                disabled={reloading}
                onClick={() => {
                    setReloading(true);
                    forceRefresh();
                }}
            >
                <ArrowClockwiseIcon weight='bold' className={cn({ 'animate-spin': reloading })} />
                Recargar la app
            </Button>

            <button
                type='button'
                data-block='Version'
                className='mx-auto touch-manipulation rounded-full px-4 py-2 text-xs text-muted-foreground transition-[scale] duration-100 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90'
                onClick={tapVersion}
            >
                Versión {__APP_VERSION__} · {__COMMIT_HASH__}
            </button>
        </main>
    );
};
