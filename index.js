updateScrollPercent();
['scroll', 'resize'].forEach(e => addEventListener(e, updateScrollPercent));

function updateScrollPercent() {
    document.body.style.setProperty('--scroll', scrollY / innerHeight);
}

const bg = document.querySelector('.background');

addEventListener('touchstart', () => bg.style.setProperty('--multiplier', '0'), { once: true });

let isUpdatingBgPosition = false;
let isMouseLeft = false;

addEventListener('mousemove', ({ clientX, clientY }) => {
    if (isUpdatingBgPosition) return;
    isUpdatingBgPosition = true;
    requestAnimationFrame(() => {
        if (isMouseLeft) return isUpdatingBgPosition = false;
        bg.style.setProperty('--tx', `${20 * (clientX - innerWidth / 2) / innerWidth}px`);
        bg.style.setProperty('--ty', `${20 * (clientY - innerHeight / 2) / innerHeight}px`);
        isUpdatingBgPosition = false;
    });
});

document.addEventListener('mouseleave', () => {
    isMouseLeft = true;
    bg.removeAttribute('style');
    applyBackgroundTransition();
});

document.addEventListener('mouseenter', () => {
    isMouseLeft = false;
    applyBackgroundTransition();
});

function applyBackgroundTransition() {
    bg.style.transition = 'transform .1s linear';
    bg.addEventListener('transitionend', () => bg.style.transition = '', { once: true });
}

