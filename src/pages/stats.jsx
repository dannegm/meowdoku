import { useCallback, useEffect, useState } from 'react';
import { BroadcastIcon, EyeIcon, RobotIcon, UsersIcon } from '@phosphor-icons/react';

import { PageHeader } from '@/components/layout/page-header';
import { Breakdown } from '@/components/stats/breakdown';
import { CodeCard } from '@/components/stats/code-card';
import { DailyChart } from '@/components/stats/daily-chart';
import { BrowserIcon, Flag, SystemIcon, countryName } from '@/components/stats/icons';
import { StatsSkeleton } from '@/components/stats/stats-skeleton';
import { VisitsTable } from '@/components/stats/visits-table';
import { TRACKING_CODES } from '@/constants/tracking';
import { fetchStats } from '@/helpers/tracking';
import { cn } from '@/helpers/utils';
import { useSettings } from '@/hooks/use-settings';
import { settings } from '@/services/settings';
import { Button } from '@/ui/button';

const KeyForm = ({ onSubmit }) => (
    <form
        className='flex flex-col gap-3'
        onSubmit={event => {
            event.preventDefault();
            onSubmit(new FormData(event.target).get('key').trim());
        }}
    >
        <input
            name='key'
            type='password'
            required
            autoComplete='current-password'
            placeholder='Clave del panel'
            aria-label='Clave del panel'
            className='h-13 rounded-2xl bg-card px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring'
        />
        <Button type='submit'>Entrar</Button>
    </form>
);

// Every listed code shows, even before its first visit.
const cardsOf = codes => [
    ...codes,
    ...Object.keys(TRACKING_CODES)
        .filter(code => !codes.some(item => item.code === code))
        .map(code => ({ code })),
];

const Total = ({ label, value, icon: Icon }) => (
    <div className='flex flex-1 flex-col rounded-3xl bg-card p-4'>
        <span className='flex items-center gap-1.5 text-sm text-muted-foreground'>
            <Icon weight='fill' className='size-4 shrink-0 text-brand' />
            {label}
        </span>
        <span className='font-heading text-3xl font-semibold'>{value}</span>
    </div>
);

const BREAKDOWNS = [
    { kind: 'countries', title: 'Países', format: countryName, icon: Flag },
    { kind: 'cities', title: 'Ciudades' },
    { kind: 'browsers', title: 'Navegadores', icon: BrowserIcon },
    { kind: 'systems', title: 'Sistemas', icon: SystemIcon },
];

// How often the live mode asks for the figures again.
const LIVE_MS = 5000;

export const StatsPage = () => {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);
    // With a stored key it starts loading, so the key form doesn't flash first.
    const [busy, setBusy] = useState(() => Boolean(settings.get('statsKey')));

    const load = useCallback(async key => {
        if (!key) return;
        setBusy(true);
        setError(null);
        try {
            const data = await fetchStats(key);
            settings.set('statsKey', data ? key : null);
            setStats(data);
            if (!data) setError('Esa clave no es correcta.');
        } catch (cause) {
            setError(`No se pudieron leer las estadísticas: ${cause.message}`);
        }
        setBusy(false);
    }, []);

    useEffect(() => {
        load(settings.get('statsKey'));
    }, [load]);

    const [live, setLive] = useSettings('statsLive', false);

    useEffect(() => {
        if (!live) return;
        // A hidden tab waits.
        const timer = setInterval(() => {
            if (!document.hidden) load(settings.get('statsKey'));
        }, LIVE_MS);

        return () => clearInterval(timer);
    }, [live, load]);

    return (
        <main className='mx-auto flex min-h-dvh max-w-lg flex-col gap-4 lg:max-w-5xl px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]'>
            <PageHeader
                title='Estadísticas'
                actions={
                    <Button
                        variant='secondary'
                        size='icon'
                        aria-label='Actualizar en vivo'
                        aria-pressed={live}
                        title={live ? 'En vivo: activado' : 'En vivo: desactivado'}
                        className={cn({ 'bg-success text-success-foreground': live })}
                        onClick={() => setLive(!live)}
                    >
                        <BroadcastIcon weight='bold' className={cn({ 'animate-beat': live })} />
                    </Button>
                }
            />
            {error && (
                <p role='alert' className='text-sm text-destructive'>
                    {error}
                </p>
            )}
            {!stats && busy && <StatsSkeleton />}
            {!stats && !busy && (
                <div className='mx-auto w-full max-w-sm'>
                    <KeyForm onSubmit={load} />
                </div>
            )}
            {stats && (
                <>
                    {/* Bots are only in their own figure, not in the others. */}
                    <div className='flex gap-3'>
                        <Total label='Visitas' value={stats.total} icon={EyeIcon} />
                        <Total label='Personas' value={stats.uniques} icon={UsersIcon} />
                        <Total label='Bots' value={stats.bots ?? 0} icon={RobotIcon} />
                    </div>
                    <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
                        {cardsOf(stats.codes).map(item => (
                            <CodeCard key={item.code} {...item} />
                        ))}
                    </div>
                    <DailyChart days={stats.daily} />
                    <div className='grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-4'>
                        {BREAKDOWNS.map(({ kind, title, format, icon }) => (
                            <Breakdown
                                key={kind}
                                title={title}
                                format={format}
                                icon={icon}
                                items={stats.breakdowns?.[kind]}
                            />
                        ))}
                    </div>
                    <VisitsTable refreshKey={stats} />
                    <Button
                        variant='secondary'
                        disabled={busy && !live}
                        onClick={() => load(settings.get('statsKey'))}
                    >
                        Actualizar
                    </Button>
                </>
            )}
        </main>
    );
};
