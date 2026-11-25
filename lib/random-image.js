const ALLOWED_REPOS = new Set(['elaina', 'marisa', 'neurosama']);

/**
 * Fetches and streams a random WebP image from Pantherasami's repo,
 * verifying upstream HTTP status and image/* content-type.
 */
export async function serveRandomImage(name, max = 400) {
    if (!ALLOWED_REPOS.has(name) || !Number.isInteger(max) || max < 1) {
        return textError('Not found', 404);
    }

    const id = Math.ceil(Math.random() * max);
    const upstreamUrl = `https://raw.githubusercontent.com/Pantherasami/${name}.webp/main/${id}.webp`;

    let upstream;
    try {
        upstream = await fetch(upstreamUrl, {
            signal: AbortSignal.timeout(8000)
        });
    } catch {
        return textError('Upstream image fetch failed', 502);
    }

    if (!upstream.ok) {
        await upstream.body?.cancel().catch(() => {});
        return upstream.status === 404
            ? textError('Image not found', 404)
            : textError('Upstream image error', 502);
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('image/')) {
        await upstream.body?.cancel().catch(() => {});
        return textError('Invalid upstream content type', 502);
    }

    return new Response(upstream.body, {
        status: 200,
        headers: {
            'content-type': contentType,
            'cache-control': 'no-cache, no-store, must-revalidate, max-age=0'
        }
    });
}

function textError(message, status) {
    return new Response(message, {
        status,
        headers: {
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': 'no-store'
        }
    });
}
