'use strict';

const fs = require('node:fs');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const plugins = require('../data/plugins.json');

function releaseHash(plugin) {
    const md = fs.readFileSync(plugin.changelog, 'utf8');
    const current = md.split(/\r?\n#\s/)[0];
    assert(current.includes(plugin.download.split('/').pop()), '更新记录中缺少当前文件名');
    const sha = current.match(/SHA-256[：:\s`]*([a-f\d]{64})\b/i);
    assert(sha, '更新记录中缺少 SHA-256');
    return sha[1].toLowerCase();
}

function checkCatalog() {
    const ids = new Set();
    const files = new Set();
    for (const p of plugins) {
        assert(/^[\w-]+$/.test(p.id) && !ids.has(p.id), '插件 ID 无效或重复');
        ids.add(p.id);
        assert(/^\d+\.\d+\.\d+$/.test(p.version));
        assert.equal(p.name, (p.source ? '[开源]' : '') + p.id);
        if (p.source) {
            assert.equal(p.source, `https://github.com/XueBaiXD/${p.id}/archive/refs/tags/v${p.version}.zip`);
            const dir = `licenses/${p.id}-${p.version}/`;
            assert(p.license?.name, `${p.id} 缺少开源协议`);
            assert.equal(p.license.file, dir + 'LICENSE.txt');
            for (const path of [p.license.file, ...(p.license.notices || [])]) {
                assert(path.startsWith(dir) && /^[\w.-]+\.txt$/.test(path.slice(dir.length)), path);
                assert(fs.readFileSync(path, 'utf8').trim(), path);
            }
        } else assert(!p.license, `${p.id} 未公开源码，请检查开源协议入口`);
        assert(p.tags.length === 1 && ['玩法','管理','优化','辅助','美化'].includes(p.tags[0]));
        assert(/^downloads\/[\w.-]+\.jar$/.test(p.download) && p.download.startsWith(`downloads/${p.id}-${p.version}`));
        assert(!files.has(p.download), '重复下载文件');
        files.add(p.download);
        for (const file of [p.readme, p.changelog, p.icon, ...p.screenshots]) {
            assert(!file.includes('..') && fs.statSync(file).isFile(), file);
        }
        const jar = fs.readFileSync(p.download);
        assert.equal(jar.toString('ascii',0,2), 'PK');
        assert.equal(createHash('sha256').update(jar).digest('hex'), releaseHash(p), p.download);
        console.log('校验通过', p.download, jar.length, releaseHash(p));
    }
    for (const folder of ['announcements', 'site-changelogs']) {
        const entries = JSON.parse(fs.readFileSync(`data/${folder}.json`, 'utf8'));
        for (const file of entries) assert(/^[^/\\]+\.md$/.test(file) && fs.statSync(`${folder}/${file}`).isFile());
    }
}

if (require.main === module) checkCatalog();
module.exports = { releaseHash, checkCatalog };
