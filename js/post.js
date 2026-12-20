'use strict';

async function showPost() {
    const dir = query.get('type');
    const file = query.get('file');
    const container = byId('postDetail');
    const list = ['announcements', 'site-changelogs'].includes(dir) ? await getData(`/data/${dir}.json`) : [];
    if (!list.includes(file) || !/^[^/\\]+\.md$/.test(file)) {
        container.textContent = '这篇内容不存在或已下线。';
        return;
    }
    byId('back').href = dir === 'announcements' ? '/announcements.html' : '/site-changelog.html';
    byId('back').innerHTML = icon('back') + '返回列表';
    const md = await getData(`/${dir}/${encodeURIComponent(file)}`, 'text');
    document.title = `${md.match(/^#\s+(.+)$/m)?.[1] || '文章'} · 雪白的插件小屋`;
    renderMarkdown(container, md);
}
showPost().catch(() => retry(byId('postDetail')));
