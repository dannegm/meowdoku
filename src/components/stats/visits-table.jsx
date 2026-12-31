import { useEffect, useRef, useState } from 'react';
import {
    CaretDownIcon,
    CaretLeftIcon,
    CaretRightIcon,
    CaretUpIcon,
    RobotIcon,
    StarIcon,
    UserIcon,
} from '@phosphor-icons/react';

import {
    BrowserIcon,
    CodeIcon,
    DeviceIcon,
    Flag,
    SystemIcon,
    countryName,
} from '@/components/stats/icons';
import { TRACKING_CODES } from '@/constants/tracking';
import { fetchOwnVisitors, fetchVisits, markVisitor } from '@/helpers/tracking';
import { cn } from '@/helpers/utils';
import { settings } from '@/services/settings';
import { Button } from '@/ui/button';
import { Select } from '@/ui/select';

const KINDS = [
    { kind: 'all', label: 'Todas' },
    { kind: 'human', label: 'Personas' },
    { kind: 'bot', label: 'Bots' },
];
const PAGE_SIZES = [10, 25, 50].map(size => ({ value: size, label: `${size} por página` }));
// Stands for "no filter": the select needs a value of its own.
const ANY = '*';
const ORIGINS = [
    { value: ANY, label: 'Todos los orígenes' },
    ...Object.entries(TRACKING_CODES).map(([value, { label }]) => ({ value, label })),
];
const FIELD =
    'h-10 rounded-xl bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

const formatDate = date =>
    new Intl.DateTimeFormat('es-MX', { dateStyle: 'short', timeStyle: 'short' }).format(
        new Date(date),
    );

// A value next to its icon, or nothing when it is missing.
const Cell = ({ icon, children }) =>
    children && (
        <span className='flex items-center gap-1.5'>
            {icon}
            {children}
        </span>
    );

const COLUMNS = [
    {
        key: 'is_bot',
        title: 'Tipo',
        render: visit => (
            <span
                className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold',
                    {
                        'bg-brand text-brand-foreground': !visit.is_bot,
                        'bg-background text-muted-foreground': visit.is_bot,
                    },
                )}
            >
                {visit.is_bot && <RobotIcon weight='fill' className='size-3.5' />}
                {!visit.is_bot && <UserIcon weight='fill' className='size-3.5' />}
                {visit.is_bot ? 'Bot' : 'Persona'}
            </span>
        ),
    },
    { key: 'created_at', title: 'Fecha', render: visit => formatDate(visit.created_at) },
    {
        key: 'code',
        title: 'Origen',
        render: visit => (
            <Cell icon={<CodeIcon name={visit.code} />}>
                {TRACKING_CODES[visit.code]?.label ?? visit.code}
            </Cell>
        ),
    },
    {
        key: 'visitor',
        title: 'Usuario',
        render: (visit, { mine, toggleMine }) => {
            const isMine = mine.includes(visit.visitor);

            return (
                <button
                    type='button'
                    aria-pressed={isMine}
                    title={isMine ? 'Quitar la marca' : 'Marcar: soy yo'}
                    onClick={() => toggleMine(visit.visitor)}
                    className='flex items-center gap-1.5'
                >
                    <StarIcon
                        weight={isMine ? 'fill' : 'regular'}
                        className={cn('size-4 shrink-0', {
                            'text-brand': isMine,
                            'text-muted-foreground': !isMine,
                        })}
                    />
                    <code>{visit.visitor.slice(0, 8)}</code>
                    {isMine && (
                        <span className='rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-brand-foreground'>
                            tú
                        </span>
                    )}
                </button>
            );
        },
    },
    {
        key: 'device',
        title: 'Equipo',
        render: visit => (
            <Cell icon={<DeviceIcon name={visit.device} />}>
                {visit.device === 'mobile' ? 'Celular' : 'Computadora'}
            </Cell>
        ),
    },
    {
        key: 'browser',
        title: 'Navegador',
        render: ({ browser }) => <Cell icon={<BrowserIcon name={browser} />}>{browser}</Cell>,
    },
    {
        key: 'os',
        title: 'Sistema',
        render: ({ os }) => <Cell icon={<SystemIcon name={os} />}>{os}</Cell>,
    },
    {
        key: 'country',
        title: 'Lugar',
        render: ({ city, country }) => (
            <Cell icon={<Flag code={country} />}>{city || countryName(country)}</Cell>
        ),
    },
    {
        key: null,
        title: 'Agente',
        render: visit =>
            visit.agent && (
                <span title={visit.agent} className='block max-w-64 truncate'>
                    {visit.agent}
                </span>
            ),
    },
];

const INITIAL = {
    kind: 'human',
    code: '',
    search: '',
    sort: 'created_at',
    dir: 'desc',
    page: 1,
    perPage: 25,
};

