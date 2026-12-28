import { XIcon } from '@phosphor-icons/react';

import { Button } from '@/ui/button';

export const GameMessage = ({ game, placed, size }) => {
    if (game.hint) {
        return (
            <div
                role='status'
                className='flex items-start gap-2 rounded-2xl border border-brand bg-card py-1 pr-1 pl-4'
            >
                <p className='flex-1 py-2 text-sm'>{game.hint.message}</p>
                <Button
                    variant='ghost'
                    size='icon'
                    aria-label='Cerrar pista'
                    onClick={game.closeHint}
                >
                    <XIcon />
                </Button>
            </div>
        );
    }

    return (
        <p role='status' className='text-center text-sm text-muted-foreground'>
            {game.revealed ? 'Esta era la solución.' : `Gatos: ${placed} de ${size}`}
        </p>
    );
};
