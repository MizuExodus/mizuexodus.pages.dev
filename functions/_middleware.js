export async function onRequest({ next }) {
    const response = await next();
    if (response.status === 101) {
        return response;
    }

    const headers = new Headers(response.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Frame-Options', 'DENY');

    const body = response.status === 204 || response.status === 205 || response.status === 304
        ? null
        : response.body;

    return new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers
    });
}
