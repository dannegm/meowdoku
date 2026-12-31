import { useEffect, useState } from 'react';

import { CatIcon } from '@/components/cat-icon';
import { randomCatFor } from '@/helpers/cats';
import { meow } from '@/helpers/meow';

// Picks its cat once, when it lands on the tile, unless the daily level already drew one.
// `vocal` is read on landing: the cat meows then, and not for boards restored or revealed.
export const BoardCat = ({ region, drawn, vocal, ...props }) => {
    const [picked] = useState(() => randomCatFor(region));
    const [meows] = useState(vocal);
    const cat = drawn ?? picked;

    // The wait lets the daily level swap in the cat it drew before anyone is heard.
    useEffect(() => {
        if (!meows) return;
        const timer = setTimeout(() => meow(cat));
        return () => clearTimeout(timer);
    }, [cat, meows]);

    return <CatIcon cat={cat} data-cat={cat.id} {...props} />;
};
