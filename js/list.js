'use strict';

async function loadList() {
    const dir = document.body.dataset.list;
    const files = await getData(`/data/${dir}.json`);
    const container = byId('postList');
    if (!files.length) {
        container.innerHTML = '<div class="empty panel">暂时没有公告<p><a href="/">去看看插件</a></p></div>';
        return;
    }
    const items = await Promise.allSettled(files.sort((a,b) => b.localeCompare(a, 'zh-CN', { numeric: true })).map(async file => {
        const md = await getData(`/${dir}/${encodeURIComponent(file)}`, 'text');
        const title = md.match(/^#\s+(.+)$/m)?.[1] || file.slice(0,-3);
        const text = md.split(/\r?\n/).find(line => line.trim() && !line.startsWith('#')) || '';
        return `<a class="post-item" href="post.html?type=${dir}&amp;file=${encodeURIComponent(file)}">
            ${icon(dir === 'announcements' ? 'megaphone' : 'history')}
            <div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text.slice(0,110))}</p></div>
        </a>`;
    }));
    container.innerHTML = items.filter(i => i.status === 'fulfilled').map(i => i.value).join('');
    if (items.some(i => i.status === 'rejected')) {
        const warning = document.createElement('div');
        container.append(warning);
        retry(warning, '部分内容加载失败。');
    }
}
loadList().catch(() => retry(byId('postList')));
