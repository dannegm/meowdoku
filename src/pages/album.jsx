import { useRef, useState } from 'react';

import { AlbumCat } from '@/components/album/album-cat';
import { FOODS } from '@/components/cat-food';
import { CatIcon } from '@/components/cat-icon';
import { PageHeader } from '@/components/layout/page-header';
import { CATS } from '@/constants/cats';
import { defaultSettings } from '@/constants/default-settings';
import { PERSONALITIES } from '@/constants/personalities';
import { isHaku, isPan, rollDuo } from '@/helpers/duo';
import { foundCats, isUnlocked, nameOf, numberOf } from '@/helpers/album';
import { meow } from '@/helpers/meow';
import { endStroke, moveStroke, startStroke } from '@/helpers/petting';
import { tapForPrank } from '@/helpers/prank';
import { tapNose } from '@/helpers/sneeze';
import { playSound } from '@/helpers/sound';
import { cn } from '@/helpers/utils';
import { useSettings } from '@/hooks/use-settings';
import { useSneeze } from '@/hooks/use-sneeze';

// As long as the purr sample.
const PURR_MS = 3000;

export const AlbumPage = () => {
    const [album] = useSettings('album', defaultSettings.album);
    const [admin] = useSettings('admin', false);
    const found = foundCats(album).length;
    const [angry, setAngry] = useState(null);

    // Drawn on each visit: Haku leaves its own card to sit on Pan's.
    const [together] = useState(rollDuo);
    const [meal, setMeal] = useState(null);
    const [sneeze, startSneeze] = useSneeze();
    const [sneezer, setSneezer] = useState(null);
    const [petted, setPetted] = useState(null);
    // The click that ends a caress is not a tap.
    const $caressed = useRef(false);
    const $rest = useRef(null);

    const press = event => {
        $caressed.current = false;
        startStroke(event.clientX);
    };

    const caress = (cat, event) => {
        if (!moveStroke(event.clientX)) return;
        $caressed.current = true;
        playSound('purr');
        setPetted(cat.id);
        clearTimeout($rest.current);
        $rest.current = setTimeout(() => setPetted(null), PURR_MS);
    };

    const tap = (cat, event) => {
        if ($caressed.current) return;
        // Taps on the nose count apart from the ones that set off a prank.
        if (event.target.closest('[data-nose]')) {
            if (!tapNose(cat)) return meow(cat);
            setSneezer(cat.id);
            return startSneeze(cat);
        }
        const $art = event.currentTarget.querySelector('svg');
        const prank = tapForPrank(cat, $art);
        if (prank?.name === 'hearts') return playSound('purr');
        if (prank?.name === 'feast') {
            const food = FOODS[Math.floor(Math.random() * FOODS.length)];
            setMeal({ id: cat.id, food });
            setTimeout(() => setMeal(null), prank.duration);
        }
        if (prank?.name !== 'angry') return meow(cat);
        playSound('angry');
        setAngry(cat.id);
        setTimeout(() => setAngry(null), prank.duration);
    };

    return (
        <main className='mx-auto flex max-w-lg flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-10'>
            <PageHeader title='Álbum de gatos' />

            <p className='text-center text-sm text-pretty text-muted-foreground'>
                {found} de {CATS.length}. Los demás se esconden en el nivel diario,
                <br />
                uno por día y con un poco de suerte.
            </p>

            <ul data-block='Album' className='grid grid-cols-3 gap-2'>
                {CATS.map(cat => {
                    const unlocked = isUnlocked(album, cat);
                    const visible = unlocked || admin;
                    const away = together && isHaku(cat);

                    return (
                        <li key={cat.id} className='flex'>
                            <button
                                type='button'
                                disabled={!visible}
                                className={cn(
                                    'relative flex flex-1 touch-pan-y has-data-sneezing:z-20 flex-col items-center gap-2 rounded-2xl bg-card p-3 transition-[scale] outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
                                    { 'ring-2 ring-tier-expert': admin && !unlocked },
                                )}
                                onPointerDown={press}
                                onPointerMove={event => caress(cat, event)}
                                onPointerUp={endStroke}
                                onPointerCancel={endStroke}
                                onPointerLeave={endStroke}
                                onClick={event => tap(cat, event)}
                            >
                                <span className='absolute top-2 left-2.5 text-xs text-muted-foreground tabular-nums'>
                                    #{numberOf(cat)}
                                </span>
                                {away && <span className='size-20' />}
                                {visible && !away && (
                                    <AlbumCat
                                        duo={together && isPan(cat)}
                                        cat={cat}
                                        className='size-20'
                                        mood={
                                            (angry === cat.id && 'upset') ||
                                            (petted === cat.id && 'happy') ||
                                            'open'
                                        }
                                        bristled={angry === cat.id}
                                        sneeze={sneezer === cat.id ? sneeze : null}
                                        food={meal?.id === cat.id ? meal.food : null}
                                    />
                                )}
                                {!visible && (
                                    <CatIcon
                                        cat={cat}
                                        className='size-20 opacity-20 brightness-0'
                                    />
                                )}
                                <span className='font-heading font-semibold'>
                                    {visible && nameOf(album, cat)}
                                    {!visible && '???'}
                                </span>
                                {visible && (
                                    <span className='-mt-2 text-xs text-muted-foreground'>
                                        {PERSONALITIES[cat.personality].label}
                                    </span>
                                )}
                            </button>
                        </li>
                    );
                })}
            </ul>
        </main>
    );
};