const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="65 292 420 96">' +
  '<style>' +
  '@keyframes dash{0%{stroke-dashoffset:500px;}to{stroke-dashoffset:0;};}' +
  '@keyframes stroke-width{0%{stroke-width:1px;}to{stroke-width:4px;};}' +
  '@keyframes fade{0%{opacity:0;}to{opacity:1;};}' +
  'path{' +
  'fill:none;' +
  'stroke:%23fff;' +
  'stroke-linecap:round;' +
  'stroke-linejoin:round;' +
  'stroke-width:3px;' +
  'stroke-dasharray:500px;' +
  'stroke-dashoffset:500px;' +
  'animation:' +
  'dash 1s cubic-bezier(.8,0,.2,1) var(--delay) forwards,' +
  'stroke-width 1s cubic-bezier(.8,0,.2,1) calc(var(--delay) + .5s) forwards,' +
  'fade .2s linear var(--delay) forwards;' +
  '}' +
  '</style>' +
  '<path d="m 96.351207,364.13277 q -8.233336,0 -13.346672,-3.77001 -5.070002,-3.81333 -8.060003,-11.44 0,0 0,0 0,0 0,0 l 5.893336,-2.16667 q 0,0 0,0 0,0 0,0 2.21,5.89334 6.110002,8.62334 3.943335,2.68667 9.490004,2.68667 6.153336,0 9.576666,-2.81667 3.42334,-2.81667 3.42334,-7.84334 v 0 q 0,-4.55 -3.20667,-7.58333 -3.16333,-3.03334 -11.483337,-5.93667 -10.096671,-3.51 -13.953339,-7.32334 -3.856668,-3.85667 -3.856668,-10.09667 v 0 q 0,-6.80334 5.373335,-11.35334 5.373336,-4.59333 13.086673,-4.59333 6.240006,0 10.920006,3.12 4.68,3.12 7.75667,9.88 0,0 0,0 0,0 0,0 l -5.54667,2.21 q 0,0 0,0 0,0 0,0 -2.08,-4.89667 -5.2,-7.10667 -3.07667,-2.25333 -7.97334,-2.25333 -5.373335,0 -8.753337,2.94667 -3.336668,2.94666 -3.336668,6.89 v 0 q 0,3.46667 2.600001,6.11 2.600001,2.6 12.696672,6.11 10.010002,3.55334 13.650002,8.01667 3.64001,4.42001 3.64001,10.79001 v 0 q 0,7.67 -5.54667,12.30667 -5.50334,4.59334 -13.953343,4.59334 z" style="--delay:0.3s"/>' +
  '<path d="m 122.35119,363.35277 q 0,0 0,0 0,0 0,0 v -62.05336 q 0,0 0,0 0,0 0,0 h 6.06667 q 0,0 0,0 0,0 0,0 v 23.66001 0 q 2.16667,-3.38001 6.15333,-5.63334 4.03,-2.25333 8.71001,-2.25333 7.71333,0 11.96,4.85333 4.29,4.85334 4.29,12.52334 v 28.90335 q 0,0 0,0 0,0 0,0 h -6.15333 q 0,0 0,0 0,0 0,0 v -27.82002 q 0,-5.50333 -2.68667,-8.97 -2.68667,-3.51 -8.71,-3.51 -5.50334,0 -9.49001,3.94333 -3.98667,3.90001 -3.98667,10.18334 v 26.17335 q 0,0 0,0 0,0 0,0 z" style="--delay:0.5s"/>' +
  '<path d="m 171.8379,312.26274 q -1.86334,0 -3.20667,-1.34333 -1.34334,-1.34333 -1.34334,-3.29333 0,-1.86334 1.34334,-3.16334 1.34333,-1.34333 3.20667,-1.34333 1.95,0 3.29333,1.34333 1.34333,1.3 1.34333,3.16334 0,1.95 -1.34333,3.29333 -1.34333,1.34333 -3.29333,1.34333 z m -3.07667,51.09003 q 0,0 0,0 0,0 0,0 v -45.50002 q 0,0 0,0 0,0 0,0 h 6.15333 q 0,0 0,0 0,0 0,0 v 45.50003 q 0,0 0,0 0,0 0,0 z" style="--delay:0.7s"/>' +
  '<path d="m 189.69118,312.26274 q -1.86333,0 -3.20667,-1.34333 -1.34333,-1.34333 -1.34333,-3.29333 0,-1.86334 1.34333,-3.16334 1.34334,-1.34333 3.20667,-1.34333 1.95,0 3.29334,1.34333 1.34333,1.3 1.34333,3.16334 0,1.95 -1.34333,3.29333 -1.34334,1.34333 -3.29334,1.34333 z m -3.07667,51.09003 q 0,0 0,0 0,0 0,0 v -45.50002 q 0,0 0,0 0,0 0,0 h 6.15334 q 0,0 0,0 0,0 0,0 v 45.50002 q 0,0 0,0 0,0 0,0 z" style="--delay:0.9s"/>' +
  '<path d="m 202.30111,363.35277 v -45.50002 q 0,0 0,0 0,0 0,0 h 6.06667 q 0,0 0,0 0,0 0,0 v 7.71333 l -0.86667,-0.60666 h 0.86667 q 2.16667,-3.38001 6.15333,-5.63334 4.03001,-2.25333 8.71001,-2.25333 7.71333,0 11.96,4.85333 4.29,4.85334 4.29,12.52334 v 28.90335 q 0,0 0,0 0,0 0,0 h -6.15333 q 0,0 0,0 0,0 0,0 v -27.82002 q 0,-5.50333 -2.68667,-8.97 -2.68667,-3.51 -8.71,-3.51 -5.50334,0 -9.49001,3.94333 -3.98667,3.90001 -3.98667,10.18334 v 26.17335 q 0,0 0,0 0,0 0,0 h -6.15333 z" style="--delay:1.1s"/>' +
  '<path d="m 262.14449,358.02276 q 5.67667,0 9.92333,-3.98667 4.29001,-4.03 4.29001,-9.83667 v 0 q -2.16667,-1.47333 -5.59001,-2.51333 -3.38,-1.04 -7.06333,-1.04 -5.72,0 -8.88334,2.38333 -3.16333,2.34 -3.16333,6.50001 v 0 q 0,4.03 2.77333,6.28333 2.77334,2.21 7.71334,2.21 z m -0.30334,6.11001 q -7.19333,0 -11.91667,-3.94334 -4.68,-3.94333 -4.68,-10.4 v 0 q 0,-6.71667 4.98334,-10.66001 4.98333,-3.98667 13.17333,-3.98667 3.90001,0 7.06334,0.82334 3.20667,0.82333 5.89334,2.08 v -4.16 q 0,-5.11334 -3.20667,-8.06001 -3.20667,-2.94666 -8.79667,-2.94666 -3.9,0 -6.84667,1.60333 -2.94667,1.60333 -5.85,5.33 0,0 0,0 0,0 0,0 l -4.85334,-3.46667 q 0,0 0,0 0,0 0,0 3.51,-4.94 7.84334,-7.10667 4.33333,-2.16666 10.57334,-2.16666 7.49666,0 12.35,4.59333 4.89667,4.59334 4.89667,11.65667 v 30.03002 q 0,0 0,0 0,0 0,0 h -6.02334 q 0,0 0,0 0,0 0,0 v -9.18667 l 1.77667,1.64666 h -1.77667 q -2.16666,4.11667 -5.98,6.24 -3.81333,2.08001 -8.62334,2.08001 z" style="--delay:1.3s"/>' +
  '<path d="m 307.94791,363.35277 q 0,0 0,0 0,0 0,0 v -62.05336 q 0,0 0,0 0,0 0,0 h 7.75667 q 0,0 0,0 0,0 0,0 l 22.01334,52.43335 v 0 l 22.36001,-52.43335 q 0,0 0,0 0,0 0,0 h 7.75667 q 0,0 0,0 0,0 0,0 v 62.05336 q 0,0 0,0 0,0 0,0 h -6.32667 q 0,0 0,0 0,0 0,0 v -50.35336 -0.86667 0 l -21.32001,51.22003 q 0,0 0,0 0,0 0,0 h -5.07 q 0,0 0,0 0,0 0,0 l -20.84334,-50.52669 v 0 0.82333 49.70336 q 0,0 0,0 0,0 0,0 z" style="--delay:1.5s"/>' +
  '<path d="m 381.528,312.26274 q -1.86333,0 -3.20666,-1.34333 -1.34334,-1.34333 -1.34334,-3.29333 0,-1.86334 1.34334,-3.16334 1.34333,-1.34333 3.20666,-1.34333 1.95001,0 3.29334,1.34333 1.34333,1.3 1.34333,3.16334 0,1.95 -1.34333,3.29333 -1.34333,1.34333 -3.29334,1.34333 z m -3.07666,51.09003 q 0,0 0,0 0,0 0,0 v -45.50002 q 0,0 0,0 0,0 0,0 h 6.15333 q 0,0 0,0 0,0 0,0 v 45.50002 q 0,0 0,0 0,0 0,0 z" style="--delay:1.7s"/>' +
  '<path d="m 398.73127,379.81944 q 0,0 0,0 0,0 0,0 l 8.36334,-19.97668 0.34667,3.51001 -18.07001,-45.50002 q 0,0 0,0 0,0 0,0 h 6.54334 q 0,0 0,0 0,0 0,0 l 13.39,34.62334 0.39,1.21334 v 0 l 0.43334,-1.21334 13.91,-34.62334 q 0,0 0,0 0,0 0,0 h 6.41334 q 0,0 0,0 0,0 0,0 l -25.30668,61.96669 q 0,0 0,0 0,0 0,0 z" style="--delay:1.9s"/>' +
  '<path d="m 449.56128,364.13277 q -7.54001,0 -11.74334,-4.59334 -4.20334,-4.63667 -4.20334,-12.22 v -29.46668 q 0,0 0,0 0,0 0,0 h 6.15334 q 0,0 0,0 0,0 0,0 v 27.60334 q 0,6.19667 2.77333,9.49001 2.77334,3.25 8.32001,3.25 5.93667,0 9.57667,-4.07334 3.64,-4.07333 3.64,-10.53 v -25.74001 q 0,0 0,0 0,0 0,0 h 6.15334 q 0,0 0,0 0,0 0,0 v 45.50002 q 0,0 0,0 0,0 0,0 h -6.06667 q 0,0 0,0 0,0 0,0 v -10.09668 l 2.86,2.86001 h -2.86 q -2.16667,3.81333 -5.89334,5.93666 -3.68333,2.08001 -8.71,2.08001 z" style="--delay:2.1s"/>' +
  '</svg>';
