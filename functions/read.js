const COOKIE_NAME = 'read_session';
const SESSION_TTL_SEC = 900;
const MAX_CLOCK_SKEW_SEC = 60;
const MAX_BODY_CHARS = 1024;
const MAX_PASSWORD_LEN = 256;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_FAILS = 8;
const RATE_LIMIT_PRUNE_THRESHOLD = 256;

const READ_PAGE_CSP = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "style-src-elem 'self'",
    "font-src 'self'",
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    'upgrade-insecure-requests'
].join('; ');

const TOKEN_RE = /^(\d+)\.([0-9a-f]{32})\.([0-9a-f]{64})$/;
const encoder = new TextEncoder();
const utf8Decoder = new TextDecoder('utf-8', { fatal: true });
const failedAttempts = new Map();

function decodeBase64Utf8(b64) {
    try {
        const cleaned = b64.replace(/\s+/g, '');
        if (!cleaned) return '';
        const binary = atob(cleaned);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i);
        }
        return utf8Decoder.decode(bytes);
    } catch {
        return '';
    }
}

async function getSecretConfig(env) {
    const password = typeof env?.READ_PASSWORD === 'string' ? env.READ_PASSWORD.trim() : '';
    let content = '';
    if (typeof env?.READ_CONTENT_B64 === 'string' && env.READ_CONTENT_B64.trim() !== '') {
        content = decodeBase64Utf8(env.READ_CONTENT_B64);
    } else if (typeof env?.READ_CONTENT === 'string' && env.READ_CONTENT.trim() !== '') {
        content = env.READ_CONTENT;
    }

    if (!password || !content) {
        return null;
    }

    const sessionSecret = typeof env?.READ_SESSION_SECRET === 'string' ? env.READ_SESSION_SECRET : '';
    const keyMaterial = `read-signing:v1:${sessionSecret}:${password}:${content}`;
    const hmacKey = await crypto.subtle.importKey(
        'raw',
        encoder.encode(keyMaterial),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );

    return { password, content, hmacKey };
}

function timingSafeEqualBytes(a, b) {
    if (a.length !== b.length) {
        return false;
    }
    let diff = 0;
    for (let i = 0; i < a.length; i += 1) {
        diff |= a[i] ^ b[i];
    }
    return diff === 0;
}

async function signBytes(hmacKey, message) {
    const sig = await crypto.subtle.sign('HMAC', hmacKey, encoder.encode(message));
    return new Uint8Array(sig);
}

function bytesToHex(bytes) {
    let hex = '';
    for (let i = 0; i < bytes.length; i += 1) {
        hex += bytes[i].toString(16).padStart(2, '0');
    }
    return hex;
}

function hexToBytes(hex) {
    if (hex.length % 2 !== 0) return null;
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i += 1) {
        const byte = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
        if (Number.isNaN(byte)) return null;
        out[i] = byte;
    }
    return out;
}

async function verifyPassword(hmacKey, submitted, expected) {
    const [submittedSig, expectedSig] = await Promise.all([
        signBytes(hmacKey, `pw:${submitted}`),
        signBytes(hmacKey, `pw:${expected}`)
    ]);
    return timingSafeEqualBytes(submittedSig, expectedSig);
}

async function createSessionToken(hmacKey) {
    const expSec = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
    const nonceBytes = new Uint8Array(16);
    crypto.getRandomValues(nonceBytes);
    const nonceHex = bytesToHex(nonceBytes);
    const sigBytes = await signBytes(hmacKey, `read-session:v1:${expSec}.${nonceHex}`);
    return `${expSec}.${nonceHex}.${bytesToHex(sigBytes)}`;
}

function extractCookieValue(cookieHeader, name) {
    if (!cookieHeader) return '';
    const parts = cookieHeader.split(';');
    for (let i = 0; i < parts.length; i += 1) {
        const part = parts[i].trim();
        const eqIdx = part.indexOf('=');
        if (eqIdx === -1) continue;
        if (part.slice(0, eqIdx).trim() === name) {
            return part.slice(eqIdx + 1).trim();
        }
    }
    return '';
}

