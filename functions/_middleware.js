const BLOCKED_EXACT_PATHS = new Set([
    '/wrangler.jsonc',
    '/wrangler.toml'
]);

const DEFAULT_HTML_CSP = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "style-src-elem 'self'",
    "style-src-attr 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: https://cdn.discordapp.com https://media.discordapp.net https://i.scdn.co https://count.getloli.com",
    "media-src 'self'",
    "connect-src 'self' wss://api.lanyard.rest https://discord.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    'upgrade-insecure-requests'
].join('; ');

const STRICT_FALLBACK_CSP = "default-src 'none'; frame-ancestors 'none'; sandbox";

function hasBlockedPath(pathname) {
    const normalized = pathname.replace(/\/+/g, '/').toLowerCase();
    if (normalized === '/lib' || normalized.startsWith('/lib/')) {
        return true;
    }
    if (BLOCKED_EXACT_PATHS.has(normalized)) {
        return true;
    }

    const segments = normalized.split('/').filter(Boolean);
    for (let i = 0; i < segments.length; i += 1) {
        const segment = segments[i];
        if (segment.startsWith('.') && !(i === 0 && segment === '.well-known')) {
            return true;
        }
    }
    return false;
}

function isBlockedInternalRequest(request) {
    let pathname;
    try {
        pathname = new URL(request.url).pathname;
    } catch {
        return false;
    }

    if (hasBlockedPath(pathname)) {
        return true;
    }

    try {
        const decoded = decodeURIComponent(pathname);
        if (decoded !== pathname && hasBlockedPath(decoded)) {
            return true;
        }
    } catch {
        return true;
    }

    return false;
}

function applySecurityHeaders(headers) {
    headers.set('X-Content-Type-Options', 'nosniff');
    if (!headers.has('Referrer-Policy')) {
        headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    }
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), display-capture=()');
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');

    const contentType = (headers.get('content-type') || '').toLowerCase();
    if (contentType.startsWith('application/json') && !headers.has('Cross-Origin-Resource-Policy')) {
        headers.set('Cross-Origin-Resource-Policy', 'same-origin');
    }

    if (!headers.has('Content-Security-Policy')) {
        headers.set(
            'Content-Security-Policy',
            contentType.startsWith('text/html') ? DEFAULT_HTML_CSP : STRICT_FALLBACK_CSP
        );
    }
}

export async function onRequest({ request, next }) {
    if (isBlockedInternalRequest(request)) {
        const headers = new Headers({
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': 'no-store'
        });
        applySecurityHeaders(headers);
        return new Response('Not found', { status: 404, headers });
    }

    const response = await next();
    if (response.status === 101) {
        return response;
    }

    const headers = new Headers(response.headers);
    applySecurityHeaders(headers);

    const body = response.status === 204 || response.status === 205 || response.status === 304
        ? null
        : response.body;

    return new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers
    });
}