const url = `url('data:image/svg+xml,${svg}')`;

function applyNameAnimation() {
    Object.assign(document.querySelector('header svg').style, {
        maskImage: url,
        WebkitMaskImage: url,
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
    });
}

if (!document.getElementById('boot-terminal')) applyNameAnimation();

document.querySelector('.arrow svg').addEventListener('click', () => {
    smoothScrollTo(innerWidth > 880 ? .25 * innerHeight + 30 : .25 * innerHeight + 380);
});

function smoothScrollTo(target) {
    const { documentElement } = document;
    const start = documentElement.scrollTop;
    const startTime = performance.now();

    requestAnimationFrame(scroll);

    function scroll() {
        const time = Math.min(1, (performance.now() - startTime) / 200);
        const timeFunction = time * (2 - time);
        documentElement.scrollTop = (timeFunction * (target - start)) + start;
        if (Math.abs(documentElement.scrollTop - target) > 1) requestAnimationFrame(scroll);
    };
}

document.querySelectorAll('.overflow').forEach(e => {
    e.addEventListener('mouseenter', () => {
        if (e.scrollWidth > e.clientWidth) e.title = e.textContent.trim();
    });
});

async function fetchJson(url, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } finally {
        clearTimeout(timer);
    }
}

!async function loadGithub() {
    try {
        const repos = await fetchJson('/fetchgithub', 8000);
        if (!Array.isArray(repos) || repos.length < 2) return;
        const stats = repos[repos.length - 1];
        const repoList = repos.slice(0, -1);
        if (!Array.isArray(stats)) return;

        document.querySelectorAll('.stat').forEach((stat, i) => {
            if (stats[i] !== undefined && stats[i] !== null) stat.textContent = stats[i];
        });
        document.querySelectorAll('.star').forEach((star, i) => {
            if (Array.isArray(repoList[i]) && repoList[i][0] !== undefined) star.textContent = repoList[i][0];
        });
        document.querySelectorAll('.fork').forEach((fork, i) => {
            if (Array.isArray(repoList[i]) && repoList[i][1] !== undefined) fork.textContent = repoList[i][1];
        });
    } catch (err) {
        console.warn('GitHub stats unavailable:', err);
    }
}();

