'use strict';

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const { checkCatalog, releaseHash } = require('./release.cjs');
const plugins = require('../data/plugins.json');
const repo = 'XueBaiXD/PluginWebSite';
const tag = 'plugin-files';

function gh(...args) {
    return execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

checkCatalog();
if (process.env.GITHUB_REPOSITORY !== repo || process.env.GITHUB_REF !== 'refs/heads/main') {
    throw new Error('只能在网站仓库 main 分支同步下载文件');
}
const endpoint = `repos/${repo}/releases`;
const releases = JSON.parse(gh('api', endpoint));
if (!releases.some(r => r.tag_name === tag)) {
    gh('release', 'create', tag, '--repo', repo, '--target', process.env.GITHUB_SHA,
        '--title', '雪白的插件小屋 · 插件下载', '--notes', '网站公开下载镜像，仅提供已核验的 JAR。各版本的使用说明和 SHA-256 请查看网站详情页。');
}
function assets() {
    return new Map(JSON.parse(gh('api', `${endpoint}/tags/${tag}`)).assets.map(asset => [asset.name, asset]));
}
function verify(plugin, asset) {
    if (asset?.state !== 'uploaded' || asset.digest !== 'sha256:' + releaseHash(plugin)
        || asset.size !== fs.statSync(plugin.download).size) {
        throw new Error(`镜像缺失或校验失败，未覆盖已有文件 ${plugin.download}`);
    }
}

const existing = assets();
for (const p of plugins) {
    const file = existing.get(p.download.split('/').pop());
    if (file) verify(p, file);
    else gh('release', 'upload', tag, p.download, '--repo', repo);
}
const uploaded = assets();
for (const p of plugins) verify(p, uploaded.get(p.download.split('/').pop()));
console.log('下载镜像已核验', uploaded.size);
