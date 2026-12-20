'use strict';

const paths = {
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    list: 'M4 5h.1M4 12h.1M4 19h.1M9 5h12M9 12h12M9 19h12',
    game: 'M8 6h8q4 0 5 8l1 4q-1 4-6-1H8q-5 5-6 1l1-4Q4 6 8 6zM6 11h4m-2-2v4m7-1h.2m2-2h.2',
    shield: 'M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3zM8 12l3 3 5-6',
    speed: 'M2 17a10 10 0 1 1 20 0L20 19H4z M12 14l5-6M6 13h.1M9 8h.1M13 7h.1',
    tools: 'M21 6a6 6 0 0 1-8 8l-7 7a2.8 2.8 0 0 1-4-4l8-7a6 6 0 0 1 8-8l-4 4 4 4z',
    brush: 'M9 13 19 3q3-2 2 2l-9 11M2 21c4-2 0-7 6-7 7 0 4 9-6 7z',
    star: 'm12 2 3 6.3 7 1-5 4.9 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-4.9 7-1z',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5.5 5.5',
    layers: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
    sort: 'M6 3v18m-4-4 4 4 4-4M11 5h11M11 10h8M11 15h5',
    down: 'm6 9 6 6 6-6',
    back: 'M21 12H3m7-7-7 7 7 7',
    close: 'M5 5l14 14M19 5 5 19',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    box: 'm3 7 9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
    menu: 'M3 6h18M3 12h18M3 18h18',
    history: 'M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v6l3 2',
    megaphone: 'M3 9h6l11-5v16L9 15H3zM6 15l1 5h3l-1-5M9 9v6',
    people: 'M15 21v-2q0-4-6-4t-7 4v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 3q6 4 0 8m1 4q5 0 5 6',
    palette: 'M12 2a10 10 0 1 0 0 20c4 0-2-6 4-6 10 0 7-14-4-14z M7 12h.3M10 7h.3m4 0h.3m3 4h.3',
    copy: 'M9 9h12v12H9zM15 5V3H3v12h2',
    code: 'm7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
    link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
    check: 'm4 12 5 5L20 6',
};

const byId = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const categories = { 玩法: 'game', 管理: 'shield', 优化: 'speed', 辅助: 'tools', 美化: 'brush' };
const platformNames = ['Paper', 'Spigot', 'Bukkit', 'Velocity', 'Purpur', 'Folia', 'BungeeCord', 'Waterfall'];
const platforms = plugin => platformNames.filter(name => plugin.platform.toLowerCase().includes(name.toLowerCase()));
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);

function icon(name) {
    return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}

async function getData(path, type = 'json', timeout = 12000) {
    const response = await fetch(path, { signal: AbortSignal.timeout(timeout) });
    if (!response.ok) throw new Error(`${path} (${response.status})`);
    return response[type]();
}

function retry(container, message = '加载失败，请检查网络连接。') {
    container.innerHTML = `<div class="empty">${escapeHtml(message)}<p><button class="btn">重新加载</button></p></div>`;
    container.querySelector('button').onclick = () => location.reload();
}

function notify(message) {
    byId('notice').textContent = message;
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => { byId('notice').textContent = ''; }, 2600);
}

async function copyText(value) {
    try {
        await navigator.clipboard.writeText(value);
        notify('已复制到剪贴板');
    } catch {
        window.prompt('请手动复制', value);
    }
}

const favoriteKey = 'snow-cabin-stars';
function favorites() {
    try {
        const ids = JSON.parse(localStorage.getItem(favoriteKey));
        return new Set(Array.isArray(ids) ? ids : []);
    } catch { return new Set(); }
}
let saved = favorites();

function starButton(p) {
    const active = saved.has(p.id);
    return `<button class="icon-btn star" aria-pressed="${active}" data-star="${escapeHtml(p.id)}" title="${active ? '取消收藏' : '收藏'} ${escapeHtml(p.id)}">${icon('star')}</button>`;
}

function art(p) {
    return `<img class="plugin-icon" data-art="${escapeHtml(p.id)}" src="/${escapeHtml(p.icon || 'images/plugin-icon-normal.png')}" alt="">`;
}

function pluginName(p) {
    return escapeHtml(p.name).replace(/^\[开源\]/, '<span class="open">[开源]</span>');
}

// 只接受当前文件的镜像信息。网络失败或镜像待同步时仍提供站内下载。
let stats = {};
async function loadStats() {
    try {
        stats = await getData('/api/downloads', 'json', 5500);
    } catch {
        stats = {};
    }
}
function mirror(p) {
    const asset = stats[p.id];
    return asset?.file === p.download.split('/').pop() ? asset : null;
}
function downloadUrl(p, backup = false) {
    const asset = !backup && mirror(p);
    return asset ? `https://github.com/XueBaiXD/PluginWebSite/releases/download/plugin-files/${encodeURIComponent(asset.file)}` : `/${p.download}`;
}
function downloadLink(p, label = '下载', backup = false) {
    const url = downloadUrl(p, backup);
    return `<a class="btn ${backup ? '' : 'primary'}" href="${escapeHtml(url)}" download aria-label="${label} ${escapeHtml(p.id)}">${icon('download')}${label}</a>`;
}

