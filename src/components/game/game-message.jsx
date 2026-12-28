import { PawPrintIcon, XIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { cn } from '@/helpers/utils';
import { Button } from '@/ui/button';

const PawCounter = ({ placed, size }) => (
    <div
        role='status'
        aria-label={`Gatos: ${placed} de ${size}`}
        className='flex flex-wrap justify-center gap-0.5'
    >
        {Array.from({ length: size }, (_, index) => (
            <PawPrintIcon
                key={index}
                weight='fill'
                className={cn('size-5 text-muted transition-[color,scale] duration-300', {
                    'scale-110 text-brand': index < placed,
                })}
            />
        ))}
    </div>
);

export const GameMessage = ({ game, placed, size }) => {
    if (game.hint) {
        return (
            <div role='status' className='flex animate-rise items-center gap-2 px-1'>
                <CatIcon className='size-11 shrink-0' />
                <div className='flex flex-1 items-center gap-2 rounded-2xl bg-card py-2 pr-2 pl-3'>
                    <p className='flex-1 text-sm'>{game.hint.message}</p>
                    <Button
                        variant='secondary'
                        size='icon'
                        aria-label='Cerrar pista'
                        onClick={game.closeHint}
                    >
                        <XIcon weight='bold' />
                    </Button>
                </div>
            </div>
        );
    }

    if (game.revealed) {
        return (
            <p role='status' className='animate-rise text-center'>
                Esta era la solución. Limpia el tablero para intentarlo otra vez.
            </p>
        );
    }

    return <PawCounter placed={placed} size={size} />;
};
