import { RobotIcon } from '@phosphor-icons/react';

import { PlayCat } from '@/components/play-cat';
import { LevelPreview } from '@/components/levels/level-preview';
import { browserOf, systemOf } from '@/helpers/agents';
import { TUTORIAL_LEVEL } from '@/helpers/tutorial';

const environment = () => [
    ['Navegador', browserOf(navigator.userAgent)],
    ['Sistema', systemOf(navigator.userAgent)],
    ['Pantalla', `${window.screen.width} × ${window.screen.height}`],
    ['Ventana', `${window.innerWidth} × ${window.innerHeight}`],
    ['Idioma', navigator.language],
    ['Automatizado', navigator.webdriver ? 'Sí' : 'No'],
    ['Agente', navigator.userAgent],
];

// Says what the game is, for whoever is indexing it, and shows what the visitor looks like. No
// links into the router: it also stands in for the whole app.
export const BotPage = () => (
    <main className='mx-auto flex min-h-dvh max-w-lg flex-col gap-4 px-4 py-8'>
        <header className='flex flex-col items-center gap-2 text-center'>
            <PlayCat mood='upset' className='size-24' />
            <h1 className='text-3xl font-semibold'>Purrdoku</h1>
            <p className='text-pretty text-muted-foreground'>
                Un sudoku, pero con gatos: acomoda un gato por fila, columna y color sin que se
                toquen.
            </p>
        </header>

        <div className='mx-auto w-48'>
            <LevelPreview level={TUTORIAL_LEVEL} />
        </div>

        <section data-block='BotNotice' className='flex items-center gap-3 rounded-3xl bg-card p-4'>
            <RobotIcon weight='fill' className='size-8 shrink-0 text-brand' />
            <p className='flex flex-col'>
                <span className='font-heading text-lg font-semibold'>Parece que eres un bot</span>
                <span className='text-sm text-muted-foreground'>
                    Esta vista es para rastreadores y navegadores automatizados. Si eres una
                    persona, encontraste el modo fantasma.
                </span>
            </p>
        </section>

        <dl data-block='Environment' className='flex flex-col gap-2 rounded-3xl bg-card p-4'>
            {environment().map(([label, value]) => (
                <div key={label} className='flex gap-3 text-sm'>
                    <dt className='w-28 shrink-0 text-muted-foreground'>{label}</dt>
                    <dd className='min-w-0 font-mono break-words'>{value}</dd>
                </div>
            ))}
        </dl>
    </main>
);
