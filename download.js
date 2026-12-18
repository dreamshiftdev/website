// The download page: every way to get Dreamshift in one place. Stable files live on the release `desktop` (fixed links);
// beta files on the build the pointer release `desktop-beta` names (GitHub's public API). The channel colours the page.
// mobile.html loads it too for its download rows and store badges: it has no channel picker, terminal or server box,
// so every element below may be missing.
(function () {
  var REPO = 'https://github.com/dreamshiftdev/dreamshift/releases';
  var API = 'https://api.github.com/repos/dreamshiftdev/dreamshift/releases/tags/';
  var ua = navigator.userAgent || '', pf = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  var touch = navigator.maxTouchPoints > 1;
  var os = /iPhone|iPad|iPod/i.test(ua) || (/Mac/.test(pf) && touch) ? 'ios' : /Android/i.test(ua) ? 'android'
    : /Win/i.test(pf + ua) ? 'windows' : /Mac/i.test(pf + ua) ? 'mac' : /Linux|X11|CrOS/i.test(pf + ua) ? 'linux' : '';
  var arm = /aarch64|arm64|armv8/i.test(ua + ' ' + pf);
  var chan = 'stable', info = {};

  if (os) {
    var sec = document.querySelector('.dl-os[data-os="' + os + '"]');
    if (sec) { sec.classList.add('me'); var card = sec.closest('.dl-card'); if (card) card.classList.add('me'); }
  }
  // On a phone the phone apps come first, above the computer.
  if (os === 'ios' || os === 'android') {
    var mob = document.querySelector('.dl-card[data-card="mobile"]');
    if (mob) mob.parentNode.insertBefore(mob, mob.parentNode.firstElementChild);
  }

  function cmds() {
    var b = chan === 'beta';
    return {
      mac: ['curl -fsSL https://dreamshift.dev/app.sh | ' + (b ? 'TASKDESK_CHANNEL=beta ' : '') + 'sh', 'Installs the app into Applications and opens it.'],
      linux: ['curl -fsSL https://dreamshift.dev/app.sh | ' + (b ? 'TASKDESK_CHANNEL=beta ' : '') + 'sh', 'Uses apt or dnf when it can (asks for your password), else the AppImage.'],
      windows: [(b ? "$env:TASKDESK_CHANNEL='beta'; " : '') + 'irm https://dreamshift.dev/app.ps1 | iex', 'In PowerShell. Installs the app and opens it.', 1],
      server: ['curl -fsSL https://dreamshift.dev/install.sh | sudo ' + (b ? 'TASKDESK_UPDATE_CHANNEL=beta ' : '') + 'bash']
    };
  }
  var tab = os === 'windows' ? 'windows' : os === 'linux' ? 'linux' : 'mac';
  var code = document.querySelector('[data-cmd]');
  function showCmd() {
    var c = cmds()[tab];
    document.querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-t') === tab)); });
    if (code) { code.textContent = c[0]; code.classList.toggle('ps', !!c[2]); }
    var cn = document.querySelector('[data-cmd-note]');
    if (cn) cn.innerHTML = c[1];
  }
  function ago(t) {
    var m = Math.round((Date.now() - Date.parse(t)) / 60000);
    if (m < 60) return m <= 1 ? 'a minute ago' : m + ' minutes ago';
    var h = Math.round(m / 60); if (h < 48) return h === 1 ? 'an hour ago' : h + ' hours ago';
    return Math.round(h / 24) + ' days ago';
  }
  function apply() {
    var i = info[chan], base = REPO + '/download/' + (chan === 'beta' && i ? i.tag : 'desktop') + '/';
    document.body.classList.toggle('beta', chan === 'beta');
    document.querySelectorAll('.badge.tf').forEach(function (a) { a.hidden = chan !== 'beta'; });
    document.querySelectorAll('[data-file]').forEach(function (a) {
      a.href = base + (arm && a.getAttribute('data-arm') ? a.getAttribute('data-arm') : a.getAttribute('data-file'));
    });
    // Phones have no files here: the store link flips with the channel (App Store for stable, TestFlight for beta).
    document.querySelectorAll('[data-store]').forEach(function (a) {
      a.href = a.getAttribute(chan === 'beta' ? 'data-beta-store' : 'data-store');
      a.hidden = chan === 'beta';
    });
    var rel = REPO + '/tag/' + (i ? i.tag : 'desktop');
    // The files sit on the desktop app's own build (desktop-v0.4.130: app 0.4.0, build 130), which can be older than
    // the Dreamshift release it belongs to (v0.4.1): the link names the build, the version note opens the release itself.
    var build = i && /\.(\d+)$/.exec(i.tag);
    document.querySelectorAll('[data-rel]').forEach(function (a) { a.href = rel; a.textContent = 'All files and checksums' + (build ? ' (desktop app, build ' + build[1] + ')' : ''); });
    var note = document.querySelector('[data-chan-note]');
    var relTag = i && (i.releaseTag || (/^v\d+\.\d+\.\d+/.test(i.ver) ? i.ver : ''));
    if (note) note.href = relTag ? REPO + '/tag/' + relTag : rel;
    if (note) note.textContent = !i ? '' : (i.ver ? i.ver + ' · ' : '') + (chan === 'beta' && !i.releaseTag ? 'built ' : 'released ') + ago(i.at) + ' ↗';
    showCmd();
    var srv = document.querySelector('[data-server-cmd]');
    if (srv) srv.textContent = cmds().server[0];
  }
  function load(ch) {
    if (info[ch] !== undefined) return;
    info[ch] = null;
    fetch(API + 'desktop-' + ch).then(function (r) { return r.json(); }).then(function (j) {
      var m = /(desktop-v[\d.]+)/.exec(j.body || ''), v = /\((?:Taskdesk|Dreamshift) (v[^)\s]+)\)/.exec(j.body || '');
      if (!m) throw new Error('no pointer');
      // Beta release notes and desktop installers have separate tags. Older pointers use "(Taskdesk v…)".
      var beta = ch === 'beta' && /\bv\d+\.\d+\.\d+-beta\.\d+\b/.exec(j.body || '');
      var releaseTag = beta ? beta[0] : '';
      return fetch(API + (releaseTag || m[1])).then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (b) {
        info[ch] = { tag: m[1], releaseTag: releaseTag, ver: releaseTag || (v ? v[1] : ''), at: b.published_at || j.published_at };
        if (chan === ch) apply();
      });
    }).catch(function () {
      if (ch === 'beta' && chan === 'beta') { chan = 'stable'; pick('stable'); var n = document.querySelector('[data-chan-note]'); if (n) n.textContent = 'Beta is not reachable right now.'; }
    });
  }
  function pick(ch) {
    chan = ch;
    document.querySelectorAll('[data-chan]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-chan') === ch)); });
    if (history.replaceState && document.querySelector('[data-chan]')) history.replaceState(null, '', (ch === 'beta' ? '?channel=beta' : location.pathname) + location.hash); // keep #mac, #android … so the page still scrolls there
    load(ch); apply();
  }
  // The choice is the visitor's (localStorage td-channel, the same key as site.js): it holds on every page with the
  // switch (Get started, the home page) until it is changed again.
  function keep(ch) { try { localStorage.setItem('td-channel', ch); } catch (e) {} }
  document.querySelectorAll('[data-chan]').forEach(function (b) { b.addEventListener('click', function () { var c = b.getAttribute('data-chan'); keep(c); pick(c); }); });
  document.querySelectorAll('[data-t]').forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-t'); showCmd(); }); });
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.parentNode.querySelector('code').textContent).then(function () {
        btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
      });
    });
  });
  // The "?" next to the Mac files: hover or focus shows the tip, a tap keeps it open.
  document.querySelectorAll('.dl-q').forEach(function (q) {
    var help = q.parentNode, tip = help.querySelector('.dl-tip');
    // The tip hangs to the left of the "?"; where the "?" wraps to the start of a narrow line
    // that runs off the screen, so it is moved back inside the page (12 px from each edge).
    function place() {
      tip.style.right = '';
      var r = tip.getBoundingClientRect(), w = document.documentElement.clientWidth, pad = 12, shift = 0;
      if (r.left < pad) shift = pad - r.left; else if (r.right > w - pad) shift = w - pad - r.right;
      if (shift) tip.style.right = (parseFloat(getComputedStyle(tip).right) - shift) + 'px';
    }
    help.addEventListener('mouseenter', place);
    q.addEventListener('focus', place);
    q.addEventListener('click', function (e) { e.stopPropagation(); var on = !help.classList.contains('open'); if (on) place(); help.classList.toggle('open', on); q.setAttribute('aria-expanded', on); });
    document.addEventListener('click', function (e) { if (!help.contains(e.target)) { help.classList.remove('open'); q.setAttribute('aria-expanded', false); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { help.classList.remove('open'); q.setAttribute('aria-expanded', false); } });
  });
  // The address wins (?channel=beta or stable), else the visitor's last choice on a page with the switch. The apps page
  // (no switch) always opens on stable.
  var q = /[?&]channel=(stable|beta)\b/.exec(location.search), saved = '';
  try { saved = localStorage.getItem('td-channel'); } catch (e) {}
  pick(q ? q[1] : document.querySelector('[data-chan]') && saved === 'beta' ? 'beta' : 'stable');
})();
