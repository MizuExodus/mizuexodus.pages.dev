import { serveCachedJson } from '../lib/cached-json.js';

const LANYARD_USER_URL = 'https://api.lanyard.rest/v1/users/871407667501994015';

export function onRequestGet({ request, waitUntil }) {
    return serveCachedJson({
        request,
        waitUntil,
        cachePath: '/fetchlanyard',
        freshTtlMs: 30 * 1000,
        maxServeTtlMs: 120 * 1000,
        cacheRetentionSec: 3600,
        clientMaxAgeSec: 15,
        fetcher: fetchData,
        validate: isValidLanyardPayload,
        errorMessage: 'Lanyard presence temporarily unavailable'
    });
}

function isValidLanyardPayload(data) {
    return Boolean(
        data
        && typeof data === 'object'
        && data.discord_user
        && typeof data.discord_status === 'string'
        && Array.isArray(data.activities)
    );
}

async function fetchData() {
    const response = await fetch(LANYARD_USER_URL, {
        redirect: 'error',
        headers: {
            'accept': 'application/json'
        },
        signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) {
        throw new Error(`Lanyard API HTTP ${response.status}`);
    }

    const payload = await response.json();
    if (!payload || payload.success !== true || !payload.data?.discord_user) {
        throw new Error('Unexpected Lanyard API response');
    }

    return {
        discord_user: payload.data.discord_user,
        discord_status: typeof payload.data.discord_status === 'string' ? payload.data.discord_status : 'offline',
        activities: Array.isArray(payload.data.activities) ? payload.data.activities : []
    };
}
