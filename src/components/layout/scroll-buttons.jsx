import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react';

import { currentTopOf, glideToY } from '@/helpers/scroll';
import { cn } from '@/helpers/utils';
import { useScrollEdges } from '@/hooks/use-scroll-edges';
import { Button } from '@/ui/button';

export const ScrollButtons = ({ $scroller }) => {
    const { canScrollUp, canScrollDown, isPastCurrent, isBeforeCurrent } =
        useScrollEdges($scroller);

    // Coming from either side, the first stop is the section of the level to play.
    const goUp = () => {
        const element = $scroller.current;
        glideToY(element, isPastCurrent ? currentTopOf(element) : 0);
    };
    const goDown = () => {
        const element = $scroller.current;
        glideToY(element, isBeforeCurrent ? currentTopOf(element) : element.scrollHeight);
    };

    return (
        <div
            data-block='ScrollButtons'
            className='fixed right-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 flex animate-in flex-col gap-0.5 overflow-hidden rounded-full border border-border bg-card p-0.5 shadow-md shadow-black/15 duration-200 fade-in-0'
        >
            <Button
                variant='ghost'
                size='icon'
                disabled={!canScrollUp}
                aria-label={isPastCurrent ? 'Ir a tu nivel' : 'Ir al inicio'}
                className={cn('size-9 rounded-full [&_svg]:size-5', {
                    'bg-tutorial text-tutorial-foreground active:bg-tutorial': isPastCurrent,
                })}
                onClick={goUp}
            >
                <CaretUpIcon weight='bold' />
            </Button>
            <Button
                variant='ghost'
                size='icon'
                disabled={!canScrollDown}
                aria-label={isBeforeCurrent ? 'Ir a tu nivel' : 'Ir al final'}
                className={cn('size-9 rounded-full [&_svg]:size-5', {
                    'bg-tutorial text-tutorial-foreground active:bg-tutorial': isBeforeCurrent,
                })}
                onClick={goDown}
            >
                <CaretDownIcon weight='bold' />
            </Button>
        </div>
    );
};
