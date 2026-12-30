import { CheckCircleIcon, PaletteIcon } from '@phosphor-icons/react';

import { CLASSIC, CUSTOM, PALETTES } from '@/constants/palettes';
import { REGIONS } from '@/constants/regions';
import { useSettings } from '@/hooks/use-settings';
import { hexesOf } from '@/helpers/palette';
import { cn } from '@/helpers/utils';
import { Button } from '@/ui/button';
import { ColorPicker } from '@/ui/color-picker';

// Nested corners stay concentric: each radius is the inner one plus the padding in between.
const Swatches = ({ colors }) => (
    <span className='grid grid-cols-5 gap-0.5 rounded-md bg-board p-1'>
        {colors.map((color, i) => (
            <span
                key={i}
                className='aspect-2/1 rounded-xs bg-(--swatch)'
                style={{ '--swatch': color }}
            />
        ))}
    </span>
);

export const PaletteSetting = () => {
    const [palette, setPalette] = useSettings('palette', CLASSIC);
    const [custom, setCustom] = useSettings('customPalette', null);
    const customColors = hexesOf(CUSTOM, custom);

    const select = id => {
        // The custom palette starts as a copy of the one in use.
        if (id === CUSTOM && !custom) setCustom(hexesOf(palette, custom));
        setPalette(id);
    };

    const paint = (region, color) =>
        setCustom(customColors.map((value, i) => (i === region ? color.toLowerCase() : value)));

    return (
        <section
            data-block='PaletteSetting'
            className='flex flex-col gap-3 rounded-2xl bg-card p-4'
        >
            <p className='flex flex-col'>
                Colores del tablero
                <span className='text-sm text-muted-foreground'>
                    Elige un esquema o arma el tuyo.
                </span>
            </p>

            <div className='grid grid-cols-2 gap-2'>
                {PALETTES.map(({ id, name }) => (
                    <button
                        key={id}
                        type='button'
                        aria-pressed={palette === id}
                        className={cn('flex flex-col gap-1 rounded-[0.875rem] p-2 text-sm', {
                            'bg-muted': palette === id,
                        })}
                        onClick={() => select(id)}
                    >
                        <Swatches colors={hexesOf(id, custom)} />
                        <span className='flex items-center justify-center gap-1'>
                            {palette === id && (
                                <CheckCircleIcon weight='fill' className='size-4 text-success' />
                            )}
                            {name}
                        </span>
                    </button>
                ))}
            </div>

            <p className='flex items-center gap-3 text-sm text-muted-foreground'>
                <span className='h-px flex-1 bg-border' />
                o
                <span className='h-px flex-1 bg-border' />
            </p>

            <Button
                variant='secondary'
                className='bg-muted'
                aria-expanded={palette === CUSTOM}
                onClick={() => select(CUSTOM)}
            >
                {palette === CUSTOM && <CheckCircleIcon weight='fill' className='text-success' />}
                {palette !== CUSTOM && <PaletteIcon weight='fill' />}
                Personalizar colores
            </Button>

            {palette === CUSTOM && (
                <div className='flex flex-col gap-2'>
                    <p className='text-sm text-muted-foreground'>
                        Toca un color para cambiarlo. Evita el rojo, se confunde con un gato mal
                        puesto.
                    </p>
                    <div className='grid grid-cols-5 gap-2'>
                        {customColors.map((color, region) => (
                            <ColorPicker
                                key={REGIONS[region].name}
                                value={color}
                                onChange={next => paint(region, next)}
                            >
                                <button
                                    type='button'
                                    aria-label={`Color ${region + 1}`}
                                    className='aspect-2/1 rounded-lg border bg-(--swatch)'
                                    style={{ '--swatch': color }}
                                />
                            </ColorPicker>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
};