let hasWsLanyardState = false;
let lanyardReconnectAttempt = 0;
let lanyardRenderToken = 0;
const rpcIconCache = new Map();

!async function loadInitialLanyard() {
    try {
        const data = await fetchJson('/fetchlanyard', 6000);
        if (hasWsLanyardState) return;
        if (data && typeof data === 'object' && data.discord_user) {
            updateLanyard(data);
        }
    } catch (err) {
        console.warn('Initial Lanyard fetch failed:', err);
    }
}();

!function lanyard() {
    const ws = new WebSocket('wss://api.lanyard.rest/socket');
    let heartbeatTimer = null;

    const clearHeartbeat = () => {
        if (heartbeatTimer !== null) {
            clearInterval(heartbeatTimer);
            heartbeatTimer = null;
        }
    };

    ws.addEventListener('open', () => {
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: '871407667501994015' } }));
    });

    ws.addEventListener('error', () => {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
            ws.close();
        }
    });

    ws.addEventListener('close', () => {
        clearHeartbeat();
        const backoff = Math.min(60000, 1000 * Math.pow(2, Math.min(lanyardReconnectAttempt, 6)));
        const jitter = Math.floor(Math.random() * 1000);
        lanyardReconnectAttempt += 1;
        setTimeout(lanyard, backoff + jitter);
    });

    ws.addEventListener('message', ({ data }) => {
        let msg;
        try {
            msg = JSON.parse(data);
        } catch {
            return;
        }
        if (!msg || typeof msg !== 'object') return;

        if (msg.op === 1 && typeof msg.d?.heartbeat_interval === 'number' && Number.isFinite(msg.d.heartbeat_interval) && msg.d.heartbeat_interval > 0) {
            clearHeartbeat();
            const intervalMs = Math.max(5000, Math.min(msg.d.heartbeat_interval, 120000));
            heartbeatTimer = setInterval(() => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ op: 3 }));
                }
            }, intervalMs);
            return;
        }

        const { t, d } = msg;
        if (t !== 'INIT_STATE' && t !== 'PRESENCE_UPDATE') return;
        if (!d || typeof d !== 'object' || !d.discord_user) return;

        hasWsLanyardState = true;
        lanyardReconnectAttempt = 0;
        updateLanyard(d);
    });
}();

