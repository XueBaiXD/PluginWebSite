'use strict';

// 身份和写入权限由 GitHub 验证。本站服务端不接收令牌。
(() => {
    const owner = 'XueBaiXD';
    const repo = `/repos/${owner}/PluginWebSite`;
    const modes = { plugins: '插件资料', announcements: '公告', 'site-changelogs': '网站更新记录' };
    const editor = byId('editor');
    const entry = byId('entry');
    const markdown = byId('markdown');
    const tokenInput = byId('token');
    const status = message => { byId('status').textContent = message; };
    let token = '';
    let head, mode, items, index, busy, dirty = false;

    async function github(path, body, method = 'POST') {
        const response = await fetch(`https://api.github.com${path}`, {
            method: body ? method : 'GET',
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
            body: body ? JSON.stringify(body) : undefined,
            redirect: 'error', cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(25000)
        });
        if (!response.ok) {
            if ([409,422].includes(response.status)) throw new Error('提交发生冲突或未通过 GitHub 校验。请先复制草稿，重新连接后再编辑。');
            if ([401,403,404].includes(response.status)) throw new Error('请检查 GitHub 身份、令牌有效期、仓库 Contents 权限和文件路径。');
            throw new Error(`GitHub 请求失败（${response.status}）。请核对仓库后再试。`);
        }
        return response.json();
    }

    async function read(path) {
        const data = await github(`${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${head.sha}`);
        if (data.encoding !== 'base64') throw new Error('文档过大，请在仓库中编辑。');
        return new TextDecoder().decode(Uint8Array.from(atob(data.content), c => c.charCodeAt(0)));
    }

    function clear() {
        token = '';
        tokenInput.value = '';
        dirty = false;
        byId('workspace').hidden = true;
        byId('login').hidden = false;
        markdown.value = '';
        status('');
    }

    function confirmLeave() {
        return !dirty || window.confirm('当前修改尚未发布，确定放弃吗？');
    }

    async function run(task) {
        if (busy) return;
        busy = true;
        byId('connect').disabled = editor.disabled = true;
        byId('workspace').querySelectorAll('button').forEach(b => { b.disabled = true; });
        status('正在连接 GitHub…');
        try {
            await task();
        } catch (error) {
            status(error.name === 'TypeError' || error.name === 'TimeoutError' ? '网络连接失败。提交时若连接中断，请先核对仓库状态。' : error.message);
        } finally {
            busy = false;
            byId('connect').disabled = editor.disabled = false;
            byId('workspace').querySelectorAll('button').forEach(b => { b.disabled = false; });
        }
    }

    const current = () => github(`${repo}/commits/main`);
    const connect = () => run(async () => {
        const input = tokenInput.value.trim();
        tokenInput.value = '';
        if (!input.startsWith('github_pat_')) throw new Error('请使用仅限网站仓库的 GitHub 细粒度令牌。');
        token = input;
        try {
            const identity = await github('/user');
            if (identity.login !== owner) throw new Error('仅限站点所有者使用。');
            const info = await github(repo);
            if (info.full_name !== 'XueBaiXD/PluginWebSite' || !info.permissions?.push) throw new Error('当前账号没有仓库写入权限。');
            head = await current();
            await load('plugins', 0);
            byId('login').hidden = true;
            byId('workspace').hidden = false;
        } catch (error) {
            clear();
            throw error;
        }
    });

    async function load(next, selected) {
        const plugins = next === 'plugins';
        const entries = JSON.parse(await read(`data/${next}.json`));
        const item = entries[selected];
        const path = plugins ? item.readme : `${next}/${item}`;
        const md = selected < 0 ? '# 标题\n\n' : await read(path);
        mode = next;
        items = entries;
        index = selected;
        dirty = false;
        byId('session').textContent = `${owner} / main · ${head.sha.slice(0,7)}`;
        document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
        entry.replaceChildren();
        if (!plugins) entry.add(new Option(`＋ 新增${modes[mode]}`, '-1'));
        entries.forEach((value, n) => entry.add(new Option(plugins ? `${value.name} v${value.version}` : value, String(n))));
        entry.value = String(index);
        byId('metadata').hidden = !plugins;
        byId('markdownLabel').textContent = plugins ? '使用说明（Markdown）' : '正文（请将一级标题放在第一行）';
        if (plugins) {
            byId('category').value = item.tags[0];
            byId('support').value = item.platform;
            byId('description').value = item.description;
        }
        markdown.value = md;
        status('');
    }

    function changes() {
        const files = {};
        const data = structuredClone(items);
        const md = markdown.value.trim();
        if (!/^# [^\n]+/.test(md) || md === '# 标题') throw new Error('请填写一级标题和正文。');
        if (/github_pat_|gh[pousr]_[\w]{16,}|-----BEGIN .*PRIVATE KEY-----/.test(md)) throw new Error('正文包含疑似凭据，已停止提交。');
        let title;
        if (mode === 'plugins') {
            const p = data[index];
            title = p.name;
            p.description = byId('description').value.trim();
            p.platform = byId('support').value.trim();
            p.tags = [byId('category').value];
            if (!p.description || !p.platform) throw new Error('请填写简介和适用平台。');
            if (!/^readmes\/[\w-]+\.md$/.test(p.readme)) throw new Error('使用说明路径不正确。');
            files[p.readme] = md + '\n';
        } else {
            const no = Math.max(0, ...data.map(file => parseInt(file, 10) || 0)) + 1;
            const name = index < 0 ? `${String(no).padStart(4,'0')}-${new Date().toISOString().slice(0,10).replaceAll('-','')}.md` : data[index];
            if (!/^[^/\\]+\.md$/.test(name)) throw new Error('文件名不正确。');
            if (index < 0) data.unshift(name);
            files[`${mode}/${name}`] = md + '\n';
            title = md.split('\n')[0].slice(2,62);
        }
        if (mode === 'plugins' || index < 0) files[`data/${mode}.json`] = JSON.stringify(data, null, 2) + '\n';
        if (Object.values(files).some(value => value.includes(token))) throw new Error('检测到访问令牌，已停止提交。');
        return { files, message: `${index < 0 ? '发布' : '更新'}${modes[mode]}「${title}」` };
    }

    async function publish() {
        if (!dirty) { status('还没有修改。'); return; }
        const { files, message } = changes();
        if (!window.confirm(`${message}\n${Object.keys(files).join('\n')}\n\n确定提交到公开仓库 main 并触发部署吗？`)) { status('未提交。'); return; }
        if ((await current()).sha !== head.sha) throw new Error('远端已有新提交。请先复制草稿，再重新连接并合并修改。');
        const tree = await github(`${repo}/git/trees`, {
            base_tree: head.commit.tree.sha,
            tree: Object.entries(files).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content }))
        });
        if (tree.sha === head.commit.tree.sha) { status('内容没有变化。'); return; }
        const commit = await github(`${repo}/git/commits`, { message, tree: tree.sha, parents: [head.sha] });
        await github(`${repo}/git/refs/heads/main`, { sha: commit.sha, force: false }, 'PATCH');
        clear();
        status(`已提交 ${commit.sha.slice(0,7)}，Vercel 将自动部署。已断开本次连接。`);
    }

    Object.keys(categories).forEach(tag => byId('category').add(new Option(tag, tag)));
    byId('connect').onclick = connect;
    tokenInput.onkeydown = e => { if (e.key === 'Enter') connect(); };
    byId('logout').onclick = () => { if (confirmLeave()) clear(); };
    document.querySelectorAll('[data-mode]').forEach(b => {
        b.onclick = () => {
            if (confirmLeave()) run(() => load(b.dataset.mode, b.dataset.mode === 'plugins' ? 0 : -1));
        };
    });
    editor.oninput = e => { if (e.target !== entry) dirty = true; };
    entry.onchange = () => {
        const next = Number(entry.value);
        entry.value = String(index);
        if (confirmLeave()) run(() => load(mode, next));
    };
    byId('publish').onclick = () => run(publish);
    window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = true; } });
    window.addEventListener('pagehide', clear);
})();
