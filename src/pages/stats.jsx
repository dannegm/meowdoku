import { useCallback, useEffect, useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { BotsTable } from '@/components/stats/bots-table';
import { Breakdown } from '@/components/stats/breakdown';
import { CodeCard } from '@/components/stats/code-card';
import { DailyChart } from '@/components/stats/daily-chart';
import { StatsSkeleton } from '@/components/stats/stats-skeleton';
import { TRACKING_CODES } from '@/constants/tracking';
import { fetchStats } from '@/helpers/tracking';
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

const Total = ({ label, value }) => (
    <div className='flex flex-1 flex-col rounded-3xl bg-card p-4'>
        <span className='text-sm text-muted-foreground'>{label}</span>
        <span className='font-heading text-3xl font-semibold'>{value}</span>
    </div>
);

const countries = new Intl.DisplayNames('es-MX', { type: 'region' });
const countryName = code => (/^[A-Z]{2}$/.test(code) ? countries.of(code) : code);

const BREAKDOWNS = [
    { kind: 'countries', title: 'Países', format: countryName },
    { kind: 'cities', title: 'Ciudades' },
    { kind: 'browsers', title: 'Navegadores' },
    { kind: 'systems', title: 'Sistemas' },
];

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

    return (
        <main className='mx-auto flex min-h-dvh max-w-lg flex-col gap-4 lg:max-w-5xl px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]'>
            <PageHeader title='Estadísticas' />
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
                        <Total label='Visitas' value={stats.total} />
                        <Total label='Personas' value={stats.uniques} />
                        <Total label='Bots' value={stats.bots ?? 0} />
                    </div>
                    <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
                        {cardsOf(stats.codes).map(item => (
                            <CodeCard key={item.code} {...item} />
                        ))}
                    </div>
                    <DailyChart days={stats.daily} />
                    <div className='grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-4'>
                        {BREAKDOWNS.map(({ kind, title, format }) => (
                            <Breakdown
                                key={kind}
                                title={title}
                                format={format}
                                items={stats.breakdowns?.[kind]}
                            />
                        ))}
                    </div>
                    <BotsTable visits={stats.bot_visits} />
                    <Button
                        variant='secondary'
                        disabled={busy}
                        onClick={() => load(settings.get('statsKey'))}
                    >
                        Actualizar
                    </Button>
                </>
            )}
        </main>
    );
};