const ACTIVITY_TYPE = ['Playing', 'Streaming to', 'Listening to', 'Watching', 'Custom status', 'Competing in'];
const STATUS_COLOR = { online: '#4b8', idle: '#fa1', dnd: '#f44', offline: '#778' };
const ALLOWED_IMAGE_HOSTS = new Set(['cdn.discordapp.com', 'media.discordapp.net', 'i.scdn.co']);
const DISCORD_SNOWFLAKE_RE = /^\d{17,20}$/;
const SAFE_ASSET_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const cache = new Map();

function isDiscordSnowflake(value) {
    return typeof value === 'string' && DISCORD_SNOWFLAKE_RE.test(value);
}

function isSafeAssetId(value) {
    return typeof value === 'string' && SAFE_ASSET_ID_RE.test(value);
}

function updateLanyard(payload) {
    if (!payload || typeof payload !== 'object' || !payload.discord_user) return;
    const { discord_user, discord_status, activities: rawActivities } = payload;
    const token = ++lanyardRenderToken;

    const avatarUrl = isDiscordSnowflake(discord_user.id) && isSafeAssetId(discord_user.avatar)
        ? `https://cdn.discordapp.com/avatars/${discord_user.id}/${discord_user.avatar}.webp?size=80`
        : 'https://cdn.discordapp.com/embed/avatars/0.png';
    update('.discord .avatar', 'style.backgroundImage', toBackgroundImage(avatarUrl));
    update('.discord .display-name', 'textContent', discord_user.display_name || discord_user.global_name || discord_user.username || '');
    const statusColor = typeof discord_status === 'string' && Object.hasOwn(STATUS_COLOR, discord_status)
        ? STATUS_COLOR[discord_status]
        : STATUS_COLOR.offline;
    update('.discord .color-dot', 'style.backgroundColor', statusColor);

    const activities = Array.isArray(rawActivities) ? rawActivities.filter(a => a && a.type !== 4) : [];
    if (!activities.length) {
        update('.discord .status', 'textContent', discord_status || 'offline');
        update('.discord .activity', 'textContent', '');
        update('.discord .details', 'textContent', '');
        update('.discord .state', 'textContent', '');
        update('.discord .large-image', 'style.backgroundImage', '');
        update('.discord .large-image', 'title', '');
        update('.discord .small-image', 'style.backgroundImage', '');
        update('.discord .small-image', 'title', '');
        update('.discord .image-container foreignObject', 'mask', '');
        setRpcTimestamp('undefined undefined');
        return;
    }

    const a = activities[0];

    ['large', 'small'].forEach(async s => {
        const size = s === 'large' ? 160 : 60;
        const rawImage = a.assets?.[`${s}_image`];
        if (!rawImage) {
            if (s === 'large' && isDiscordSnowflake(a.application_id)) {
                const icon = await getApplicationRpcIcon(a.application_id);
                if (token !== lanyardRenderToken) return;
                if (isSafeAssetId(icon)) {
                    const iconUrl = `https://cdn.discordapp.com/app-icons/${a.application_id}/${icon}.png?size=${size}`;
                    const iconBg = toBackgroundImage(iconUrl);
                    if (iconBg) {
                        update('.discord .large-image', 'style.backgroundImage', iconBg);
                        update('.discord .large-image', 'title', a.assets?.large_text || '');
                        return;
                    }
                }
            }
            if (token !== lanyardRenderToken) return;
            update(`.discord .${s}-image`, 'style.backgroundImage', '');
            update(`.discord .${s}-image`, 'title', '');
            if (s === 'small') update('.discord .image-container foreignObject', 'mask', '');
            return;
        }

        const resolvedUrl = resolveActivityImageUrl(rawImage, a.application_id, size);
        const bgImage = toBackgroundImage(resolvedUrl);
        if (!bgImage) {
            update(`.discord .${s}-image`, 'style.backgroundImage', '');
            update(`.discord .${s}-image`, 'title', '');
            if (s === 'small') update('.discord .image-container foreignObject', 'mask', '');
            return;
        }

        update(`.discord .${s}-image`, 'style.backgroundImage', bgImage);
        update(`.discord .${s}-image`, 'title', a.assets?.[`${s}_text`] || '');
        if (s === 'small') update('.discord .image-container foreignObject', 'mask', 'url(#mask-large-image)');
    });

    const activityType = Number.isInteger(a.type) && a.type >= 0 && a.type < ACTIVITY_TYPE.length
        ? ACTIVITY_TYPE[a.type]
        : '';
    update('.discord .status', 'textContent', activityType);
    update('.discord .activity', 'textContent', a.name || '');
    update('.discord .details', 'textContent', a.details || '');
    update('.discord .state', 'textContent', a.state || '');

    const timestamp = `${a.timestamps?.start} ${a.timestamps?.end}`;
    if (cache.get('timestamp') !== timestamp) setRpcTimestamp(timestamp);
}

