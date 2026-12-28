import { useState } from 'react';

import { CatIcon } from '@/components/cat-icon';
import { randomCat } from '@/helpers/cats';

export const LogoCat = () => {
    const [cat, setCat] = useState(() => randomCat());

    return (
        <button
            type='button'
            aria-label='Cambiar de gato'
            className='shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring'
            onClick={() => setCat(randomCat)}
        >
            {/* The key restarts the wiggle for every new cat. */}
            <span key={cat.id} className='flex animate-wiggle-in'>
                <CatIcon cat={cat} className='size-20 animate-float' />
            </span>
        </button>
    );
};
