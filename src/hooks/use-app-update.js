import { useEffect, useState } from 'react';

import { fetchRemoteVersion } from '@/helpers/app-update';

const CHECK_MS = 15 * 1000;

// Whether the server already has another commit than the one running.
export const useAppUpdate = () => {
    const [remote, setRemote] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const check = async () => {
            const next = await fetchRemoteVersion();
            if (!cancelled && next) setRemote(next);
        };
        const handleVisibility = () => {
            if (document.visibilityState === 'visible') check();
        };

        check();
        const interval = setInterval(check, CHECK_MS);
        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            cancelled = true;
            clearInterval(interval);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, []);

    return Boolean(remote) && remote.commit !== __COMMIT_HASH__;
};