async function getApplicationRpcIcon(applicationId) {
    if (!isDiscordSnowflake(applicationId)) return '';
    if (rpcIconCache.has(applicationId)) return rpcIconCache.get(applicationId);
    try {
        const rpc = await fetchJson(`https://discord.com/api/v10/applications/${applicationId}/rpc`, 5000);
        const icon = isSafeAssetId(rpc?.icon) ? rpc.icon : '';
        rpcIconCache.set(applicationId, icon);
        return icon;
    } catch {
        return '';
    }
}

function resolveActivityImageUrl(imageUrl, applicationId, size) {
    if (typeof imageUrl !== 'string' || !imageUrl) return '';
    if (imageUrl.startsWith('mp:')) {
        try {
            const mediaUrl = new URL(`https://media.discordapp.net/${imageUrl.slice(3).replace(/^\/+/, '')}`);
            if (!mediaUrl.searchParams.has('width')) mediaUrl.searchParams.set('width', String(size));
            if (!mediaUrl.searchParams.has('height')) mediaUrl.searchParams.set('height', String(size));
            return mediaUrl.href;
        } catch {
            return '';
        }
    }
    if (imageUrl.startsWith('spotify:')) {
        const id = imageUrl.slice(8);
        return isSafeAssetId(id) ? `https://i.scdn.co/image/${id}` : '';
    }
    if (imageUrl.startsWith('https://')) {
        return imageUrl;
    }
    if (imageUrl.includes('://') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(imageUrl)) {
        return '';
    }
    if (!isDiscordSnowflake(applicationId) || !isSafeAssetId(imageUrl)) return '';
    return `https://cdn.discordapp.com/app-assets/${applicationId}/${imageUrl}.png?size=${size}`;
}

