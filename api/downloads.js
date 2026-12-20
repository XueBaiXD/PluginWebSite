'use strict';

// 只统计网站公开镜像的当前文件。未匹配校验值的资源不下发给浏览器。
const plugins = require('../data/plugins.json');
const { releaseHash } = require('../scripts/release.cjs');
const base = 'https://api.github.com/repos/XueBaiXD/PluginWebSite/releases';
let cache;

async function github(path) {
    const response = await fetch(base + path, {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'PluginWebSite-downloads' },
        signal: AbortSignal.timeout(4000)
    });
    if (!response.ok) throw new Error(`GitHub ${response.status}`);
    return response.json();
}

async function readCounts() {
    const release = await github('/tags/plugin-files');
    const counts = Object.create(null);
    const assets = new Map(release.assets.map(a => [a.name, a]));
    for (const plugin of plugins) {
        const file = plugin.download.split('/').pop();
        const asset = assets.get(file);
        if (asset?.state === 'uploaded' && asset.digest === 'sha256:' + releaseHash(plugin)
            && Number.isSafeInteger(asset.download_count) && asset.download_count >= 0) {
            counts[plugin.id] = { file, count: asset.download_count };
        }
    }
    return counts;
}

module.exports = async function downloads(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return res.status(405).end();
    }
    try {
        if (!cache || Date.now() - cache.time > (cache.complete ? 300000 : 30000)) {
            const data = await readCounts();
                cache = { data, complete: Object.keys(data).length === plugins.length, time: Date.now() };
        }
        res.setHeader('Cache-Control', cache.complete ? 'public, max-age=60, s-maxage=300, stale-while-revalidate=900' : 'public, max-age=15, s-maxage=30');
        return res.status(200).json(cache.data);
    } catch (error) {
        console.warn('下载统计暂不可用', error.message);
        res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=60');
        return res.status(200).json(cache?.data || {});
    }
};