function downloadCount(p) {
    const asset = mirror(p);
    return asset ? `<span class="count" title="当前版本在 GitHub Release 的下载次数，不含站内下载">${icon('download')}${asset.count.toLocaleString('zh-CN')} 次</span>` : '';
}

function initShell() {
    const links = [
        ['index', '插件库', 'grid'], ['announcements', '公告', 'megaphone'],
        ['site-changelog', '更新记录', 'history'], ['team', '运营团队', 'people']
    ];
    let page = location.pathname.split('/').pop().replace('.html', '') || 'index';
    if (page === 'plugin') page = 'index';
    if (page === 'post') page = query.get('type') === 'announcements' ? 'announcements' : 'site-changelog';
    const stars = query.get('stars') === '1';
    byId('header').innerHTML = `
        <a class="skip" href="#main">跳至主要内容</a>
        <div class="container nav-bar">
            <a class="brand" href="/"><img src="/images/plugins/lodge.png" alt="" width="38" height="38">雪白的插件小屋</a>
            <nav id="navigation" aria-label="网站导航">${links.map(([id, text, glyph]) =>
                `<a href="/${id}.html" ${id === page && !stars ? 'aria-current="page"' : ''}>${icon(glyph)}${text}</a>`).join('')}</nav>
            <div class="actions">
                <a id="stars" class="favorites" title="我的收藏" href="/index.html?stars=1" ${stars ? 'aria-current="page"' : ''}>${icon('star')}<span>我的收藏</span></a>
                <button class="icon-btn" title="配色与鼠标拖尾" aria-expanded="false" aria-controls="themes">${icon('palette')}</button>
                <div id="themes" class="popup" hidden>${Object.entries(themes).map(([key, label]) =>
                    `<button data-theme="${key}" aria-pressed="${document.documentElement.dataset.theme === key}">${label}${icon('check')}</button>`).join('')}
                    <button id="trailToggle">鼠标拖尾${icon('check')}</button>
                </div>
                <button class="icon-btn" id="hamburger" title="导航菜单" aria-expanded="false" aria-controls="navigation">${icon('menu')}</button>
            </div>
        </div>`;
    byId('footer').innerHTML = `<div class="container footer-bar"><span>© 2026 XueBaiXD · 用爱发电</span>
        <a href="/post.html?type=announcements&amp;file=0001-20261220-rules.md">网站规定</a>
        <a href="https://github.com/XueBaiXD" target="_blank" rel="noopener">GitHub</a>
        </div><div role="status" id="notice"></div>`;
    document.querySelectorAll('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });
    document.querySelectorAll('#header [aria-controls]').forEach(toggle => {
        const target = byId(toggle.getAttribute('aria-controls'));
        const change = open => {
            toggle.setAttribute('aria-expanded', open);
            target.classList.toggle('expanded', open);
            if (target.id === 'themes') target.hidden = !open;
        };
        toggle.onclick = () => change(!target.classList.contains('expanded'));
        document.addEventListener('click', e => { if (!toggle.contains(e.target)) change(false); });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && target.classList.contains('expanded')) {
                change(false);
                toggle.focus();
            }
        });
    });
    byId('themes').onclick = event => {
        const button = event.target.closest('button[data-theme]');
        if (!button) return;
        const key = button.dataset.theme;
        document.documentElement.dataset.theme = key;
        byId('themes').querySelectorAll('[data-theme]').forEach(b => b.setAttribute('aria-pressed', b === button));
        try { localStorage.setItem('cabin-theme', key); } catch { notify('本次配色仅在当前页面生效'); }
    };
    document.addEventListener('click', event => {
        const button = event.target.closest('[data-star]');
        if (!button) return;
        const id = button.dataset.star;
        saved.has(id) ? saved.delete(id) : saved.add(id);
        try { localStorage.setItem(favoriteKey, JSON.stringify([...saved])); } catch { notify('浏览器未允许保存，收藏仅在当前页面生效'); }
        button.setAttribute('aria-pressed', saved.has(id));
        button.title = `${saved.has(id) ? '取消收藏' : '收藏'} ${id}`;
        document.dispatchEvent(new Event('favoriteschange'));
    });
    window.addEventListener('pageshow', e => {
        if (e.persisted) {
            saved = favorites();
            document.dispatchEvent(new Event('favoriteschange'));
        }
    });
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reveals = new WeakMap();

