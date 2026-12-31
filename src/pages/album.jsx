import { useState } from 'react';

import { AlbumCat } from '@/components/album/album-cat';
import { CatIcon } from '@/components/cat-icon';
import { PageHeader } from '@/components/layout/page-header';
import { CATS } from '@/constants/cats';
import { defaultSettings } from '@/constants/default-settings';
import { PERSONALITIES } from '@/constants/personalities';
import { foundCats, isUnlocked, nameOf, numberOf } from '@/helpers/album';
import { meow } from '@/helpers/meow';
import { tapForPrank } from '@/helpers/prank';
import { playSound } from '@/helpers/sound';
import { cn } from '@/helpers/utils';
import { useSettings } from '@/hooks/use-settings';

export const AlbumPage = () => {
    const [album] = useSettings('album', defaultSettings.album);
    const [admin] = useSettings('admin', false);
    const found = foundCats(album).length;
    const [angry, setAngry] = useState(null);

    const tap = (cat, $art) => {
        const prank = tapForPrank(cat, $art);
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

                    return (
                        <li key={cat.id} className='flex'>
                            <button
                                type='button'
                                disabled={!visible}
                                className={cn(
                                    'relative flex flex-1 flex-col items-center gap-2 rounded-2xl bg-card p-3 transition-[scale] outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
                                    { 'ring-2 ring-tier-expert': admin && !unlocked },
                                )}
                                onClick={event => tap(cat, event.currentTarget.querySelector('svg'))}
                            >
                                <span className='absolute top-2 left-2.5 text-xs text-muted-foreground tabular-nums'>
                                    #{numberOf(cat)}
                                </span>
                                {visible && (
                                    <AlbumCat
                                        cat={cat}
                                        className='size-20'
                                        mood={angry === cat.id ? 'upset' : 'open'}
                                        bristled={angry === cat.id}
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
