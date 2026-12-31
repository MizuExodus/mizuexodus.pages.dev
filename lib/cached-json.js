const inFlightFetches = new Map();
const inFlightRefreshes = new Map();

/**
 * Shared edge-cached JSON helper with normalized cache keys,
 * age-based stale-while-revalidate, in-flight deduplication,
 * and stale-on-error fallback.
 */
export async function serveCachedJson({
    request,
    waitUntil,
    cachePath,
    freshTtlMs,
    maxServeTtlMs,
    cacheRetentionSec = 86400,
    clientMaxAgeSec = 60,
    canRefresh = true,
    fetcher,
    validate,
    errorMessage = 'Upstream service unavailable'
}) {
    const schedule = typeof waitUntil === 'function' ? waitUntil : () => {};
    const cacheKey = new URL(cachePath, request.url).toString();
    let cachedData = null;
    let cachedAt = 0;

    try {
        const cachedRes = await caches.default.match(cacheKey);
        if (cachedRes) {
            const parsed = await cachedRes.json();
            if (!validate || validate(parsed)) {
                cachedData = parsed;
                cachedAt = Number(cachedRes.headers.get('x-cached-at')) || 0;
            }
        }
    } catch {
        // Ignore unavailable or corrupt cache entries
    }

    const ageMs = cachedAt > 0 ? Math.max(0, Date.now() - cachedAt) : Infinity;

    if (cachedData !== null && ageMs < maxServeTtlMs) {
        if (ageMs >= freshTtlMs && canRefresh) {
            schedule(refreshCache(cacheKey, fetcher, cacheRetentionSec));
        }
        return jsonResponse(cachedData, 200, `public, max-age=${clientMaxAgeSec}`);
    }

    try {
        const freshData = await fetchOnce(cacheKey, fetcher);
        schedule(writeCache(cacheKey, freshData, cacheRetentionSec));
        return jsonResponse(freshData, 200, `public, max-age=${clientMaxAgeSec}`);
    } catch (err) {
        if (cachedData !== null) {
            return jsonResponse(cachedData, 200, 'no-store');
        }
        const status = err?.status === 503 ? 503 : 502;
        return jsonResponse({ error: err?.publicMessage || errorMessage }, status, 'no-store');
    }
}

function fetchOnce(cacheKey, fetcher) {
    const existing = inFlightFetches.get(cacheKey);
    if (existing) {
        return existing;
    }

    const pending = Promise.resolve()
        .then(() => fetcher())
        .finally(() => {
            inFlightFetches.delete(cacheKey);
        });
    inFlightFetches.set(cacheKey, pending);
    return pending;
}

function refreshCache(cacheKey, fetcher, cacheRetentionSec) {
    const existing = inFlightRefreshes.get(cacheKey);
    if (existing) {
        return existing;
    }

    const pending = (async () => {
        try {
            const freshData = await fetchOnce(cacheKey, fetcher);
            await writeCache(cacheKey, freshData, cacheRetentionSec);
        } catch {
            // Preserve existing cache on background refresh failure
        } finally {
            inFlightRefreshes.delete(cacheKey);
        }
    })();
    inFlightRefreshes.set(cacheKey, pending);
    return pending;
}

async function writeCache(cacheKey, data, cacheRetentionSec) {
    try {
        await caches.default.put(cacheKey, new Response(JSON.stringify(data), {
            headers: {
                'content-type': 'application/json; charset=utf-8',
                'cache-control': `public, max-age=${cacheRetentionSec}`,
                'x-cached-at': String(Date.now())
            }
        }));
    } catch {
        // Ignore cache write failures
    }
}

function jsonResponse(data, status, cacheControl) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': cacheControl,
            'cross-origin-resource-policy': 'same-origin'
        }
    });
}
