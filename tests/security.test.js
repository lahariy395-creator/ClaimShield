'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');

const PORT = 3492;
const BASE = `http://127.0.0.1:${PORT}`;
let serverProc;

async function waitReady() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return;
    } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Security test server failed to start');
}

describe('Security, Auth & Authorization Validation Suite', () => {
  before(async () => {
    serverProc = spawn(process.execPath, ['server.js'], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, PORT: String(PORT) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    await waitReady();
  });

  after(() => {
    if (serverProc) serverProc.kill();
  });

  it('Rejects unauthenticated requests to protected APIs with 401', async () => {
    for (const ep of ['/api/claims', '/api/dashboard/summary', '/api/ml/metrics', '/api/etl/status', '/api/alerts']) {
      assert.equal((await fetch(`${BASE}${ep}`)).status, 401, `Expected 401 on ${ep}`);
    }
  });

  it('Rejects invalid credentials and forged Bearer tokens', async () => {
    const badLogin = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@claimshield.com', password: 'WrongPassword!' }),
    });
    assert.equal(badLogin.status, 401);

    const badJwt = await fetch(`${BASE}/api/auth/me`, {
      headers: { Authorization: 'Bearer fake.header.signature' },
    });
    assert.equal(badJwt.status, 401);
  });

  it('Neutralizes SQL injection attempts safely via parameterized queries', async () => {
    const lr = await (await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@claimshield.com', password: 'Admin@1234' }),
    })).json();

    const sqli = encodeURIComponent("' OR '1'='1' --");
    const r = await fetch(`${BASE}/api/claims?search=${sqli}`, {
      headers: { Authorization: `Bearer ${lr.token}` },
    });
    assert.equal(r.status, 200);
    const data = await r.json();
    assert.equal(data.total, 0, 'SQL injection string must match zero rows');
  });

  it('Blocks path traversal attacks on static file serving', async () => {
    const r = await fetch(`${BASE}/../../server.js`);
    assert.ok(r.status === 403 || r.status === 404);
  });

  it('Rejects weak registration passwords and malformed emails', async () => {
    const weak = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: 'Bad User', email: 'not-an-email', password: '123' }),
    });
    assert.equal(weak.status, 400);
  });

  it('Sets hardened HTTP security headers and HttpOnly session cookie', async () => {
    const lr = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@claimshield.com', password: 'Admin@1234' }),
    });
    const setCookie = lr.headers.get('set-cookie') || '';
    assert.ok(setCookie.includes('HttpOnly'));
    assert.ok(setCookie.includes('SameSite=Lax'));
    assert.equal(lr.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(lr.headers.get('x-frame-options'), 'DENY');
  });
});
