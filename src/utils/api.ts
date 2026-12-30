import { auth } from '../firebase';

const configuredUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isLocalUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(configuredUrl);

/** Address of the backend. In development Vite forwards /api to it, so no address is needed. */
const getApiBase = (): string => {
    if (import.meta.env.DEV) return '';
    const isLocalPage = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (!configuredUrl || (isLocalUrl && !isLocalPage)) {
        // A student's browser cannot reach a server on the developer's computer
        console.error('VITE_API_URL must be set to the public address of the backend. See DEPLOYMENT.md.');
        throw new Error('This service is not available right now. Please try again later.');
    }
    return configuredUrl;
};

interface PostOptions {
    /** Send the signed-in user's token */
    withLogin?: boolean;
    /** Shown when the server gives no reason */
    errorMessage?: string;
}

/** POST to the backend and return its JSON. Throws an Error whose message can be shown to the user. */
export const postApi = async <T = unknown>(path: string, body: unknown, options: PostOptions = {}): Promise<T> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (options.withLogin) {
        const idToken = await auth?.currentUser?.getIdToken();
        if (!idToken) throw new Error('Please log in first.');
        headers.Authorization = `Bearer ${idToken}`;
    }

    const url = `${getApiBase()}${path}`;
    let response: Response;
    try {
        response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    } catch {
        throw new Error('Could not reach the server. Please check your internet connection and try again.');
    }
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
        throw new Error(data?.error || options.errorMessage || 'Something went wrong. Please try again.');
    }
    return data;
};
