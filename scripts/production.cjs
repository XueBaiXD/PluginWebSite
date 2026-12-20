'use strict';

// 只读核对 Vercel 生产站，绝不访问 Release 下载地址以免增加计数。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { setTimeout: pause } = require('node:timers/promises');
const plugins = require('../data/plugins.json');
const site = 'https://pluginwebsite-eta.vercel.app';

async function read(path, method = 'GET') {
    const response = await fetch(site + path, { method, signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`${path} HTTP ${response.status}`);
    return response;
}

async function verifyFile(path) {
    const response = await read('/' + path);
    const online = Buffer.from(await response.arrayBuffer());
    const local = fs.readFileSync(path);
    if (path.endsWith('.png') || path.startsWith('licenses/') || path.startsWith('vendor/fusion-pixel/')) {
        assert(online.equals(local), `线上文件字节不一致 ${path}`);
    } else {
        const normalize = data => data.toString('utf8').replaceAll('\r\n', '\n');
        assert.equal(normalize(online), normalize(local), `线上内容不一致 ${path}`);
    }
    console.log('线上文件已核对', path, online.length);
}

async function verify() {
    const home = await (await read('/')).text();
    assert(home.includes('id="pluginGrid"') && home.includes('/js/site.js'), '首页未更新');
    const shell = await (await read('/js/site.js')).text();
    assert(!shell.includes('/admin.html'), '页脚仍有旧管理入口');
    const rules = '0001-20261220-rules.md';
    assert(shell.includes(rules) && shell.includes('trailToggle'), '页脚或拖尾开关未更新');
    assert(home.includes('/images/cabin-title.png'), '首页招牌未更新');
    const announcements = await (await read('/data/announcements.json')).json();
    assert(announcements.includes(rules), '公告列表缺少网站规定');
    assert.deepEqual(announcements, require('../data/announcements.json'));
    await Promise.all([
        'images/cabin-title.png', 'css/base.css', 'js/site.js', 'js/main.js', 'js/plugin.js', 'js/markdown.js',
        'vendor/fusion-pixel/fusion-pixel-12px-proportional-zh_hans.otf.woff2', 'vendor/fusion-pixel/OFL.txt',
        'announcements/' + rules, 'data/site-changelogs.json',
        ...plugins.flatMap(p => p.license ? [p.license.file, ...(p.license.notices || [])] : [])
    ].map(verifyFile));
    for (const path of ['/admin.html', '/js/admin.js']) {
        const response = await fetch(site + path, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(10000) });
        assert.equal(response.status, 404, `${path} 未下线`);
        console.log('已确认下线', path, response.status);
    }
    const data = await (await read('/data/plugins.json')).json();
    assert.deepEqual(data, plugins, '插件目录不一致');
    const counts = await (await read('/api/downloads')).json();
    for (const plugin of plugins) {
        const asset = counts[plugin.id];
        assert(asset && asset.file === plugin.download.split('/').pop() && Number.isSafeInteger(asset.count), `缺少统计 ${plugin.id}`);
    }
    await Promise.all(plugins.map(async plugin => {
        const response = await read('/' + plugin.download, 'HEAD');
        const bytes = Number(response.headers.get('content-length'));
        assert.equal(bytes, fs.statSync(plugin.download).size, plugin.id);
        console.log('站内下载与统计已核对', plugin.id, bytes, counts[plugin.id].count);
    }));
    console.log('Vercel 生产站检查通过', site);
}
async function main() {
    const attempts = process.env.GITHUB_ACTIONS ? 12 : 1;
    for (let i = 1; i <= attempts; i++) {
        try { await verify(); return; }
        catch (e) {
            console.log(`第 ${i} 次检查`, e.message.slice(0, 200));
            if (i === attempts) throw e;
            await pause(15000);
        }
    }
}
main().catch(() => { process.exitCode = 1; });
