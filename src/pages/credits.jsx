import { PageHeader } from '@/components/layout/page-header';

const CATS = [
    {
        name: 'Pan',
        kind: 'Kuroneko',
        kanji: '黒猫',
        text: 'Parece amargado, pero es muy cariñoso. Comelón y explorador de alma libre.',
    },
    {
        name: 'Haku',
        kind: 'Shironeko',
        kanji: '白猫',
        text: 'Travieso, curioso y juguetón. De grande quiere ser Pan.',
    },
];

const CREDITS = [
    ['Idea, diseño y desarrollo', 'Daniel García (@dannegm)'],
    ['Hecho con', 'Ayuda de inteligencia artificial'],
    ['Tipografías', 'Fredoka, Nunito y Caveat (SIL Open Font License)'],
    [
        'Sonidos',
        <>
            De{' '}
            <a
                href='https://pixabay.com/sound-effects/'
                target='_blank'
                rel='noreferrer'
                className='underline'
            >
                Pixabay
            </a>
            , editados para el juego
        </>,
    ],
];

export const CreditsPage = () => (
    <main className='mx-auto flex max-w-lg flex-col gap-6 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-10'>
        <PageHeader title='Créditos' />

        <section data-block='Dedication' className='flex flex-col gap-3 text-center'>
            <img
                src='/credits/family.svg'
                alt='Krys sonriendo entre Pan, un gato negro, y Haku, un gato blanco'
                className='w-full'
            />
            <p className='text-pretty'>
                Para <strong className='text-brand'>Krys</strong>, el amor de mi vida
                <br />y mamá de los gatitos.
            </p>
        </section>

        <section data-block='Cats' className='flex flex-col gap-3'>
            {/* Written by `pnpm book`, with the names and arrows of the printed cover. */}
            <img
                src='/credits/duo.png'
                alt='Pan, el gato negro, y Haku, el gato blanco'
                className='w-full rounded-3xl'
            />
            <div className='grid grid-cols-2 gap-3'>
                {CATS.map(cat => (
                    <article key={cat.name} className='flex flex-col gap-1 text-center'>
                        <h2 className='sr-only'>{cat.name}</h2>
                        <p className='text-xs font-semibold text-muted-foreground'>
                            {cat.kind} · <span lang='ja'>{cat.kanji}</span>
                        </p>
                        <p className='text-sm text-pretty'>{cat.text}</p>
                    </article>
                ))}
            </div>
        </section>

        <section data-block='Privacy' className='flex flex-col gap-2 rounded-2xl bg-card p-4'>
            <h2 className='font-heading text-lg font-semibold'>Privacidad</h2>
            <p className='text-sm text-pretty'>
                Tu avance, tus ajustes y tus gatos se guardan solo en este dispositivo.
            </p>
            <p className='text-sm text-pretty'>
                Para saber cuánta gente juega, al abrir la app se registra la fecha, cómo llegaste
                (por ejemplo, con el QR del libro), si usas celular o computadora, tu navegador y
                sistema, tu país y ciudad aproximados, y un identificador al azar.
            </p>
            <p className='text-sm text-pretty'>No se guarda tu nombre, tu correo ni tu IP.</p>
        </section>

        <dl data-block='Credits' className='flex flex-col gap-4 rounded-2xl bg-card p-4'>
            {CREDITS.map(([title, name]) => (
                <div key={title}>
                    <dt className='text-sm text-muted-foreground'>{title}</dt>
                    <dd>{name}</dd>
                </div>
            ))}
        </dl>
    </main>
);
