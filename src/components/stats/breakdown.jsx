export const Breakdown = ({ title, items = [], format = name => name, icon: Icon }) => {
    const max = Math.max(1, ...items.map(item => item.total));

    return (
        <section data-block='Breakdown' className='flex flex-col gap-2 rounded-3xl bg-card p-4'>
            <h2 className='font-heading text-lg font-semibold'>{title}</h2>
            {!items.length && <p className='text-sm text-muted-foreground'>Todavía sin datos</p>}
            {items.map(({ name, total }) => (
                <div key={name} className='flex flex-col gap-1'>
                    <p className='flex justify-between gap-3 text-sm'>
                        <span className='flex min-w-0 items-center gap-2'>
                            {Icon && <Icon name={name} code={name} />}
                            <span className='truncate'>{format(name)}</span>
                        </span>
                        <span className='tabular-nums text-muted-foreground'>{total}</span>
                    </p>
                    <span
                        className='h-1.5 w-(--width) rounded-r-sm bg-brand'
                        style={{ '--width': `${(total / max) * 100}%` }}
                    />
                </div>
            ))}
        </section>
    );
};
