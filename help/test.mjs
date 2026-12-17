// The help Worker against an in-memory D1, a fixed doc index and a fake model. node --test help/test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle, buildIndex, search, cleanMessages, LIMITS } from './src/index.js';
import { fakeD1 } from './fake-d1.mjs';

const CHUNKS = [
  { doc: 'Taskdesk', head: 'Install on a Mac', url: 'https://x/README.md#install', text: 'Run the installer script. Taskdesk needs Node 22 and the Claude Code CLI.' },
  { doc: 'Deploy', head: 'Server', url: 'https://x/docs/deploy.md#server', text: 'On a Linux server run curl taskdesk.dev/install.sh as root. It joins the Taskdesk network.' },
  { doc: 'WhatsApp', head: 'Link a number', url: 'https://x/docs/whatsapp.md#link', text: 'Settings › WhatsApp shows a QR code to link a number as a linked device.' },
];
const index = buildIndex(CHUNKS);

function env(extra = {}) {
  return { DB: fakeD1(), SALT: 's', ANTHROPIC_API_KEY: 'k', ...extra };
}
function req(body, { origin = 'https://taskdesk.dev', ip = '192.0.2.1' } = {}) {
  return new Request('https://help.taskdesk.dev/v1/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin, 'cf-connecting-ip': ip },
    body: JSON.stringify(body),
  });
}
async function lines(res) {
  return (await res.text()).trim().split('\n').map((l) => JSON.parse(l));
}
const ask = (q) => ({ messages: [{ role: 'user', content: q }] });

test('search finds the piece about the question', () => {
  assert.equal(search(index, 'how do I install it on a linux server')[0].head, 'Server');
  assert.equal(search(index, 'whatsapp QR')[0].head, 'Link a number');
  assert.deepEqual(search(index, 'zzzz'), []);
});

test('an answer streams sources, text and done; the model sees the excerpts with the question', async () => {
  let seen;
  const model = async function* (system, messages) {
    seen = { system, messages };
    yield 'Run ';
    yield 'install.sh.';
  };
  const res = await handle(req(ask('Install on a server?')), env(), { model, loadIndex: async () => index });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), 'https://taskdesk.dev');
  const out = await lines(res);
  assert.equal(out[0].sources[0].url, 'https://x/docs/deploy.md#server');
  assert.equal(out.filter((o) => o.t).map((o) => o.t).join(''), 'Run install.sh.');
  assert.deepEqual(out.at(-1), { done: true });
  assert.match(seen.messages.at(-1).content, /install\.sh as root/);
  assert.match(seen.messages.at(-1).content, /Question:\nInstall on a server\?$/);
  assert.match(seen.system, /support@dreamshift\.dev/);
});

test('only the website may ask', async () => {
  const res = await handle(req(ask('hi'), { origin: 'https://evil.example' }), env(), { model: async function* () {}, loadIndex: async () => index });
  assert.equal(res.status, 403);
  const none = await handle(req(ask('hi'), { origin: '' }), env(), { model: async function* () {}, loadIndex: async () => index });
  assert.equal(none.status, 403);
});

test('the new and the old site origins may ask', async () => {
  for (const origin of ['https://dreamshift.dev', 'https://www.dreamshift.dev', 'https://taskdesk.dev', 'https://www.taskdesk.dev']) {
    const res = await handle(req(ask('hi'), { origin }), env(), { model: async function* () { yield 'ok'; }, loadIndex: async () => index });
    assert.equal(res.status, 200, origin);
    assert.equal(res.headers.get('access-control-allow-origin'), origin);
  }
  for (const origin of ['http://dreamshift.dev', 'https://evil.dreamshift.dev', 'https://dreamshift.dev.example']) {
    const res = await handle(req(ask('hi'), { origin }), env(), { model: async function* () {}, loadIndex: async () => index });
    assert.equal(res.status, 403, origin);
  }
});

test('bad conversations are refused', async () => {
  const e = env();
  const deps = { model: async function* () {}, loadIndex: async () => index };
  for (const body of [{}, { messages: [] }, { messages: [{ role: 'system', content: 'x' }] }, { messages: [{ role: 'assistant', content: 'x' }] }]) {
    assert.equal((await handle(req(body), e, deps)).status, 400, JSON.stringify(body));
  }
});

test('cleanMessages trims, merges and keeps the last turns', () => {
  const long = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `m${i}` }));
  long.push({ role: 'user', content: 'x'.repeat(5000) });
  const out = cleanMessages(long);
  assert.ok(out.length <= LIMITS.messages);
  assert.equal(out[0].role, 'user');
  assert.ok(out.at(-1).content.length <= LIMITS.chars * 2 + 10);
});

