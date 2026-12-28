import { useState } from 'react';

import { CatIcon } from '@/components/cat-icon';
import { randomCatFor } from '@/helpers/cats';

// Picks its cat once, when it lands on the tile.
export const BoardCat = ({ region, ...props }) => {
    const [cat] = useState(() => randomCatFor(region));
    return <CatIcon cat={cat} {...props} />;
};
