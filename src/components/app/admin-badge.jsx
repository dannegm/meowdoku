import { useEffect, useState } from 'react';

import { useSettings } from '@/hooks/use-settings';

const TOAST_MS = 2000;

// Reminds that admin mode is on (tapping it turns it off) and announces each change.
export const AdminBadge = () => {
    const [admin, setAdmin] = useSettings('admin', false);
    const [seen, setSeen] = useState(admin);
    const [toast, setToast] = useState(null);

    if (seen !== admin) {
        setSeen(admin);
        setToast(admin ? 'Entraste al modo admin' : 'Saliste del modo admin');
    }

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), TOAST_MS);
        return () => clearTimeout(timer);
    }, [toast]);

    return (
        <>
            {admin && (
                <button
                    type='button'
                    data-block='AdminBadge'
                    aria-label='Salir del modo admin'
                    className='fixed top-[calc(env(safe-area-inset-top)+0.125rem)] left-1/2 z-40 -translate-x-1/2 rounded-full bg-tier-expert px-2 text-[0.625rem] leading-4 font-bold text-background uppercase'
                    onClick={() => setAdmin(false)}
                >
                    Admin
                </button>
            )}

            <div
                role='status'
                className='pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-50 flex justify-center px-4'
            >
                {toast && (
                    <p
                        data-block='AdminToast'
                        className='animate-bounce-in rounded-full bg-tier-expert px-4 py-2 text-sm font-semibold text-background'
                    >
                        {toast}
                    </p>
                )}
            </div>
        </>
    );
};
