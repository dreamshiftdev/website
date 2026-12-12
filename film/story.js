// The story of one task, in the app's own interface (styles: story.css; landscape story.html, portrait story-v.html).
// Hand it over, the laptop closes, the password manager signs in, one question as a card, done with a PR.
// Everything is a function of the time t, like the film's other animations: seekable (?t=7), looping, click pauses.
// A click on one of the five steps under the window plays from that step.
const D = 20;
const PROMPT = 'Fix the redirect after sign-in, check it on staging, then open a PR.';
const TITLE = 'Fix the login redirect', MAIL = 'ops@shop.example';
// The beats, in seconds
const TYPE = 0.6, SEND = 2.7, LID0 = 3.5, LID1 = 6.2, BRO = 7.0, OK = 8.1, MAIL0 = 8.35, PASS0 = 9.0, SIGNED = 10.0, AGENT = 10.3,
  ASK = 10.8, CUR = 11.5, CLICK = 12.5, FOLD = 12.7, PR0 = 13.0, PR = 14.3, DONE = 14.6;
// The steps: where each starts, its name, and the moment that shows it best as a still (reduced motion)
const STEPS = [[0, 'Hand it over', 2.5], [LID0, 'Runs on your server', 5], [LID1 + 0.5, 'Signs in for you', 9.6], [ASK, 'Asks once', 12.2], [DONE, 'Done', D - 2]];
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The working line: what the agent is doing right now (also on the closed lid)
const WORK = [[SEND + 0.3, 'Reading the sign-in code…'], [4.4, 'Editing auth/callback.ts…'], [5.3, 'Running the tests…'], [6.1, 'Checking it on staging…'], [BRO, ''], [PR0, 'Opening the pull request…'], [PR, '']];

// The app's icons (app repository, web/icons.tsx); the last six are the film's own, drawn the same way.
const ic = (d, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 8v8"/>', plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>',
  check: '<path d="m5 12 5 5 9-10"/>', bots: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',
  active: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2.200" fill="currentColor"/>', archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  sort: '<path d="M3 6h18M6 12h12M10 18h4"/>', done: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  question: '<circle cx="12" cy="12" r="10"/><path d="M9 9.500a3 2.500 0 0 1 6 0c0 2-2 2-3 3.500"/><path d="M12 17h.01"/>',
  working: '<circle class="w1" cx="5" cy="12" r="1.700" fill="currentColor"/><circle class="w2" cx="12" cy="12" r="1.700" fill="currentColor"/><circle class="w3" cx="19" cy="12" r="1.700" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  more: '<circle cx="5" cy="12" r="1.900" fill="currentColor"/><circle cx="12" cy="12" r="1.900" fill="currentColor"/><circle cx="19" cy="12" r="1.900" fill="currentColor"/>',
  chev: '<path d="m9 6 6 6-6 6"/>', back: '<path d="M15 18l-6-6 6-6"/>', down: '<path d="m6 9 6 6 6-6"/>', enter: '<path d="M20 5v6a4 4 0 0 1-4 4H5M9 10l-5 5 5 5"/>', shift: '<path d="M9 19v-6H5l7-8 7 8h-4v6z"/>',
  ask: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.6.3-1 .9-1 1.600v.3M12 17h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', out: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  tray: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.450 5.110 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.450-6.890A2 2 0 0 0 16.760 4H7.240a2 2 0 0 0-1.790 1.110z"/>',
  repeat: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  clip: '<path d="m21 11-8.600 8.600a5 5 0 0 1-7-7l8.500-8.600a3.300 3.300 0 0 1 4.700 4.700l-8.600 8.600a1.700 1.700 0 0 1-2.400-2.400l8-8"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', key: '<circle cx="7.500" cy="15.500" r="4.500"/><path d="m10.700 12.300 9.300-9.300M16 7l3 3M13.500 9.500l2.500 2.500"/>',
  finger: '<path d="M6 11a6 6 0 0 1 12 0v2M9 20c.8-2 1-4.500 1-9a2 2 0 0 1 4 0c0 3.500-.3 6.500-1.500 9.500M6.500 15c0 1.600-.3 3-1 4.500M18 16c-.1 1.600-.4 3-.9 4.500"/>',
  server: '<rect x="4" y="4" width="16" height="7" rx="1.500"/><rect x="4" y="13" width="16" height="7" rx="1.500"/><path d="M8 7.500h.01M8 16.500h.01"/>',
  laptop: '<path d="M4.500 10.500h15a1 1 0 0 1 1 1V14h-17v-2.500a1 1 0 0 1 1-1zM1.500 16.500h21"/>',
};
const LOGO = '<svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="60.9 27.0" transform="rotate(-112 24 24)"/><circle cx="11.1" cy="18.5" r="4.5" fill="var(--live)"/></svg>';
const mark = m => `<span class="rmark ${m}">${ic(I[m])}</span>`;
const row = (m, title, sel) => `<div class="srow${sel ? ' sel' : ''}">${mark(m)}<span>${title}</span></div>`;
const opt = (k, label, desc, cls = '') => `<div class="opt ${cls}"><kbd>${k}</kbd><span class="opt-text"><span class="opt-label">${label}</span>${desc ? `<span class="opt-desc">${desc}</span>` : ''}</span></div>`;

