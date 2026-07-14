import { GATEWAY_URL } from './config';

export async function searchYouTube(query: string) {
    const q = encodeURIComponent(query.trim());
    const res = await fetch(`${GATEWAY_URL}/api/search?q=${q}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Search failed: ${res.status}`);
    return res.json();
}



