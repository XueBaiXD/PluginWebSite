'use strict';

const grid = byId('pluginGrid');
const search = byId('search');
const sort = byId('sort');
const platform = byId('platform');
const view = byId('view');
const tags = { 全部: 'grid', ...categories };
let active = Object.hasOwn(categories, query.get('tag')) ? query.get('tag') : '全部';
let plugins = [];
const onlyStars = query.get('stars') === '1';
let listView = false;
try { listView = localStorage.getItem('cabin-layout') === 'list'; } catch { /* 使用网格 */ }

// 每个插件只创建一次卡片。统计到达后保留原有链接节点、焦点和滚动位置。
const cards = new Map();
function card(p) {
    const names = platforms(p);
    const label = names.length ? names.join(' / ') : p.platform;
    const node = document.createElement('article');
    node.className = 'plugin-card';
    node.innerHTML = `
        <div class="card-head">
            ${art(p)}
            <div class="card-title">
                <h2><a>${pluginName(p)}</a>${p.source && p.license ? `<a class="license-mark" title="查看 ${escapeHtml(p.id)} 的开源协议">${escapeHtml(p.license.name)}</a>` : ''}</h2>
                <div class="meta" title="${escapeHtml(p.platform)}">v${escapeHtml(p.version)}<span>·</span>${escapeHtml(label)}</div>
            </div>
            ${starButton(p)}
        </div>
        <p class="description">${escapeHtml(p.description)}</p>
        <div class="card-foot">
            <span class="category" data-type="${escapeHtml(p.tags[0])}">${escapeHtml(p.tags[0])}</span>
            ${downloadCount(p)}
            ${downloadLink(p)}
        </div>`;
    return node;
}

function show(animate = false) {
    const q = search.value.trim();
    const words = q.toLowerCase().split(/\s+/);
    const params = new URLSearchParams();
    if (onlyStars) params.set('stars', '1');
    if (q) params.set('q', q);
    if (active !== '全部') params.set('tag', active);
    if (platform.value) params.set('platform', platform.value);
    if (sort.value !== 'recent') params.set('sort', sort.value);
    const suffix = params.size ? '?' + params : '';
    if (suffix !== location.search) history.replaceState(null, '', location.pathname + suffix);

    const list = plugins.filter(p => {
        if (onlyStars && !saved.has(p.id)) return false;
        if (active !== '全部' && !p.tags.includes(active)) return false;
        if (platform.value && !platforms(p).includes(platform.value)) return false;
        const text = [p.name, p.id, p.author, p.version, p.tags, p.platform, p.description, p.license?.name].join(' ').toLowerCase();
        return words.every(word => text.includes(word));
    });
    if (sort.value === 'name') list.sort((a, b) => a.id.localeCompare(b.id, 'en'));
    if (sort.value === 'downloads') list.sort((a, b) => (mirror(b)?.count ?? -1) - (mirror(a)?.count ?? -1));
    if (sort.value === 'recent') list.sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));

    const filtered = Boolean(q || platform.value || active !== '全部');
    byId('tagFilter').querySelectorAll('button').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.tag === active));
    const results = byId('results');
    results.hidden = !filtered && !onlyStars && sort.value !== 'downloads';
    results.innerHTML = `${onlyStars ? '我的收藏 · ' : ''}共 ${list.length} 款插件${filtered ? '<button class="text-btn" id="clear">清空筛选</button>' : ''}`;
    if (sort.value === 'downloads') {
        results.append(list.some(mirror) ? ' · 仅统计当前版本 GitHub 下载' : ' · 暂无下载统计，已提供站内下载');
    }
    if (filtered) byId('clear').onclick = () => {
        active = '全部';
        search.value = platform.value = '';
        show();
        search.focus();
    };
    if (!list.length) {
        grid.innerHTML = `<div class="empty">${onlyStars && !filtered ?
            '还没有收藏插件，点卡片上的星标就能把它留在这台设备上。<p><a href="/">浏览全部插件</a></p>' :
            '没有找到匹配的插件，试试其他关键词或清空筛选。'}</div>`;
        return;
    }
    const nodes = list.map(p => {
        if (!cards.has(p.id)) cards.set(p.id, card(p));
        const node = cards.get(p.id);
        const link = node.querySelector('h2 a');
        const href = 'plugin.html?id=' + encodeURIComponent(p.id) + (suffix ? '&' + params : '');
        if (link.getAttribute('href') !== href) {
            link.setAttribute('href', href);
            node.querySelector('.license-mark')?.setAttribute('href', href + '&tab=license');
        }
        const star = node.querySelector('.star');
        star.setAttribute('aria-pressed', saved.has(p.id));
        star.title = (saved.has(p.id) ? '取消收藏 ' : '收藏 ') + p.id;
        return node;
    });
    if (grid.childElementCount !== nodes.length || nodes.some((n,i) => grid.children[i] !== n)) {
        grid.replaceChildren(...nodes);
        if (animate) reveal(grid);
    }
}

function layout() {
    grid.classList.toggle('list-view', listView);
    view.title = listView ? '切换为网格' : '切换为列表';
    view.setAttribute('aria-label', view.title);
    view.innerHTML = icon(listView ? 'grid' : 'list');
}

async function initCatalog() {
    const loadingStats = loadStats();
    search.value = query.get('q') || '';
    try {
        plugins = await getData('/data/plugins.json');
    } catch {
        retry(grid, '插件目录加载失败，请稍后重试。');
        return;
    }
    byId('tagFilter').innerHTML = Object.entries(tags).map(([name, glyph]) =>
        `<button data-tag="${name}">${icon(glyph)}${name}</button>`).join('');
    for (const name of platformNames) {
        if (plugins.some(p => platforms(p).includes(name))) platform.add(new Option(name, name));
    }
    platform.value = query.get('platform') || '';
    if (!platform.value) platform.selectedIndex = 0;
    sort.value = query.get('sort') || 'recent';
    if (!sort.value) sort.selectedIndex = 0;
    byId('tagFilter').onclick = e => {
        const button = e.target.closest('button');
        if (button) { active = button.dataset.tag; show(true); }
    };
    platform.onchange = sort.onchange = () => show(true);
    search.oninput = () => show();
    view.onclick = () => {
        listView = !listView;
        layout();
        reveal(grid);
        try { localStorage.setItem('cabin-layout', listView ? 'list' : 'grid'); } catch { /* 保留当前布局 */ }
    };
    document.addEventListener('keydown', e => {
        if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && e.target !== search) {
            e.preventDefault();
            search.focus();
        }
    });
    document.addEventListener('favoriteschange', () => {
        if (onlyStars || document.activeElement === document.body) show();
    });
    layout();
    show();
    await loadingStats;
    for (const p of plugins) {
        const node = cards.get(p.id);
        if (!node || !mirror(p)) continue;
        const link = node.querySelector('.card-foot a');
        link.href = downloadUrl(p);
        if (!node.querySelector('.count')) link.insertAdjacentHTML('beforebegin', downloadCount(p));
    }
    if (sort.value === 'downloads') show();
}
initCatalog();