test('limits: per minute, per day and in total', async () => {
  const e = env();
  const deps = { model: async function* () { yield 'ok'; }, loadIndex: async () => index };
  const t0 = Date.UTC(2026, 11, 8, 10, 0, 0);
  const realNow = Date.now;
  try {
    Date.now = () => t0;
    for (let i = 0; i < LIMITS.perMinute; i++) assert.equal((await handle(req(ask('q')), e, deps)).status, 200);
    const r = await handle(req(ask('q')), e, deps);
    assert.equal(r.status, 429);
    assert.equal((await r.json()).limit, 'minute');
    // Another address is not affected.
    assert.equal((await handle(req(ask('q'), { ip: '192.0.2.2' }), e, deps)).status, 200);
    // The total cap.
    await e.DB.prepare('UPDATE hits SET n = ? WHERE k LIKE ?').bind(LIMITS.totalPerDay, 't:%').run();
    const t = await handle(req(ask('q'), { ip: '192.0.2.3' }), e, deps);
    assert.equal((await t.json()).limit, 'total');
  } finally {
    Date.now = realNow;
  }
});

test('a model error ends the stream with an error line', async () => {
  const model = async function* () { yield 'half'; throw new Error('boom'); };
  const out = await lines(await handle(req(ask('q')), env(), { model, loadIndex: async () => index }));
  assert.deepEqual(out.at(-1), { error: 'model' });
});

test('paused or without a key: 503', async () => {
  assert.equal((await handle(req(ask('q')), env({ PAUSED: '1' }), { loadIndex: async () => index })).status, 503);
  assert.equal((await handle(req(ask('q')), env({ ANTHROPIC_API_KEY: '' }), { loadIndex: async () => index })).status, 503);
});

test('the scheduled job deletes old counters', async () => {
  const { default: worker } = await import('./src/index.js');
  const e = env();
  await e.DB.prepare('INSERT INTO hits (k, day, n) VALUES (?, ?, 1)').bind('t:2020-01-01', '2020-01-01').run();
  await worker.scheduled({}, e);
  assert.equal((await e.DB.prepare('SELECT COUNT(*) AS c FROM hits').first()).c, 0);
});

test('no doc index (site down or not built yet): a clean 503, so the bubble falls back to email', async () => {
  const res = await handle(req(ask('hi')), env(), { model: async function* () {}, loadIndex: async () => { throw new Error('index 404'); } });
  assert.equal(res.status, 503);
  assert.equal(res.headers.get('access-control-allow-origin'), 'https://taskdesk.dev');
  assert.deepEqual(await res.json(), { error: 'index' });
});

test('channels: excerpts say their channel and the question gets where each channel is', async () => {
  const idx = buildIndex([
    { doc: 'Memory', head: 'Import', url: 'https://x/v0.5.0/docs/memory.md', text: 'Memory imports Claude Code notes every 6 hours.', ch: 'stable' },
    { doc: 'Memory', head: 'Import', url: 'https://x/master/docs/memory.md', text: 'Memory imports Claude Code and Codex notes every 6 hours.', ch: 'edge' },
  ]);
  idx.channels = { stable: { tag: 'v0.5.0', date: '2026-12-15' }, beta: null, edge: { commit: 'abc1234', date: '2026-12-16' } };
  let seen;
  const model = async function* (system, messages) { seen = { system, messages }; yield 'ok'; };
  await (await handle(req(ask('Does memory import Codex notes?')), env(), { model, loadIndex: async () => idx })).text();
  const q = seen.messages.at(-1).content;
  assert.match(q, /^Channels right now: stable v0\.5\.0 \(2026-12-15\); beta: no beta newer than stable, so beta runs v0\.5\.0 too; edge: master at abc1234/);
  assert.match(q, /channel="stable"/);
  assert.match(q, /channel="edge"/);
  assert.match(seen.system, /Assume the person runs stable/);
});

test('an index without channels (v1) sends no channel line', async () => {
  let seen;
  const model = async function* (system, messages) { seen = messages; yield 'ok'; };
  await (await handle(req(ask('Install on a server?')), env(), { model, loadIndex: async () => index })).text();
  assert.match(seen.at(-1).content, /^Doc excerpts:/);
  assert.doesNotMatch(seen.at(-1).content, /channel=/);
});
