// Ported from `../pinia`.

export const fetchRemoteVersion = async () => {
    try {
        const response = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) return null;
        const data = await response.json();
        return typeof data?.commit === 'string' ? data : null;
    } catch {
        return null;
    }
};

// Drops the service worker and its caches, so the reload brings the latest version. Progress is in
// localStorage and stays. Offline it only reloads: without the caches nothing would load.
export const forceRefresh = async () => {
    if (navigator.onLine) {
        const workers = (await navigator.serviceWorker?.getRegistrations()) ?? [];
        await Promise.all(workers.map(worker => worker.unregister()));
        const names = (await window.caches?.keys()) ?? [];
        await Promise.all(names.map(name => caches.delete(name)));
    }
    window.location.reload();
};