function imageProxy(url) {
    if (typeof url !== 'string') return '';
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:') return '';
        if (!ALLOWED_IMAGE_HOSTS.has(parsed.hostname)) return '';
        if (parsed.username || parsed.password || parsed.port) return '';
        return parsed.href.replace(/["'\\()]/g, ch => `%${ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`);
    } catch {
        return '';
    }
}

function toBackgroundImage(url) {
    const safeUrl = imageProxy(url);
    return safeUrl ? `url("${safeUrl}")` : '';
}

function update(selector, property, value) {
    const key = `${selector} ${property}`;
    if (cache.get(key) === value) return;

    let e = cache.get(selector);
    if (!e) {
        e = document.querySelector(selector);
        if (!e) return;
        cache.set(selector, e);
    }
    if (property === 'mask' && !value) e.removeAttribute('mask');
    else if (['mask', 'datetime'].includes(property)) e.setAttribute(property, value);
    else if (property.startsWith('style.')) e.style[property.slice(6)] = value;
    else e[property] = value;
    cache.set(key, value);
}

function setRpcTimestamp(timestamp = 'undefined undefined') {
    cache.set('timestamp', timestamp);

    if (timestamp === 'undefined undefined') {
        update('.discord .timestamp', 'textContent', '');
        update('.discord .timebar-container', 'style', 'display: none');
        return;
    }

    if (timestamp.includes('undefined')) {
        timestamp = Number(timestamp.split(' ')[0] === 'undefined' ? timestamp.split(' ')[1] : timestamp.split(' ')[0]);
        const diff = Math.abs(timestamp - Date.now());
        const hour = Math.floor(diff / 1000 / 60 / 60);
        const minute = Math.floor(diff / 1000 / 60) % 60;
        const second = Math.floor(diff / 1000) % 60;
        update('.discord .timestamp', 'textContent', `${hour ? `${padZero(hour)}:` : ''}${padZero(minute)}:${padZero(second)} ${timestamp > Date.now() ? 'left' : 'elapsed'}`);
        update('.discord .timebar-container', 'style', 'display: none');
        return;
    }

    const [start, end] = timestamp.split(' ').map(t => Number(t));
    const now = Date.now();
    const total = end - start;
    const current = now < end ? now - start : total;
    const progress = current / total * 100;
    const currentHour = Math.floor(current / 1000 / 60 / 60);
    const currentMinute = Math.floor(current / 1000 / 60) % 60;
    const currentSecond = Math.floor(current / 1000) % 60;
    const totalHour = Math.floor(total / 1000 / 60 / 60);
    const totalMinute = Math.floor(total / 1000 / 60) % 60;
    const totalSecond = Math.floor(total / 1000) % 60;
    update('.discord .current-time', 'textContent', `${currentHour ? `${padZero(currentHour)}:` : ''}${padZero(currentMinute)}:${padZero(currentSecond)}`);
    update('.discord .total-time', 'textContent', `${totalHour ? `${padZero(totalHour)}:` : ''}${padZero(totalMinute)}:${padZero(totalSecond)}`);
    update('.discord .timebar-progress', 'style', `width: ${Math.max(0, Math.min(100, progress))}%`);
    update('.discord .timebar-container', 'style', 'display: flex');
}

function padZero(n) {
    return n.toString().padStart(2, '0');
}

const visitTime = new Date().setSeconds(0, 0);

!function setClock() {
    const now = Date.now();
    const [month, day, year, hour, minute, second] = new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false }).match(/\d+/g).map(Number);
    const hourOffset = -new Date().getTimezoneOffset() / 60;
    const utcTime = new Date(now - now % 1000 - hourOffset * 60 * 60 * 1000);
    const timezoneOffset = (new Date(year, month - 1, day, hour, minute, second) - utcTime) / 1000 / 60 / 60;
    const timezoneDiff = timezoneOffset - hourOffset;
    const myTime = new Date(now + timezoneDiff * 60 * 60 * 1000);
    const utcOffset = `${(timezoneOffset >= 0 ? '+' : '')}${Math.floor(timezoneOffset)}:${(timezoneOffset % 1 * 60).toString().padStart(2, '0')}`;

    update('.clock .hour-hand', 'style', `transform: rotate(${hour % 12 / 12 * 360 + minute / 60 * 30 + second / 60 / 60 * 30}deg)`);
    update('.clock .minute-hand', 'style', `transform: rotate(${minute / 60 * 360 + second / 60 * 6}deg)`);
    update('.clock .second-hand', 'style', `transform: rotate(${360 * Math.floor((now - visitTime) / 60 / 1000) + second / 60 * 360}deg)`);
    update('.clock .date', 'textContent', myTime.toLocaleDateString());
    update('.clock .date-container', 'datetime', myTime.toISOString().split('T')[0]);
    update('.clock .hour', 'textContent', padZero(hour));
    update('.clock .minute', 'textContent', padZero(minute));
    update('.clock .second', 'textContent', padZero(second));
    update('.clock .time-container', 'datetime', myTime.toISOString().split('T')[1].split('.')[0]);
    update('.clock .timezone-diff', 'textContent', timezoneDiff === 0 ? 'same time' : (timezoneDiff > 0 ? `${formatTimezone(timezoneDiff)} ahead` : `${formatTimezone(-timezoneDiff)} behind`));
    update('.clock .utc-offset', 'textContent', ` / UTC ${utcOffset}`);
    update('.clock .utc-offset', 'datetime', utcOffset);

    setRpcTimestamp(cache.get('timestamp'));

    setTimeout(setClock, 1000 - now % 1000);
}();

