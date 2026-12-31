import { TRACKING_CODES } from '@/constants/tracking';

const formatDate = date =>
    new Intl.DateTimeFormat('es-MX', { dateStyle: 'short', timeStyle: 'short' }).format(
        new Date(date),
    );

const COLUMNS = [
    { title: 'Fecha', value: visit => formatDate(visit.created_at) },
    { title: 'Código', value: visit => TRACKING_CODES[visit.code]?.label ?? visit.code },
    { title: 'Navegador', value: visit => visit.browser },
    { title: 'Sistema', value: visit => visit.os },
    { title: 'Lugar', value: visit => [visit.city, visit.country].filter(Boolean).join(', ') },
    { title: 'Agente', value: visit => visit.agent },
];

export const BotsTable = ({ visits = [] }) => (
    <section data-block='BotsTable' className='flex flex-col gap-2 rounded-3xl bg-card p-4'>
        <h2 className='font-heading text-lg font-semibold'>Últimas visitas de bots</h2>
        {!visits.length && <p className='text-sm text-muted-foreground'>Todavía no hay bots</p>}
        {visits.length > 0 && (
            <div className='overflow-x-auto'>
                <table className='w-full text-left text-sm whitespace-nowrap'>
                    <thead className='text-muted-foreground'>
                        <tr>
                            {COLUMNS.map(column => (
                                <th key={column.title} className='py-1 pr-4 font-normal'>
                                    {column.title}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {visits.map(visit => (
                            <tr key={visit.id} className='border-t border-muted-foreground/20'>
                                {COLUMNS.map(column => (
                                    <td key={column.title} className='py-1.5 pr-4'>
                                        {column.value(visit) || '—'}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
    </section>
);
