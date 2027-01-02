import { useEffect, useRef, useState } from 'react';
import { HeartIcon } from '@phosphor-icons/react';

import { CatIcon } from '@/components/cat-icon';
import { PageHeader } from '@/components/layout/page-header';
import { LiveCat } from '@/components/live-cat';
import { CATS } from '@/constants/cats';
import { defaultSettings } from '@/constants/default-settings';
import { PERSONALITIES } from '@/constants/personalities';
import { isHaku, isPan, rollDuo } from '@/helpers/duo';
import { foundCats, isUnlocked, nameOf, numberOf } from '@/helpers/album';
import { spend } from '@/helpers/love';
import { isAsleep, isNight } from '@/helpers/sleep';
import { playSound } from '@/helpers/sound';
import { cn } from '@/helpers/utils';
import { useCatPlay } from '@/hooks/use-cat-play';
import { useSettings } from '@/hooks/use-settings';

// Turning the light on this many times wakes the sleeping cats in a bad mood.
const SWITCHES = 3;
const GRUMBLE_MS = 1500;

const AlbumCard = ({ cat, album, admin, together, grumbling }) => {
    const unlocked = isUnlocked(album, cat);
    const visible = unlocked || admin;
    const away = together && isHaku(cat);
    const { artProps, targetProps } = useCatPlay(cat);
    const [loved] = useSettings(`love.${cat.id}`, false);
    // Asleep as in the dark, which is where the switching woke it from.
    const grumpy = grumbling && isAsleep(cat, new Date(), false);

    return (
        <li className='flex'>
            <button
                type='button'
                disabled={!visible}
                className={cn(
                    'relative flex flex-1 touch-pan-y select-none has-data-sneezing:z-20 flex-col items-center gap-2 rounded-2xl bg-card p-3 transition-[scale] outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
                    {
                        'ring-2 ring-tier-expert': admin && !unlocked,
                        'bg-[color-mix(in_oklab,#ff6f91_12%,var(--card))]': loved,
                    },
                )}
                {...targetProps}
            >
                <span className='absolute top-2 left-2.5 text-xs text-muted-foreground tabular-nums'>
                    #{numberOf(cat)}
                </span>
                {loved && (
                    <HeartIcon
                        weight='fill'
                        aria-label='Con amor'
                        className='absolute top-2 right-2.5 size-4 text-[#ff6f91]'
                    />
                )}
                {away && <span className='size-20' />}
                {visible && !away && (
                    <LiveCat
                        boxable
                        duo={together && isPan(cat)}
                        cat={cat}
                        className='size-20'
                        {...artProps}
                        mood={artProps.mood ?? (grumpy ? 'upset' : 'open')}
                    />
                )}
                {!visible && <CatIcon cat={cat} className='size-20 opacity-20 brightness-0' />}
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
};

export const AlbumPage = () => {
    const [album] = useSettings('album', defaultSettings.album);
    const [admin] = useSettings('admin', false);
    const found = foundCats(album).length;
    // Drawn on each visit: Haku leaves its own card to sit on Pan's.
    const [together] = useState(rollDuo);
    // The count lasts until the cats complain or the album is left.
    const [theme] = useSettings('theme', 'dark');
    const $theme = useRef(theme);
    const $lights = useRef(0);
    const [grumbling, setGrumbling] = useState(false);

    useEffect(() => {
        if ($theme.current === theme) return;
        $theme.current = theme;
        // By day the switching bothers no one.
        if (!isNight()) return;
        if (theme !== 'light') return;
        $lights.current += 1;
        if ($lights.current < SWITCHES) return;
        $lights.current = 0;
        const sleepers = CATS.filter(
            cat => (admin || isUnlocked(album, cat)) && isAsleep(cat, new Date(), false),
        );
        if (!sleepers.length) return;
        // A sleepy cat that has to complain loses its love.
        sleepers.filter(cat => cat.personality === 'sleepy').forEach(spend);
        playSound('meow-08');
        setGrumbling(true);
    }, [theme, album, admin]);

    useEffect(() => {
        if (!grumbling) return;
        const timer = setTimeout(() => setGrumbling(false), GRUMBLE_MS);
        return () => clearTimeout(timer);
    }, [grumbling]);

    return (
        <main className='mx-auto flex max-w-lg flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-10'>
            <PageHeader title='Álbum de gatos' />

            <p className='text-center text-sm text-pretty text-muted-foreground'>
                {found} de {CATS.length}. Los demás se esconden en el nivel diario,
                <br />
                uno por día y con un poco de suerte.
            </p>

            <ul data-block='Album' className='grid grid-cols-3 gap-2'>
                {CATS.map(cat => (
                    <AlbumCard
                        key={cat.id}
                        cat={cat}
                        album={album}
                        admin={admin}
                        together={together}
                        grumbling={grumbling}
                    />
                ))}
            </ul>
        </main>
    );
};
