const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Never contact live AI or payment services during tests.
delete process.env.GROQ_API_KEY;
delete process.env.STRIPE_SECRET_KEY;
process.env.DEMO_CHECKOUT = 'true';
process.env.NODE_ENV = 'test';
const app = require('../api/index');
const auth = require('../public/assets/js/demo-auth');
let server, origin;
before(async () => {
  await new Promise(resolve => { server = app.listen(0, '127.0.0.1', resolve); });
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(() => new Promise(resolve => server.close(resolve)));

test('homepage, every public HTML page and all shared assets are served', async () => {
  for (const page of fs.readdirSync(path.join(__dirname, '../public')).filter(file => file.endsWith('.html'))) {
    const response = await fetch(origin + '/' + page);
    assert.equal(response.status, 200, page);
    assert.match(response.headers.get('content-type'), /text\/html/);
  }
  for (const asset of ['assets/css/style.css', 'assets/js/script.js', 'assets/js/demo-auth.js', 'assets/images/logo.png', 'assets/images/og-image.png', 'robots.txt', 'sitemap.xml']) {
    assert.equal((await fetch(origin + '/' + asset)).status, 200, asset);
  }
  assert.equal((await fetch(origin + '/')).status, 200);
  for (const route of ['/package.json', '/api/index.js', '/node_modules/express/package.json', '/.env']) {
    assert.equal((await fetch(origin + route)).status, 404, route);
  }
});

test('legacy asset paths retain redirects', async () => {
  const response = await fetch(origin + '/logo.png', { redirect: 'manual' });
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), '/assets/images/logo.png');
});

test('health aliases and chatbot demo work without a key', async () => {
  for (const route of ['/health', '/api/health']) {
    assert.equal((await (await fetch(origin + route)).json()).status, 'ok');
  }
  for (const route of ['/chat', '/api/chat']) {
    const response = await fetch(origin + route, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ message: 'Explain BFS' }) });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).demo, true);
  }
  const bad = await fetch(origin + '/api/chat', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({message:''}) });
  assert.equal(bad.status, 400);
});

test('checkout clearly marks simulation and disables it in production', async () => {
  const form = { method: 'POST', headers: {'Content-Type':'application/json'}, body: '{}' };
  const response = await fetch(origin + '/api/create-checkout-session', form);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).demo, true);
  process.env.NODE_ENV = 'production';
  try {
    assert.equal((await fetch(origin + '/api/create-checkout-session', form)).status, 503);
  } finally { process.env.NODE_ENV = 'test'; }
});

test('browser demo stores salted password hashes, not raw passwords', async () => {
  const record = await auth.create('demo-pass-123');
  assert.equal(record.password, undefined);
  assert.equal(await auth.verify(record, 'demo-pass-123'), true);
  assert.equal(await auth.verify(record, 'wrong'), false);
  assert.notEqual((await auth.create('demo-pass-123')).passwordSalt, record.passwordSalt);
});
