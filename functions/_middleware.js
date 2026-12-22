export async function onRequest({ next }) {
    const response = await next();
    if (response.status === 101) {
        return response;
    }

    const headers = new Headers(response.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

    const contentType = (headers.get('content-type') || '').toLowerCase();
    if (
        !headers.has('Content-Security-Policy')
        && (contentType.startsWith('application/json') || contentType.startsWith('text/plain'))
    ) {
        headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    }

    const body = response.status === 204 || response.status === 205 || response.status === 304
        ? null
        : response.body;

    return new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers
    });
}
