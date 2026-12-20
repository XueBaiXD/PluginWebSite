'use strict';

const container = byId('pluginDetail');
const returnParams = new URLSearchParams();
for (const key of ['q', 'tag', 'platform', 'stars', 'sort']) {
    if (query.has(key)) returnParams.set(key, query.get(key));
}
if (returnParams.size) byId('back').href = 'index.html?' + returnParams;

async function showLicense(p) {
    const panel = byId('license');
    const { name, file, notices = [] } = p.license;
    const origin = `https://github.com/XueBaiXD/${encodeURIComponent(p.id)}/blob/v${encodeURIComponent(p.version)}/LICENSE`;
    panel.innerHTML = `
        <h2>${escapeHtml(p.id)} v${escapeHtml(p.version)} · ${escapeHtml(name)} 许可证</h2>
        <div class="row">
            <a class="btn" download="${escapeHtml(p.id)}-${escapeHtml(p.version)}-LICENSE.txt" href="/${escapeHtml(file)}">${icon('download')}下载协议原文</a>
            <a href="${origin}" target="_blank" rel="noopener">在 GitHub 核对原文</a>
        </div>
        <pre class="license-text">正在加载许可协议…</pre>
        ${notices.length ? '<p>第三方组件沿用各自的许可证，详见以下声明。</p>' : ''}
        ${notices.map(path => `<a class="notice-link" href="/${escapeHtml(path)}" target="_blank" rel="noopener">${escapeHtml(path.split('/').pop())}</a>`).join('')}`;
    const text = panel.querySelector('.license-text');
    try {
        text.textContent = await getData(file, 'text');
    } catch {
        text.textContent = '协议加载失败，请使用上方链接核对原文。';
    }
}

async function initDetail() {
    const statsReady = loadStats();
    const plugins = await getData('/data/plugins.json');
    const p = plugins.find(entry => entry.id === query.get('id'));
    if (!p) {
        container.innerHTML = '<div class="empty">没有找到这个插件，请返回列表查看其他插件。</div>';
        return;
    }
    document.title = `${p.name} v${p.version} · 雪白的插件小屋`;
    document.querySelector('meta[name="description"]').content = p.description;
    const tabs = { intro: '使用说明', changelog: '更新记录' };
    if (p.screenshots?.length) tabs.screenshots = '效果截图';
    if (p.source && p.license) tabs.license = '开源协议';
    container.innerHTML = `
        <section class="panel overview">
            <div class="row">
                ${art(p)}
                <div class="identity">
                    <h1>${pluginName(p)} <small>v${escapeHtml(p.version)}</small></h1>
                    <p>${escapeHtml(p.platform)}</p>
                </div>
                ${starButton(p)}
                <button class="icon-btn" id="share" title="复制详情页链接">${icon('link')}</button>
            </div>
            <p class="summary">${escapeHtml(p.description)}</p>
            <div class="row details">
                <span class="category" data-type="${escapeHtml(p.tags[0])}">${escapeHtml(p.tags[0])}</span>
                <span>作者　${escapeHtml(p.author)}</span>
                <span id="downloadCount"></span>
            </div>
            <div class="row downloads">
                <div class="row" id="buttons">${downloadLink(p, '下载 JAR')}</div>
                ${p.source ? `<a class="btn" href="${escapeHtml(p.source)}" rel="noopener">${icon('code')}源码 ZIP</a>` : ''}
            </div>
            <div id="checksum" class="row"></div>
        </section>
        <div class="tabs">${Object.entries(tabs).map(([key, label]) =>
            `<button data-tab="${key}" aria-controls="${key}">${label}</button>`).join('')}</div>
        ${Object.keys(tabs).map(key => `<section class="panel readme" id="${key}" hidden>正在加载内容…</section>`).join('')}`;
    byId('share').onclick = () => {
        const params = new URLSearchParams({ id: p.id });
        const tab = container.querySelector('[data-tab][aria-pressed="true"]').dataset.tab;
        if (tab !== 'intro') params.set('tab', tab);
        copyText(`${location.origin}/plugin.html?${params}`);
    };
    statsReady.then(() => {
        if (!mirror(p)) return;
        byId('buttons').querySelector('a').href = downloadUrl(p);
        byId('buttons').insertAdjacentHTML('beforeend', downloadLink(p, '站内备用下载', true));
        byId('downloadCount').innerHTML = downloadCount(p);
    });
    if (p.screenshots?.length) {
        byId('screenshots').innerHTML = p.screenshots.map((src, i) =>
            `<button class="screenshot"><img src="${escapeHtml(src)}" alt="查看截图 ${i+1}" loading="lazy"></button>`).join('');
        const dialog = byId('lightbox');
        byId('screenshots').onclick = e => {
            const button = e.target.closest('button');
            if (button) {
                dialog.querySelector('img').src = button.firstElementChild.src;
                dialog.showModal();
            }
        };
        dialog.onclick = () => dialog.close();
    }
    function selectTab(key) {
        if (key === 'license' && !byId('license').children.length) showLicense(p);
        container.querySelectorAll('[data-tab]').forEach(button => {
            const selected = button.dataset.tab === key;
            button.setAttribute('aria-pressed', selected);
            byId(button.dataset.tab).hidden = !selected;
        });
    }
    selectTab(Object.hasOwn(tabs, query.get('tab')) ? query.get('tab') : 'intro');
    container.querySelector('.tabs').onclick = event => {
        const button = event.target.closest('button');
        if (!button || button.getAttribute('aria-pressed') === 'true') return;
        const key = button.dataset.tab;
        selectTab(key);
        reveal(byId(key));
        if (key === 'intro') query.delete('tab');
        else query.set('tab', key);
        history.replaceState(null, '', '?' + query);
    };
    await Promise.all(['intro','changelog'].map(async key => {
        const panel = byId(key);
        try {
            const md = await getData(key === 'intro' ? p.readme : p.changelog, 'text');
            if (key === 'changelog') {
                const current = md.split(/\r?\n#\s/)[0];
                const digest = current.match(/SHA-256[：:\s`]*([a-f\d]{64})\b/i)?.[1];
                if (digest && current.includes(p.download.split('/').pop())) {
                    const area = byId('checksum');
                    area.hidden = false;
                    area.innerHTML = `SHA-256 <code>${digest}</code><button class="icon-btn" title="复制 SHA-256">${icon('copy')}</button>`;
                    area.querySelector('button').onclick = () => copyText(digest);
                }
            }
            renderMarkdown(panel, md);
        } catch {
            retry(panel, '文档加载失败，仍可使用上方的下载按钮。');
        }
    }));
}
initDetail().catch(() => retry(container));
