'use strict';
// The license check must stay off until the key server is live, so releases never lock anyone out.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { createLicenseClient, verifyToken } = require('../src/license/client.cjs');
const config = require('../src/license/config.json');

test('license config: empty (off) or complete', () => {
  const on = Boolean(config.server) || Boolean(config.publicKey);
  if (on) {
    assert.match(config.server, /^https:\/\/[a-z0-9]+\.supabase\.co\/functions\/v1\/license$/);
    assert.equal(Buffer.from(config.publicKey, 'base64').length, 32);
  }
});

test('with an empty config the app opens with no key and no network', async () => {
  let calls = 0;
  const c = createLicenseClient({
    appId: 'csd-receipt', config: { server: '', publicKey: '' },
    file: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'brc-lic-')), 'license.json'),
    deviceId: () => 'test', fetch: async () => { calls++; throw new Error('no'); },
  });
  assert.deepEqual(await c.status(), { state: 'off' });
  assert.equal(calls, 0);
});

test('a license signed by anyone else is refused', () => {
  const crypto = require('node:crypto');
  const { privateKey } = crypto.generateKeyPairSync('ed25519');
  const other = crypto.generateKeyPairSync('ed25519').publicKey.export({ format: 'jwk' }).x;
  const body = Buffer.from(JSON.stringify({ v: 1, typ: 'license', app: 'csd-receipt' })).toString('base64url');
  const sig = crypto.sign(null, Buffer.from(body), privateKey).toString('base64url');
  assert.equal(verifyToken(`${body}.${sig}`, Buffer.from(other, 'base64url').toString('base64')), null);
});

test('a 1 day key stops when it ends, offline too, and the open app notices', async () => {
  const crypto = require('node:crypto');
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
  const pub = Buffer.from(publicKey.export({ format: 'jwk' }).x, 'base64url').toString('base64');
  let now = Date.parse('2026-12-22T10:00:00Z');
  const iat = Math.floor(now / 1000);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'csd-lic-')), 'license.json');
  const opts = {
    appId: 'csd-receipt', config: { server: 'https://x.supabase.co/functions/v1/license', publicKey: pub }, file,
    deviceId: () => 'test', now: () => now, fetch: async () => { throw new TypeError('offline'); },
  };
  const dev = createLicenseClient(opts).deviceHash();
  const payload = { v: 1, typ: 'license', app: 'csd-receipt', kid: 'k', hint: 'AB12', holder: 'Trial', dev,
    iat, exp: iat + 86400, off: iat + 86400 };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const token = `${body}.${crypto.sign(null, Buffer.from(body), privateKey).toString('base64url')}`;
  fs.writeFileSync(file, JSON.stringify({ v: 1, key: 'CSD-AAAA-BBBB-CCCC-AB12', license: token, lastRun: iat }));
  const c = createLicenseClient(opts);
  now += 23 * 3600e3;
  assert.equal((await c.status()).state, 'ok');
  assert.equal(c.stillValid(), true);
  now += 2 * 3600e3;
  assert.equal(c.stillValid(), false);
  const s = await c.status();
  assert.equal(s.state, 'needs_key');
  assert.equal(s.code, 'expired');
});
