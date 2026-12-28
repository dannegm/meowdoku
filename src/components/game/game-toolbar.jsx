import {
    ArrowCounterClockwiseIcon,
    BroomIcon,
    FlagBannerIcon,
    LightbulbIcon,
} from '@phosphor-icons/react';

import { Button } from '@/ui/button';

export const GameToolbar = ({ game, onReset, onGiveUp }) => (
    <div data-block='GameToolbar' className='flex gap-3 px-1 pb-2'>
        <Button
            variant='secondary'
            size='stacked'
            disabled={game.locked || !game.canUndo}
            onClick={game.undo}
        >
            <ArrowCounterClockwiseIcon weight='bold' />
            Deshacer
        </Button>
        <Button size='stacked' disabled={game.locked} onClick={game.askHint}>
            <LightbulbIcon weight='fill' />
            Pista
        </Button>
        <Button variant='secondary' size='stacked' onClick={onReset}>
            <BroomIcon weight='fill' />
            Limpiar
        </Button>
        <Button variant='secondary' size='stacked' disabled={game.locked} onClick={onGiveUp}>
            <FlagBannerIcon weight='fill' />
            Rendirse
        </Button>
    </div>
);