// The window: sidebar, then the New task page and the chat in the same place
const td = el(stage, 'td'); td.setAttribute('aria-hidden', 'true'); // a picture of the app, not content to read out: the iframe's title tells the story
const side = el(td, 'side', `<div class="side-top"><span class="lights"><i></i><i></i><i></i></span><span class="ib">${ic(I.sidebar)}</span><span class="brand">${LOGO}Taskdesk</span></div>
  <div class="side-actions"><span class="search">${ic(I.search)}Search</span><span class="plus">${ic(I.plus)}</span></div>
  <div class="nav">${ic(I.check, 14)}To-dos</div><div class="nav">${ic(I.bots, 14)}Bots</div>
  <div class="seg-row"><span class="seg"><span class="on">${ic(I.active)}Active<b data-n></b></span><span>${ic(I.archive)}Archive</span></span><span class="ib">${ic(I.sort, 15)}</span></div>
  <div class="side-list"><div class="it" data-mine>${row('working', TITLE, true)}</div>${row('working', 'Update the pricing page')}${row('done', 'Invoice export as CSV')}</div>
  <div class="side-foot"><i>A</i>Alex${ic(I.down, 12)}</div>`);
const count = side.querySelector('[data-n]'), mine = side.querySelector('[data-mine]');
const main = el(td, 'main');
const ns = el(main, 'ns', `<div class="ns-head">New task</div><div class="ns-stack"><div class="ns-title">What should the agent do?</div>
  <div class="chips"><span class="on">${ic(I.tray)}No project</span><span>${ic(I.plus)}New project…</span><span>${ic(I.repeat, 14)}Repeat<i class="cv"></i></span><span>${ic(I.person, 14)}Hire a Bot</span></div>
  <div class="composer"><div class="txt"><span data-txt></span><i class="caret"></i></div><div class="composer-bar">${ic(I.clip)}<span class="sp"></span>${ic(I.mic)}<span class="send">${ic(I.up)}</span></div></div>
  <div class="hint"><span><kbd>${ic(I.enter)}</kbd>start</span><span><kbd>${ic(I.shift)}${ic(I.enter)}</kbd>new line</span><span><kbd>esc</kbd>back</span></div></div>`);
const txt = ns.querySelector('[data-txt]'), caret = ns.querySelector('.caret'), send = ns.querySelector('.send');
const chat = el(main, 'chat', `<div class="chat-head"><span class="ib only-v">${ic(I.back, 18)}</span><span class="only-v" data-hm></span><span class="chat-title">${TITLE}</span>
  <span class="next">Next<kbd>J</kbd></span><span class="ib head-wide">${ic(I.clock)}</span><span class="ib head-wide">${ic(I.archive)}</span><span class="ib head-wide">${ic(I.panel)}</span><span class="ib">${ic(I.more)}</span></div>
  <div class="chat-scroll"><div class="chat-body"></div></div>
  <div class="chat-foot"><span class="reply"><span data-reply></span><kbd>${ic(I.enter)}</kbd></span><span class="askq">Ask<kbd>Q</kbd></span></div>`);
const scroll = chat.querySelector('.chat-scroll'), body = chat.querySelector('.chat-body'), reply = chat.querySelector('[data-reply]'), headMark = chat.querySelector('[data-hm]');
const item = (html, cls) => el(el(body, 'it'), cls, html);
const bubble = item(`<div class="msg-user">${PROMPT}</div>`, 'user');
const toolA = item(`<span class="tline">Read 4 files, edited a file, ran a command<span class="ds"><span class="add">+6</span><span class="del">−2</span></span>${ic(I.chev, 14)}</span>`, 'tight');
const bro = item(`<div class="card bro"><div class="bro-url">${ic(I.lock, 13)}staging.shop.example/login<span><i></i>its own browser</span></div><div class="bro-ok" data-ok></div>
  <div class="bro-f">Email<div data-mail></div></div><div class="bro-f">Password<div data-pass></div></div>
  <div class="bro-foot">${ic(I.key, 14)}<span><b>Filled by your password manager.</b> The agent never sees the password.</span></div></div>`);
