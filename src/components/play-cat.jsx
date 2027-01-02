import { LiveCat } from '@/components/live-cat';
import { CATS } from '@/constants/cats';
import { cn } from '@/helpers/utils';
import { useCatPlay } from '@/hooks/use-cat-play';

const DEFAULT_CAT = CATS.find(cat => cat.id === 'blanco');

// A cat on its own that can be tapped and stroked. `className` sizes the drawing.
export const PlayCat = ({ cat = DEFAULT_CAT, mood = 'open', className, wrapperClassName }) => {
    const { artProps, targetProps } = useCatPlay(cat);

    return (
        // The hearts of a prank float inside this box.
        <span
            className={cn('relative inline-flex shrink-0 touch-pan-y select-none', wrapperClassName)}
            {...targetProps}
        >
            <LiveCat cat={cat} {...artProps} mood={artProps.mood ?? mood} className={className} />
        </span>
    );
};