async function verifySessionCookie(request, hmacKey) {
    const token = extractCookieValue(request.headers.get('cookie') || '', COOKIE_NAME);
    if (!token) return false;

    const match = TOKEN_RE.exec(token);
    if (!match) return false;

    const expSec = Number(match[1]);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!Number.isSafeInteger(expSec) || expSec < nowSec || expSec > nowSec + SESSION_TTL_SEC + MAX_CLOCK_SKEW_SEC) {
        return false;
    }

    const providedSig = hexToBytes(match[3]);
    if (!providedSig) return false;

    const expectedSig = await signBytes(hmacKey, `read-session:v1:${match[1]}.${match[2]}`);
    return timingSafeEqualBytes(providedSig, expectedSig);
}

function getClientIp(request) {
    return request.headers.get('cf-connecting-ip') || 'local';
}

function pruneExpiredAttempts(now) {
    if (failedAttempts.size <= RATE_LIMIT_PRUNE_THRESHOLD) return;
    for (const [key, entry] of failedAttempts) {
        if (entry.resetAt <= now) {
            failedAttempts.delete(key);
        }
    }
}

function isRateLimited(ip, now) {
    pruneExpiredAttempts(now);
    const entry = failedAttempts.get(ip);
    if (!entry) return false;
    if (entry.resetAt <= now) {
        failedAttempts.delete(ip);
        return false;
    }
    return entry.count >= RATE_LIMIT_MAX_FAILS;
}

function recordFailure(ip, now) {
    pruneExpiredAttempts(now);
    const entry = failedAttempts.get(ip);
    if (!entry || entry.resetAt <= now) {
        failedAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
        return;
    }
    entry.count += 1;
}

function jsonResponse(payload, status, extraHeaders = {}) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
            ...extraHeaders
        }
    });
}

function htmlHeaders() {
    return {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'private, no-store, no-cache, must-revalidate',
        'pragma': 'no-cache',
        'vary': 'Cookie',
        'x-robots-tag': 'noindex, nofollow, noarchive',
        'referrer-policy': 'no-referrer',
        'content-security-policy': READ_PAGE_CSP
    };
}

function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatParagraphsHtml(content) {
    return content
        .trim()
        .split(/\r?\n\r?\n+/)
        .map(paragraph => `<p>${escapeHtml(paragraph).replace(/\r?\n/g, '<br>')}</p>`)
        .join('\n');
}

function renderStatusPage(title, message, status) {
    const html = `<!DOCTYPE html>
<html lang="en" translate="no">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow, noarchive">
    <title>MizuExodus</title>
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="stylesheet" href="/index.css">
</head>
<body>
    <img class="background read-background" src="/bg.avif" alt="">
    <main class="read-page">
        <article class="read-card read-denied">
            <h1 class="read-denied-title">${escapeHtml(title)}</h1>
            <p class="read-denied-text">${escapeHtml(message)}</p>
            <a class="read-denied-link" href="/">&larr; Back to main page</a>
        </article>
    </main>
</body>
</html>`;
    return new Response(html, { status, headers: htmlHeaders() });
}

function renderAuthorizedPage(content) {
    const paragraphsHtml = formatParagraphsHtml(content);
    const html = `<!DOCTYPE html>
<html lang="en" translate="no">
<head>
    <meta charset="utf-8">
    <script src="/boot-init.js"></script>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow, noarchive">
    <title>MizuExodus</title>
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="stylesheet" href="/index.css">
    <noscript>
        <link rel="stylesheet" href="/noscript.css">
    </noscript>
</head>
<body>
    <div id="boot-terminal" class="boot-terminal is-running" role="presentation" aria-hidden="true">
        <div class="boot-terminal-window">
            <div class="boot-terminal-chrome">
                <span class="boot-terminal-dot boot-terminal-dot--r" aria-hidden="true"></span>
                <span class="boot-terminal-dot boot-terminal-dot--y" aria-hidden="true"></span>
                <span class="boot-terminal-dot boot-terminal-dot--g" aria-hidden="true"></span>
                <span class="boot-terminal-title">bash</span>
            </div>
            <div class="boot-terminal-body">
                <div class="boot-terminal-line">
                    <span id="boot-cmd" class="boot-terminal-typed"></span><span class="boot-terminal-cursor" aria-hidden="true"></span>
                </div>
            </div>
        </div>
    </div>
    <script src="/read-boot.js"></script>
    <img class="background read-background" src="/bg.avif" alt="">
    <main class="read-page">
        <article class="read-card">
            <div class="read-content">
                ${paragraphsHtml}
            </div>
        </article>
    </main>
</body>
</html>`;
    return new Response(html, { status: 200, headers: htmlHeaders() });
}

