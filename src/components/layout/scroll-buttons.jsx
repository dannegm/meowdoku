import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react';

import { glideToY } from '@/helpers/scroll';
import { useScrollEdges } from '@/hooks/use-scroll-edges';
import { Button } from '@/ui/button';

export const ScrollButtons = () => {
    const { canScrollUp, canScrollDown } = useScrollEdges();

    if (!canScrollUp && !canScrollDown) return null;

    return (
        <div
            data-block='ScrollButtons'
            className='fixed right-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 flex animate-in flex-col gap-1 duration-200 fade-in-0'
        >
            {canScrollUp && (
                <Button
                    variant='secondary'
                    size='icon'
                    aria-label='Ir al inicio'
                    onClick={() => glideToY(0)}
                >
                    <CaretUpIcon weight='bold' />
                </Button>
            )}
            {canScrollDown && (
                <Button
                    variant='secondary'
                    size='icon'
                    aria-label='Ir al final'
                    onClick={() => glideToY(document.documentElement.scrollHeight)}
                >
                    <CaretDownIcon weight='bold' />
                </Button>
            )}
        </div>
    );
};
