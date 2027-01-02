import { useState } from 'react';
import { ArrowRightIcon, DiceFiveIcon } from '@phosphor-icons/react';

import { Fireworks } from '@/components/album/fireworks';
import { PlayCat } from '@/components/play-cat';
import { NAME_LIMIT, numberOf, randomName } from '@/helpers/album';
import { Button } from '@/ui/button';

export const NewCat = ({ cat, onContinue }) => {
    const [name, setName] = useState(cat.name);
    const chosen = name.trim();

    return (
        <div
            data-block='NewCat'
            className='fixed inset-0 z-50 flex animate-in flex-col items-center justify-center gap-4 overflow-hidden bg-background p-6 text-center fade-in-0'
        >
            <span className='relative flex'>
                <Fireworks />
                <span className='relative flex animate-pop-in'>
                    <PlayCat cat={cat} mood='happy' className='size-40 animate-float' />
                </span>
            </span>
            <span className='relative animate-rise text-lg'>
                Nuevo gato en tu álbum · #{numberOf(cat)}
            </span>

            {cat.fixed && (
                <span className='relative font-heading text-4xl font-bold text-brand'>
                    {cat.name}
                </span>
            )}

            {!cat.fixed && (
                <div className='relative flex w-full max-w-xs animate-rise flex-col gap-2'>
                    <div className='flex gap-2'>
                        <input
                            aria-label='Nombre del gato'
                            value={name}
                            maxLength={NAME_LIMIT}
                            onChange={event => setName(event.target.value)}
                            className='h-13 min-w-0 flex-1 rounded-2xl bg-card text-center font-heading text-2xl font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring'
                        />
                        <Button
                            variant='secondary'
                            size='icon'
                            className='size-13'
                            aria-label='Nombre al azar'
                            onClick={() => setName(randomName(name))}
                        >
                            <DiceFiveIcon weight='bold' />
                        </Button>
                    </div>
                    {name !== cat.name && (
                        <button
                            type='button'
                            className='text-sm text-muted-foreground underline'
                            onClick={() => setName(cat.name)}
                        >
                            Usar {cat.name}
                        </button>
                    )}
                </div>
            )}

            <Button
                className='relative w-full max-w-xs'
                onClick={() => onContinue(cat.fixed || chosen === cat.name ? null : chosen)}
            >
                Continuar
                <ArrowRightIcon weight='bold' />
            </Button>
        </div>
    );
};