export async function onRequestPost({ request, env }) {
    let requestUrl;
    try {
        requestUrl = new URL(request.url);
    } catch {
        return jsonResponse({ ok: false, error: 'Forbidden' }, 403);
    }

    const origin = request.headers.get('origin');
    if (origin !== requestUrl.origin) {
        return jsonResponse({ ok: false, error: 'Forbidden' }, 403);
    }

    const fetchSite = request.headers.get('sec-fetch-site');
    if (fetchSite !== null && fetchSite !== 'same-origin') {
        return jsonResponse({ ok: false, error: 'Forbidden' }, 403);
    }

    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    if (!contentType.startsWith('application/json')) {
        return jsonResponse({ ok: false, error: 'Unsupported content type' }, 415);
    }

    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader !== null) {
        const contentLength = Number(contentLengthHeader);
        if (Number.isFinite(contentLength) && contentLength > MAX_BODY_CHARS) {
            return jsonResponse({ ok: false, error: 'Request too large' }, 413);
        }
    }

    const config = await getSecretConfig(env);
    if (!config) {
        return jsonResponse({ ok: false, error: 'Protected page is not configured' }, 503);
    }

    const clientIp = getClientIp(request);
    const now = Date.now();
    if (isRateLimited(clientIp, now)) {
        return jsonResponse({ ok: false, error: 'Too many attempts. Please wait a moment.' }, 429);
    }

    let rawBody;
    try {
        rawBody = await request.text();
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid request body' }, 400);
    }

    if (rawBody.length > MAX_BODY_CHARS) {
        return jsonResponse({ ok: false, error: 'Request too large' }, 413);
    }

    let body;
    try {
        body = JSON.parse(rawBody);
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
    }

    const submittedPassword = typeof body?.password === 'string' ? body.password.trim() : '';
    if (!submittedPassword || submittedPassword.length > MAX_PASSWORD_LEN) {
        recordFailure(clientIp, now);
        await new Promise(resolve => setTimeout(resolve, 300));
        return jsonResponse({ ok: false, error: 'Incorrect password.' }, 401);
    }

    const isValid = await verifyPassword(config.hmacKey, submittedPassword, config.password);
    if (!isValid) {
        recordFailure(clientIp, now);
        await new Promise(resolve => setTimeout(resolve, 300));
        return jsonResponse({ ok: false, error: 'Incorrect password.' }, 401);
    }

    failedAttempts.delete(clientIp);
    const token = await createSessionToken(config.hmacKey);
    const secureFlag = requestUrl.protocol === 'https:' ? '; Secure' : '';
    const setCookie = `${COOKIE_NAME}=${token}; Max-Age=${SESSION_TTL_SEC}; Path=/read; HttpOnly; SameSite=Lax${secureFlag}`;

    return jsonResponse(
        { ok: true, redirectTo: '/read' },
        200,
        { 'set-cookie': setCookie }
    );
}

export async function onRequestGet({ request, env }) {
    const config = await getSecretConfig(env);
    if (!config) {
        return renderStatusPage('Page Unavailable', 'This page is not configured yet.', 503);
    }

    const authorized = await verifySessionCookie(request, config.hmacKey);
    if (!authorized) {
        return renderStatusPage('Access Denied', 'Password authorization is required to read this page.', 403);
    }

    return renderAuthorizedPage(config.content);
}