// 仅对主动切换的区域做短过渡，快速切换时取消上一段动画。
function reveal(element) {
    if (reducedMotion.matches || !element.animate) return;
    reveals.get(element)?.cancel();
    reveals.set(element, element.animate([
        { opacity: 0.55, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 155, easing: 'ease-out' }));
}

function initTrail() {
    const toggle = byId('trailToggle');
    const key = 'cabin-trail';
    const lifetime = 1050;
    const dots = [];
    let preference;
    try { preference = localStorage.getItem(key); } catch { /* 默认跟随系统 */ }
    let enabled, layer, ctx, accent, center, pending, last, bounds;
    let frame = 0, sequence = 0;

    function clear() {
        if (bounds) {
            ctx.clearRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
            bounds = null;
        }
    }
    function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
        pending = last = null;
        dots.length = 0;
        clear();
    }
    function apply() {
        enabled = preference === 'on' || (!reducedMotion.matches && preference !== 'off');
        toggle.setAttribute('aria-pressed', enabled);
        if (!enabled) stop();
    }
    toggle.onclick = () => {
        preference = enabled ? 'off' : 'on';
        apply();
        try { localStorage.setItem(key, preference); } catch { /* 只在当前页面生效 */ }
        notify(enabled ? '已开启鼠标拖尾' : '已关闭鼠标拖尾');
    };
    reducedMotion.addEventListener?.('change', apply);
    apply();

    function resize() {
        if (!layer) return;
        stop();
        // 一个画布像素对应两个 CSS 像素，高分屏也保留清晰的方块轮廓。
        layer.width = Math.ceil(innerWidth / 2);
        layer.height = Math.ceil(innerHeight / 2);
    }
    function colors() {
        const style = getComputedStyle(document.documentElement);
        accent = style.getPropertyValue('--accent').trim();
        center = style.getPropertyValue('--ink').trim();
    }

    // 沿真实路径按距离取样。鼠标停顿、离开窗口后从新位置起笔。
    function sample(point, now) {
        const dx = point.x - (last?.x ?? point.x);
        const dy = point.y - (last?.y ?? point.y);
        const distance = Math.hypot(dx, dy);
        if (!last || now - last.time > 110 || distance > 180) {
            last = { ...point, time: now };
            dots.push({ ...last, start: true, star: false });
            sequence = 0;
            return;
        }
        const steps = Math.floor(distance / 5);
        if (!steps) return;
        const start = last;
        for (let i = 1; i <= steps; i++) {
            const t = (5 * i) / distance;
            last = { x: start.x + dx * t, y: start.y + dy * t,
                time: start.time + (now - start.time) * t, star: ++sequence % 5 === 0 };
            dots.push(last);
        }
        if (dots.length > 256) dots.splice(0, dots.length - 256);
    }

    function draw(now) {
        frame = 0;
        if (pending) {
            sample(pending, now);
            pending = null;
        }
        clear();
        while (dots.length && now - dots[0].time >= lifetime) dots.shift();
        if (!dots.length) return;
        let left = layer.width, top = layer.height, right = 0, bottom = 0;
        let px, py;
        for (const dot of dots) {
            const age = (now - dot.time) / lifetime;
            const x = Math.round(dot.x), y = Math.round(dot.y);
            left = Math.min(left, x - 4);
            top = Math.min(top, y - 4);
            right = Math.max(right, x + 5);
            bottom = Math.max(bottom, y + 5);
            ctx.fillStyle = accent;
            // 前端是连续的像素线，后端逐渐露出定距的四角星。
            if (age < 0.26 && !dot.start && px !== undefined) {
                const length = Math.max(Math.abs(x - px), Math.abs(y - py));
                ctx.globalAlpha = 0.78 * (1 - age / 0.26);
                for (let j = 0; j < length; j++) {
                    ctx.fillRect(Math.round(px + (x - px) * j / length), Math.round(py + (y - py) * j / length), 1, 1);
                }
            }
            ctx.globalAlpha = (1 - age) * (dot.star ? 1 : 0.72);
            if (dot.star && age < 0.82) {
                const r = age < 0.48 ? 2 : 1;
                ctx.fillRect(x - r, y, 2 * r + 1, 1);
                ctx.fillRect(x, y - r, 1, 2 * r + 1);
                ctx.fillStyle = center;
            }
            const size = !dot.star && age < 0.32 ? 2 : 1;
            ctx.fillRect(x, y, size, size);
            px = x;
            py = y;
        }
        bounds = { left, top, right, bottom };
        frame = requestAnimationFrame(draw);
    }

    document.addEventListener('pointermove', event => {
        if (!enabled || event.pointerType !== 'mouse' || document.hidden) return;
        if (!layer) {
            layer = document.createElement('canvas');
            layer.id = 'cursorTrail';
            layer.setAttribute('aria-hidden', 'true');
            ctx = layer.getContext('2d');
            if (!ctx) { layer = null; enabled = false; toggle.hidden = true; return; }
            resize();
            colors();
            document.body.append(layer);
        }
        pending = { x: event.clientX / 2, y: event.clientY / 2 };
        if (!frame) frame = requestAnimationFrame(draw);
    }, { passive: true });
    byId('themes').addEventListener('click', colors);
    document.addEventListener('pointerleave', () => { pending = last = null; });
    document.addEventListener('visibilitychange', stop);
    window.addEventListener('resize', resize);
    window.addEventListener('pagehide', stop);
    window.addEventListener('blur', stop);
}

initShell();
initTrail();
