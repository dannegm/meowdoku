import { useCallback, useEffect, useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { CodeCard } from '@/components/stats/code-card';
import { DailyChart } from '@/components/stats/daily-chart';
import { TRACKING_CODES } from '@/constants/tracking';
import { fetchStats } from '@/helpers/tracking';
import { settings } from '@/services/settings';
import { Button } from '@/ui/button';

const KeyForm = ({ onSubmit, busy }) => (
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
        <Button type='submit' disabled={busy}>
            Entrar
        </Button>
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

export const StatsPage = () => {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);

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
        <main className='mx-auto flex min-h-dvh max-w-lg flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]'>
            <PageHeader title='Estadísticas' />
            {error && (
                <p role='alert' className='text-sm text-destructive'>
                    {error}
                </p>
            )}
            {!stats && <KeyForm onSubmit={load} busy={busy} />}
            {stats && (
                <>
                    <div className='flex gap-3'>
                        <Total label='Visitas' value={stats.total} />
                        <Total label='Personas' value={stats.uniques} />
                    </div>
                    {cardsOf(stats.codes).map(item => (
                        <CodeCard key={item.code} {...item} />
                    ))}
                    <DailyChart days={stats.daily} />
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
