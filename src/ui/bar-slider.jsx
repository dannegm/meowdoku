import { Slider } from '@base-ui/react/slider';

import { cn } from '@/helpers/utils';

// A slider drawn as a row of even bars, like a level meter: tap or drag across them.
export const BarSlider = ({ value, bars = 20, className, ...props }) => (
    <Slider.Root
        data-block='BarSlider'
        className={cn('min-w-0 flex-1', className)}
        value={value}
        min={0}
        max={bars}
        step={1}
        thumbAlignment='edge'
        {...props}
    >
        <Slider.Control className='flex h-8 w-full touch-none select-none'>
            <Slider.Track className='relative flex h-full w-full justify-between'>
                {Array.from({ length: bars }, (_, index) => (
                    <span
                        key={index}
                        aria-hidden
                        className={cn(
                            'h-full w-1.5 rounded-[1px] transition-colors duration-150',
                            { 'bg-brand': index < value, 'bg-foreground/25': index >= value },
                        )}
                    />
                ))}
                {/* Only for the keyboard and screen readers: the bars show the value. */}
                <Slider.Thumb
                    aria-label='Volumen'
                    className='size-1 rounded-full has-focus-visible:ring-2 has-focus-visible:ring-ring'
                />
            </Slider.Track>
        </Slider.Control>
    </Slider.Root>
);
