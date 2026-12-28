import {
    ArrowCounterClockwiseIcon,
    FlagIcon,
    LightbulbIcon,
    TrashIcon,
} from '@phosphor-icons/react';

import { Button } from '@/ui/button';

export const GameToolbar = ({ game, onReset, onGiveUp }) => (
    <div data-block='GameToolbar' className='flex gap-2'>
        <Button
            variant='secondary'
            size='stacked'
            disabled={game.locked || !game.canUndo}
            onClick={game.undo}
        >
            <ArrowCounterClockwiseIcon />
            Deshacer
        </Button>
        <Button variant='secondary' size='stacked' disabled={game.locked} onClick={game.askHint}>
            <LightbulbIcon />
            Pista
        </Button>
        <Button variant='secondary' size='stacked' onClick={onReset}>
            <TrashIcon />
            Reiniciar
        </Button>
        <Button variant='secondary' size='stacked' disabled={game.locked} onClick={onGiveUp}>
            <FlagIcon />
            Rendirse
        </Button>
    </div>
);