// `refreshKey` changes when the panel is refreshed, so the table reloads with it.
export const VisitsTable = ({ refreshKey }) => {
    const [query, setQuery] = useState(INITIAL);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(true);
    // The ids marked as one's own, kept in the database so every device sees them.
    const [mine, setMine] = useState([]);
    const own = settings.get('trackId');
    // Apart from the list's own error, so a reload of the list doesn't hide it.
    const [markError, setMarkError] = useState(null);

    // Any change but the page starts again from the first one.
    const change = next => setQuery(current => ({ ...current, page: 1, ...next }));

    const $query = useRef(null);

    useEffect(() => {
        let stale = false;
        // Only dims when the filters change: a refresh of the same list is silent.
        if ($query.current !== query) setBusy(true);
        $query.current = query;
        // Waits for the typing to pause.
        const timer = setTimeout(async () => {
            try {
                const next = await fetchVisits(settings.get('statsKey'), query);
                if (stale) return;
                setData(next);
                setError(null);
            } catch (cause) {
                if (!stale) setError(cause.message);
            }
            if (!stale) setBusy(false);
        }, 250);

        return () => {
            stale = true;
            clearTimeout(timer);
        };
    }, [query, refreshKey]);

    useEffect(() => {
        const load = async () => {
            const key = settings.get('statsKey');
            try {
                const saved = (await fetchOwnVisitors(key)) ?? [];
                // This browser's is one's own, and so are the marks that were only kept here.
                const local = [own, ...settings.get('myTrackIds', [])].filter(Boolean);
                const missing = [...new Set(local)].filter(id => !saved.includes(id));
                await Promise.all(missing.map(id => markVisitor(key, id, true)));
                settings.set('myTrackIds', []);
                setMine([...saved, ...missing]);
            } catch (cause) {
                setMarkError(cause.message);
            }
        };
        load();
    }, [own, refreshKey]);

    // This browser's is always one's own, so it can't be unmarked.
    const toggleMine = async id => {
        if (id === own) return;
        const marked = !mine.includes(id);
        try {
            await markVisitor(settings.get('statsKey'), id, marked);
            setMine(current => (marked ? [...current, id] : current.filter(other => other !== id)));
        } catch (cause) {
            setMarkError(cause.message);
        }
    };

    const rows = data?.rows ?? [];
    const total = data?.total ?? 0;
    const pages = Math.max(1, Math.ceil(total / query.perPage));

    const sortBy = sort =>
        change({ sort, dir: query.sort === sort && query.dir === 'desc' ? 'asc' : 'desc' });

    return (
        <section data-block='VisitsTable' className='flex flex-col gap-3 rounded-3xl bg-card p-4'>
            <h2 className='font-heading text-lg font-semibold'>Todas las visitas</h2>
            <div className='flex flex-wrap items-center gap-2'>
                <input
                    type='search'
                    value={query.search}
                    onChange={event => change({ search: event.target.value })}
                    placeholder='Buscar ciudad, usuario, agente…'
                    aria-label='Buscar visitas'
                    className={cn(FIELD, 'min-w-48 flex-1')}
                />
                <Select
                    items={ORIGINS}
                    value={query.code || ANY}
                    onValueChange={value => change({ code: value === ANY ? '' : value })}
                    aria-label='Filtrar por origen'
                />
                <div className='flex h-10 items-center gap-1 rounded-xl bg-background p-1'>
                    {KINDS.map(({ kind, label }) => (
                        <button
                            key={kind}
                            type='button'
                            aria-pressed={query.kind === kind}
                            onClick={() => change({ kind })}
                            className={cn('h-8 rounded-lg px-3 text-sm', {
                                'bg-brand font-bold text-brand-foreground': query.kind === kind,
                                'text-muted-foreground': query.kind !== kind,
                            })}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <p role='alert' className='text-sm text-destructive'>
                    No se pudieron leer las visitas: {error}
                </p>
            )}

            {markError && (
                <p role='alert' className='text-sm text-destructive'>
                    No se pudieron guardar tus marcas: {markError}
                </p>
            )}

            <div className='overflow-x-auto'>
                <table
                    className={cn('w-full text-left text-sm whitespace-nowrap transition-opacity', {
                        'opacity-50': busy,
                    })}
                >
                    <thead className='text-muted-foreground'>
                        <tr>
                            {COLUMNS.map(column => (
                                <th key={column.title} className='py-1 pr-4 font-normal'>
                                    {!column.key && column.title}
                                    {column.key && (
                                        <button
                                            type='button'
                                            onClick={() => sortBy(column.key)}
                                            className='flex items-center gap-1'
                                        >
                                            {column.title}
                                            {query.sort === column.key && query.dir === 'asc' && (
                                                <CaretUpIcon weight='bold' />
                                            )}
                                            {query.sort === column.key && query.dir === 'desc' && (
                                                <CaretDownIcon weight='bold' />
                                            )}
                                        </button>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(visit => (
                            <tr key={visit.id} className='border-t border-muted-foreground/20'>
                                {COLUMNS.map(column => (
                                    <td key={column.title} className='py-2 pr-4'>
                                        {column.render(visit, { mine, toggleMine }) || '—'}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {!rows.length && !error && (
                <p className='py-6 text-center text-sm text-muted-foreground'>
                    {busy ? 'Cargando…' : 'No hay visitas con estos filtros'}
                </p>
            )}

            <footer className='flex flex-wrap items-center justify-between gap-2'>
                <Select
                    items={PAGE_SIZES}
                    value={query.perPage}
                    onValueChange={perPage => change({ perPage })}
                    aria-label='Visitas por página'
                />
                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                    <span className='tabular-nums'>
                        {total} {total === 1 ? 'visita' : 'visitas'} · página {query.page} de{' '}
                        {pages}
                    </span>
                    <Button
                        variant='secondary'
                        size='icon'
                        aria-label='Página anterior'
                        disabled={query.page <= 1}
                        onClick={() => change({ page: query.page - 1 })}
                    >
                        <CaretLeftIcon weight='bold' />
                    </Button>
                    <Button
                        variant='secondary'
                        size='icon'
                        aria-label='Página siguiente'
                        disabled={query.page >= pages}
                        onClick={() => change({ page: query.page + 1 })}
                    >
                        <CaretRightIcon weight='bold' />
                    </Button>
                </div>
            </footer>
        </section>
    );
};
