const ALLOWED_REPOS = new Set(['elaina', 'marisa', 'neurosama']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/**
 * Fetches and streams a random WebP image from Pantherasami's repo,
 * verifying upstream HTTP status, size, and strict image/webp content-type.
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
            redirect: 'error',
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

    const rawContentType = upstream.headers.get('content-type') || '';
    const mimeType = rawContentType.split(';', 1)[0].trim().toLowerCase();
    if (mimeType !== 'image/webp') {
        await upstream.body?.cancel().catch(() => {});
        return textError('Invalid upstream content type', 502);
    }

    const contentLengthHeader = upstream.headers.get('content-length');
    if (contentLengthHeader !== null) {
        const contentLength = Number(contentLengthHeader);
        if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_BYTES) {
            await upstream.body?.cancel().catch(() => {});
            return textError('Upstream image too large', 502);
        }
    }

    return new Response(upstream.body, {
        status: 200,
        headers: {
            'content-type': 'image/webp',
            'cache-control': 'no-cache, no-store, must-revalidate, max-age=0',
            'content-security-policy': "default-src 'none'; frame-ancestors 'none'; sandbox",
            'x-content-type-options': 'nosniff'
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