function formatTimezone(timezoneDiff) {
    const hour = Math.floor(Math.abs(timezoneDiff));
    const minute = Math.abs(timezoneDiff % 1 * 60);
    return `${timezoneDiff < 0 ? '-' : ''}${hour}h${minute ? ` ${minute}m` : ''}`;
}


document.querySelectorAll('a[data-random-routes]').forEach(link => {
    const routes = link.dataset.randomRoutes
        .split(',')
        .map(r => r.trim())
        .filter(r => r.startsWith('/') && !r.startsWith('//'));
    if (!routes.length) return;
    link.addEventListener('click', () => {
        link.href = routes[Math.floor(Math.random() * routes.length)];
    });
});

function tryAutoPlayAudio() {
    if (document.documentElement.dataset.audioStarted === '1') {
        document.removeEventListener('click', tryAutoPlayAudio);
        return;
    }
    const myAudio = document.querySelector('audio');
    if (!myAudio) return;
    document.documentElement.dataset.audioStarted = '1';
    document.removeEventListener('click', tryAutoPlayAudio);
    myAudio.volume = 0.25;
    if (myAudio.paused) {
        myAudio.play().catch(() => {
            delete document.documentElement.dataset.audioStarted;
        });
    }
}

if (document.documentElement.dataset.audioStarted !== '1') {
    document.addEventListener('click', tryAutoPlayAudio);
}

(() => {
    const trigger = document.querySelector('.recorder');
    const modal = document.getElementById('secret-modal');
    const card = modal?.querySelector('.secret-modal-card');
    const form = document.getElementById('secret-form');
    const passwordInput = document.getElementById('secret-password');
    const errorEl = document.getElementById('secret-error');
    const cancelBtn = document.getElementById('secret-cancel');
    const submitBtn = document.getElementById('secret-submit');

    if (!trigger || !modal || !form || !passwordInput || !errorEl || !cancelBtn || !submitBtn) {
        return;
    }

    let isSubmitting = false;

    function openModal() {
        modal.hidden = false;
        document.documentElement.classList.add('modal-open');
        errorEl.textContent = '';
        passwordInput.value = '';
        card?.classList.remove('is-shaking');
        submitBtn.disabled = false;
        cancelBtn.disabled = false;
        passwordInput.focus();
    }

    function closeModal() {
        if (isSubmitting) return;
        modal.hidden = true;
        document.documentElement.classList.remove('modal-open');
        errorEl.textContent = '';
        passwordInput.value = '';
        card?.classList.remove('is-shaking');
        trigger.focus();
    }

    function triggerShake() {
        if (!card) return;
        card.classList.remove('is-shaking');
        void card.offsetWidth;
        card.classList.add('is-shaking');
    }

    trigger.addEventListener('click', openModal);
    cancelBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', ev => {
        if (ev.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', ev => {
        if (ev.key === 'Escape' && !modal.hidden) {
            closeModal();
        }
    });

    form.addEventListener('submit', async ev => {
        ev.preventDefault();
        if (isSubmitting) return;

        const password = passwordInput.value;
        if (!password) {
            errorEl.textContent = 'Please enter a password.';
            triggerShake();
            passwordInput.focus();
            return;
        }

        isSubmitting = true;
        submitBtn.disabled = true;
        cancelBtn.disabled = true;
        errorEl.textContent = '';

        try {
            const res = await fetch('/read', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'content-type': 'application/json'
                },
                body: JSON.stringify({ password })
            });

            let data = null;
            try {
                data = await res.json();
            } catch {
                data = null;
            }

            if (res.ok && data?.ok) {
                const target = typeof data.redirectTo === 'string' && data.redirectTo.startsWith('/') && !data.redirectTo.startsWith('//')
                    ? data.redirectTo
                    : '/read';
                location.assign(target);
                return;
            }

            errorEl.textContent = data?.error || 'Incorrect password.';
            triggerShake();
            passwordInput.select();
        } catch {
            errorEl.textContent = 'Unable to verify password. Please try again.';
            triggerShake();
        } finally {
            isSubmitting = false;
            submitBtn.disabled = false;
            cancelBtn.disabled = false;
        }
    });
})();

