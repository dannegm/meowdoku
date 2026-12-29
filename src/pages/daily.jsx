import { useState } from 'react';

import { dailyLevel, dateKey } from '@/helpers/daily';
import { LevelGame } from '@/pages/level';

export const DailyPage = () => {
    // Fixed on arrival: passing midnight doesn't swap the board mid-game.
    const [level] = useState(() => dailyLevel(dateKey()));

    return <LevelGame key={level.id} level={level} />;
};