const okRow = bro.querySelector('[data-ok]'), mail = bro.querySelector('[data-mail]'), pass = bro.querySelector('[data-pass]');
const signed = item(`<span class="tline"><span class="k">${ic(I.key, 14)}</span><span><b>Signed in to staging</b> with your password manager</span></span>`, 'tight');
const agent = item('The fix works on staging. Two release branches have the bug.', 'agent');
const ask = item(`<div class="card"><div class="q">Which branch should the PR target?</div><div class="opts">${opt(1, 'main', 'Recommended', 'first')}${opt(2, 'release/2.4')}${opt(3, 'Both, one PR each')}</div></div>`);
const pick = ask.querySelector('.opt.first');
const fold = item(`<div class="fold"><div class="fold-head"><i>${ic(I.ask, 14)}</i>Which branch should the PR target?${ic(I.chev, 14)}</div>
  <div class="fold-opt"><b>A</b><span class="opt-text"><span class="opt-label">main</span><span class="opt-desc">Recommended</span></span>${ic(I.check, 14)}</div></div>`);
const toolB = item(`<span class="tline">Ran a command${ic(I.chev, 14)}</span>`, 'tight');
const done = item(`<div class="card"><div class="sum">People land where they came from again. Checked on staging. <b>PR #212</b> targets main.</div>
  ${opt(1, 'Merge it', 'deploys to staging', 'first solo')}<div class="card-foot"><span class="archive">${ic(I.archive)}Archive<kbd>E</kbd></span><span class="linkchip">${ic(I.globe, 14)}Pull request #212${ic(I.out, 13)}</span></div></div>`);
const work = item('<span class="work"></span>', 'tight');
const cursor = el(td, 'cursor', '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M5 3l14 8-6.500 1.500L10 19z" fill="#09090b" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>');
const lid = el(td, 'lid', `${ic(I.laptop, 44)}<h3>Laptop closed</h3><p><i></i>Still running on your server${ic(I.server, 14)}</p><span class="work"></span>`);
const lidDot = lid.querySelector('i'), works = [work.firstChild, lid.querySelector('.work')];
const steps = el(stage, 'steps', STEPS.map((s, i) => `<button class="step" type="button" aria-label="Step ${i + 1} of 5: ${s[1]}"><span class="bar"><i></i></span><span class="n">0${i + 1}</span><span class="h">${s[1]}</span></button>`).join(''));
// A step is a button: the film goes on from that step (with reduced motion, it shows that step's still). The click stops here, so it does not
// pause the film too; after a mouse click the button lets go of the focus, so Space scrolls the page again and does not rewind.
[...steps.children].forEach((s, i) => s.addEventListener('click', e => { e.stopPropagation(); if (e.detail) s.blur(); STILL ? seek(STEPS[i][2]) : play(STEPS[i][0]); }));
const fade = el(stage, 'fade');

// An item coming in (k) and going out (out), both 0..1: its room opens, it fades and rises 4 px (the app's td-enter).
const show = (e, k, out = 0, ease = eo) => {
  const it = e.parentNode, v = ease(k) * (1 - ease(out));
  it.style.display = v > 0 ? '' : 'none';
  if (v <= 0) return;
  it.style.height = v < 1 ? e.offsetHeight * v + 'px' : '';
  it.style.opacity = v; e.style.transform = `translateY(${(1 - eo(k)) * 4}px)`;
};
const IN = 0.3, at = (t, a) => P(t, a, a + IN);
const set = (e, html) => { if (e._h !== html) e.innerHTML = e._h = html; };
// A point inside an element, in the window's own pixels (the window is scaled twice on its way to the screen)
const point = (e, fx, fy) => { const a = e.getBoundingClientRect(), b = td.getBoundingClientRect(), s = b.width / td.offsetWidth; return [(a.left - b.left + a.width * fx) / s, (a.top - b.top + a.height * fy) / s]; };

