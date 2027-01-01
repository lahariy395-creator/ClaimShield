'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const PUB = path.join(__dirname, '..', 'public');

describe('Frontend HTML, CSS & Asset Integrity Tests', () => {
  const loginHtml = fs.readFileSync(path.join(PUB, 'login.html'), 'utf8');
  const regHtml = fs.readFileSync(path.join(PUB, 'register.html'), 'utf8');
  const dashHtml = fs.readFileSync(path.join(PUB, 'dashboard.html'), 'utf8');
  const stylesCss = fs.readFileSync(path.join(PUB, 'css', 'styles.css'), 'utf8');

  it('Login page contains required form controls, theme icon, and no ClaimShield branding', () => {
    assert.ok(loginHtml.includes('id="login-form"'));
    assert.ok(loginHtml.includes('id="login-email"'));
    assert.ok(loginHtml.includes('id="login-password"'));
    assert.ok(loginHtml.includes('data-theme-toggle'));
    assert.ok(!loginHtml.includes('7-Factor'));
    assert.ok(!/class="brand-name">ClaimShield/i.test(loginHtml));
  });

  it('Registration page contains password strength meter and role selector', () => {
    assert.ok(regHtml.includes('id="register-form"'));
    assert.ok(regHtml.includes('id="pw-meter-bar"'));
    assert.ok(regHtml.includes('name="role"'));
    assert.ok(regHtml.includes('data-theme-toggle'));
  });

  it('Dashboard contains all key views, settings icon, chatbot, and no Extract/Transform wording', () => {
    const requiredIds = [
      'view-overview', 'view-claims', 'view-submit', 'view-simulator',
      'view-insights', 'view-health', 'view-ml', 'view-genai',
      'view-etl', 'view-cloud', 'view-alerts', 'view-providers',
      'view-audit', 'view-profile', 'chat-fab', 'chat-panel',
    ];
    for (const id of requiredIds) {
      assert.ok(dashHtml.includes(`id="${id}"`), `Missing dashboard section #${id}`);
    }
    assert.ok(dashHtml.includes('data-nav="profile"'));
    assert.ok(!dashHtml.includes('Extract → Transform'));
    assert.ok(!dashHtml.includes('id="etl-flow"'));
    assert.ok(!/\bAWS\b/.test(dashHtml));
    assert.ok(!dashHtml.includes('8-factor'));
  });

  it('Required high-resolution images exist inside public/images', () => {
    assert.ok(fs.existsSync(path.join(PUB, 'images', 'login-bg-hq.jpg')));
    assert.ok(fs.existsSync(path.join(PUB, 'images', 'dashboard-bg-dark.jpg')));
    assert.ok(fs.existsSync(path.join(PUB, 'images', 'dashboard-bg-light.jpg')));
  });

  it('CSS stylesheet has balanced braces and scrollable sidebar rules', () => {
    const opens = (stylesCss.match(/\{/g) || []).length;
    const closes = (stylesCss.match(/\}/g) || []).length;
    assert.equal(opens, closes, `Unbalanced CSS braces: ${opens} open vs ${closes} close`);
    assert.ok(stylesCss.includes('overflow-y: auto'));
    assert.ok(stylesCss.includes('/images/login-bg-hq.jpg'));
  });
});
