'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const plugins = require('../data/plugins.json');
const { releaseHash } = require('./release.cjs');

function response() {
    return {
        headers: {},
        setHeader(k,v) { this.headers[k] = v; },
        status(code) { this.code = code; return this; },
        end() {},
        json(body) { this.body = body; }
    };
}

test('公开下载只匹配当前文件和校验值，并且缓存下载次数', async t => {
    const get = require('../api/downloads.js');
    const assets = plugins.map(p => ({
        name: p.download.split('/').pop(), state: 'uploaded', digest: 'sha256:' + releaseHash(p), download_count: 3
    }));
    assets[0].digest = 'unknown';
    assets[1].name = 'old.jar';
    assets[2].state = 'open';
    assets[3].download_count = 0;
    const fetchMock = t.mock.method(global, 'fetch', async () => ({ ok: true, json: () => ({ assets }) }));
    for (let i = 0; i < 2; i++) {
        const res = response();
        await get({ method: 'GET' }, res);
        assert.equal(res.code, 200);
        assert.equal(Object.keys(res.body).length, plugins.length - 3);
        assert.equal(res.body[plugins[3].id].count, 0);
        assert.equal(res.body[plugins[4].id].count, 3);
    }
    assert.equal(fetchMock.mock.callCount(), 1);
    const res = response();
    await get({ method: 'POST' }, res);
    assert.equal(res.code, 405);
});

test('上游离线且没有缓存时不伪造数字', async t => {
    delete require.cache[require.resolve('../api/downloads.js')];
    const get = require('../api/downloads.js');
    t.mock.method(global, 'fetch', async () => ({ ok: false, status: 503 }));
    const res = response();
    await get({ method: 'GET' }, res);
    assert.deepEqual(res.body, {});
});
