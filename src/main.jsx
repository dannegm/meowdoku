import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { registerSW } from 'virtual:pwa-register';

import { BotGuard } from '@/components/app/bot-guard';
import { unlockAngels } from '@/helpers/album';
import { migrateStoredProgress } from '@/helpers/migrate';
import { initSound } from '@/helpers/sound';
import { trackArrival } from '@/helpers/tracking';
import { router } from '@/router';
import { settings } from '@/services/settings';
import '@/css/index.css';

migrateStoredProgress();
unlockAngels();
settings.registerDevTools();
registerSW({ immediate: true });
initSound();
trackArrival();

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BotGuard>
            <RouterProvider router={router} />
        </BotGuard>
    </StrictMode>,
);
