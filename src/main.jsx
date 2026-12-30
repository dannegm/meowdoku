import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { registerSW } from 'virtual:pwa-register';

import { migrateStoredProgress } from '@/helpers/migrate';
import { router } from '@/router';
import { settings } from '@/services/settings';
import '@/css/index.css';

migrateStoredProgress();
settings.registerDevTools();
registerSW({ immediate: true });

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);
