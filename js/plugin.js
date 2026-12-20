'use strict';

const container = byId('pluginDetail');
const returnParams = new URLSearchParams();
for (const key of ['q', 'tag', 'platform', 'stars', 'sort']) {
    if (query.has(key)) returnParams.set(key, query.get(key));
}
if (returnParams.size) byId('back').href = 'index.html?' + returnParams;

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
            <div id="checksum" class="row" hidden></div>
        </section>
        <div class="tabs">${Object.entries(tabs).map(([key, label]) =>
            `<button data-tab="${key}" aria-controls="${key}">${label}</button>`).join('')}</div>
        ${Object.keys(tabs).map(key => `<section class="panel readme" id="${key}" hidden>正在加载内容…</section>`).join('')}`;
    byId('share').onclick = () => copyText(`${location.origin}/plugin.html?id=${encodeURIComponent(p.id)}`);
    statsReady.then(() => {
        if (!mirror(p)) return;
        byId('buttons').innerHTML = downloadLink(p, '下载 JAR') + downloadLink(p, '站内备用下载', true);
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
        container.querySelectorAll('[data-tab]').forEach(button => {
            const selected = button.dataset.tab === key;
            button.setAttribute('aria-pressed', selected);
            byId(button.dataset.tab).hidden = !selected;
        });
    }
    selectTab(Object.hasOwn(tabs, query.get('tab')) ? query.get('tab') : 'intro');
    container.querySelector('.tabs').onclick = event => {
        const button = event.target.closest('button');
        if (!button) return;
        const key = button.dataset.tab;
        selectTab(key);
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
