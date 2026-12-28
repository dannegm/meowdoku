import { XIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { ColorTracker } from '@/components/game/color-tracker';
import { Button } from '@/ui/button';

export const GameMessage = ({ game, regions, found }) => {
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

    return <ColorTracker regions={regions} found={found} />;
};