function render(t) {
  const sent = t >= SEND;
  // New task: the message is typed, Enter starts it
  const typedText = typed(PROMPT, t, TYPE, 40);
  set(txt, typedText); caret.style.opacity = typedText.length < PROMPT.length || Math.floor(t * 2) % 2 ? 1 : 0;
  css(send, { transform: `scale(${1 - 0.12 * P(t, SEND - 0.15, SEND - 0.05) * (1 - P(t, SEND - 0.05, SEND))})` });
  css(ns, { display: sent ? 'none' : '' }); css(chat, { display: sent ? '' : 'none' });

  // The sidebar: the task joins the list and its mark follows the task
  side.style.setProperty('--t', t); headMark.style.setProperty('--t', t);
  const m = t >= DONE ? 'done' : t >= FOLD ? 'working' : t >= ASK ? 'question' : 'working';
  set(mine.firstChild, `${mark(m)}<span>${TITLE}</span>`); set(headMark, mark(m));
  show(mine.firstChild, at(t, SEND)); set(count, sent ? '3' : '2');

  // The chat
  show(bubble, at(t, SEND + 0.05));
  show(toolA, at(t, 6));
  show(bro, at(t, BRO), at(t, SIGNED));
  const approved = t >= OK, mailText = typed(MAIL, t, MAIL0, 30), dots = '•'.repeat(clamp(Math.floor((t - PASS0) * 28), 0, 10));
  set(okRow, approved ? `${ic(I.check, 14)}Approved on your phone` : `${ic(I.finger, 14)}Asking your phone for the staging login…`);
  set(mail, mailText); set(pass, dots);
  mail.className = approved && t < PASS0 ? 'on' : ''; pass.className = t >= PASS0 && t < SIGNED ? 'on' : '';
  show(signed, at(t, SIGNED));
  show(agent, at(t, AGENT));
  show(ask, at(t, ASK), at(t, FOLD), t < FOLD ? eo : eio); // the card and its folded answer trade places at one pace
  css(pick, { transform: `scale(${1 - 0.015 * P(t, CLICK, CLICK + 0.08) * (1 - P(t, CLICK + 0.08, CLICK + 0.2))})` });
  show(fold, at(t, FOLD), 0, eio);
  show(toolB, at(t, PR));
  show(done, at(t, DONE));
  const w = WORK.filter(x => t >= x[0]).pop(), nx = WORK.find(x => x[0] > t), shimmer = `${100 - ((t / 1.6) % 1) * 200}% 0`;
  works.forEach(e => { set(e, w ? w[1] : ''); e.style.backgroundPosition = shimmer; });
  show(work, w && w[1] ? at(t, w[0]) : 0, nx && !nx[1] ? P(t, nx[0] - 0.2, nx[0]) : 0);
  set(reply, t >= DONE ? 'Reply to keep going' : 'Reply');
  // The chat stays at its newest line
  if (sent) body.style.transform = `translateY(${-Math.max(0, body.offsetHeight - scroll.clientHeight)}px)`;

  // The pointer picks "main"
  const ck = eio(P(t, CUR, CLICK - 0.15)), cv = P(t, CUR, CUR + 0.2) * (1 - P(t, CLICK + 0.05, FOLD)); // gone before the card folds away
  if (cv > 0) {
    const [x, y] = point(pick, 0.4, 0.55), x0 = td.offsetWidth * 0.82, y0 = td.offsetHeight * 0.96;
    css(cursor, { display: '', opacity: cv, transform: `translate(${lerp(x0, x, ck)}px,${lerp(y0, y, ck)}px) scale(${1 - 0.14 * P(t, CLICK - 0.05, CLICK + 0.05) * (1 - P(t, CLICK + 0.05, CLICK + 0.18))})` });
  } else css(cursor, { display: 'none' });

  // The lid comes down over everything and lifts again
  const closed = eio(P(t, LID0, LID0 + 0.5)) * (1 - eio(P(t, LID1, LID1 + 0.5)));
  css(lid, { display: closed > 0 ? '' : 'none', transform: `translateY(${(closed - 1) * 100}%)` }); td.style.background = closed >= 1 ? '#000' : '';
  lidDot.style.boxShadow = `0 0 0 ${3 + 2 * Math.sin(t * 4)}px rgb(74 222 128 / .16)`;

  // The steps
  [...steps.children].forEach((s, i) => {
    const a = STEPS[i][0], b = i < 4 ? STEPS[i + 1][0] : D - 0.4;
    const on = t >= a && (i === 4 || t < b);
    s.className = 'step' + (on ? ' on' : '');
    s.querySelector('i').style.width = (STILL && on ? 1 : P(t, a, b)) * 100 + '%'; // a still has no half-run bar
  });
  css(fade, { opacity: Math.max(1 - P(t, 0, 0.3), P(t, D - 0.4, D)) });
}
startStage(render, D);
// Reduced motion: no film, the finished task.
if (STILL && !new URLSearchParams(location.search).has('t')) seek(D - 2);
