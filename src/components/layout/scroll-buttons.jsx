import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react';

import { glideToY } from '@/helpers/scroll';
import { useScrollEdges } from '@/hooks/use-scroll-edges';
import { Button } from '@/ui/button';

export const ScrollButtons = ({ $scroller }) => {
    const { canScrollUp, canScrollDown } = useScrollEdges($scroller);

    if (!canScrollUp && !canScrollDown) return null;

    return (
        <div
            data-block='ScrollButtons'
            className='fixed right-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 flex animate-in flex-col gap-0.5 overflow-hidden rounded-full border border-border bg-tier-expert/90 p-0.5 shadow-md shadow-black/15 backdrop-blur duration-200 fade-in-0'
        >
            {canScrollUp && (
                <Button
                    variant='ghost'
                    size='icon'
                    aria-label='Ir al inicio'
                    className='size-9 rounded-full text-background active:bg-background/20 [&_svg]:size-5'
                    onClick={() => glideToY($scroller.current, 0)}
                >
                    <CaretUpIcon weight='bold' />
                </Button>
            )}
            {canScrollDown && (
                <Button
                    variant='ghost'
                    size='icon'
                    aria-label='Ir al final'
                    className='size-9 rounded-full text-background active:bg-background/20 [&_svg]:size-5'
                    onClick={() => glideToY($scroller.current, $scroller.current.scrollHeight)}
                >
                    <CaretDownIcon weight='bold' />
                </Button>
            )}
        </div>
    );
};
