import { useState } from 'react';

import { CatIcon } from '@/components/cat-icon';
import { randomCatFor } from '@/helpers/cats';

// Picks its cat once, when it lands on the tile, unless the daily level already drew one.
export const BoardCat = ({ region, drawn, ...props }) => {
    const [cat] = useState(() => randomCatFor(region));
    return <CatIcon cat={drawn ?? cat} {...props} />;
};
