// Shared by every page: the top bar (its line once the page scrolls, dark over dark parts of the page), the GitHub stars,
// the Copy buttons and the reveal of [data-in] parts.
(function () {
  var top = document.getElementById('top');
  if (top) {
    // The page's blocks, and the dark cards and phones inside light sections, each dark or light by its own background
    // (none of its own: the page's).
    var blocks = [].slice.call(document.querySelectorAll('main > *, body > footer, main .vs-card.bot-side, main .phone'));
    var dkOf = function (el) { var c = getComputedStyle(el).backgroundColor, m = c.match(/[\d.]+/g) || [], k = /^color/.test(c) ? 255 : 1; return m.length < 3 || m[3] < .5 ? null : (m[0] * .299 + m[1] * .587 + m[2] * .114) * k < 128; };
    var darks, pageDk, read = function () { pageDk = !!dkOf(document.body); darks = blocks.map(function (b) { var d = dkOf(b); return d === null ? pageDk : d; }); };
    read();
    // A page that starts dark has the bar's own place at its top dark too (site.css).
    var darkTop = blocks[0] && blocks[0].parentNode.tagName === 'MAIN' && darks[0];
    // Once per frame, reads before writes: a scroll event fires several times a frame while a finger or a trackpad
    // flings (Safari most), and every read of a rectangle after a write forces the page to lay out again.
    var onRaf = 0, lastY = scrollY, lastT = 0;
    var on = function (now) {
      onRaf = 0;
      // How fast the page scrolls (px per ms), for the length of the fade when the color changes.
      var speed = lastT && now > lastT ? Math.abs(scrollY - lastY) / (now - lastT) : 0;
      lastY = scrollY; lastT = now || 0;
      // Dark when what is behind the bar's middle is dark: the last block there (a card after its section), at least
      // half the bar wide.
      var mid = top.offsetHeight / 2, half = innerWidth / 2, dark = darkTop && scrollY < mid ? true : null;
      for (var i = blocks.length; dark === null && i--;) {
        var r = blocks[i].getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid && r.width >= half) dark = darks[i];
      }
      if (dark === null) dark = pageDk;
      var scrolled = scrollY > 4;
      if (scrolled !== top.classList.contains('scrolled')) top.classList.toggle('scrolled', scrolled);
      if (dark !== top.classList.contains('ondark')) {
        // About as long as the page takes to scroll the bar's height: 150 ms when slow, down to 40 ms when flung.
        top.style.setProperty('--fade', Math.round(Math.max(40, Math.min(150, speed ? 2 * mid / speed : 150))) + 'ms');
        top.classList.toggle('ondark', dark);
      }
    };
    addEventListener('scroll', function () { if (!onRaf) onRaf = requestAnimationFrame(on); }, { passive: true }); on();
    // The colors follow the system's light or dark theme.
    var scheme = matchMedia('(prefers-color-scheme: dark)');
    if (scheme.addEventListener) scheme.addEventListener('change', function () { read(); on(); });
    // Phones: the links move into a menu behind a button (built here, so every page gets it).
    var nav = top.querySelector('nav'), wrap = top.querySelector('.wrap');
    if (nav && wrap) {
      var gh = top.querySelector('.gh');
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'burger'; btn.setAttribute('aria-label', 'Menu'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'menu');
      btn.innerHTML = '<i></i><i></i><i></i>';
      var menu = document.createElement('div');
      menu.className = 'menu'; menu.id = 'menu';
      nav.querySelectorAll('a').forEach(function (a) { menu.appendChild(a.cloneNode(true)); });
      if (gh) { var g = document.createElement('a'); g.href = gh.href; g.textContent = 'GitHub'; menu.appendChild(g); }
      wrap.appendChild(btn); top.appendChild(menu);
      var set = function (open) { top.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
      btn.addEventListener('click', function () { set(!top.classList.contains('open')); });
      menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
      addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
      addEventListener('resize', function () { if (innerWidth > 900) set(false); });
    }
  }
  // The star count comes from stars.json, which the site's deploy writes (no request from your browser to GitHub).
  var stars = document.querySelectorAll('[data-stars]');
  if (stars.length) fetch('stars.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !(j.stars > 0)) return;
    var n = j.stars >= 1000 ? (j.stars / 1000).toFixed(j.stars >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(j.stars);
    stars.forEach(function (s) { s.textContent = n; s.hidden = false; });
  }).catch(function () {});
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = document.querySelector(b.dataset.copy).textContent;
      navigator.clipboard.writeText(text).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); },
        function () { b.textContent = /Mac/.test(navigator.platform) ? 'Press ⌘C' : 'Press Ctrl+C'; });
    });
  });
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-in]').forEach(function (el) { el.classList.add('pre'); io.observe(el); });
  }
})();

// Help bubble bottom right: the support Bot. It answers from Taskdesk's public docs through help.taskdesk.dev (the
// Worker in help/, Claude Haiku), and hands over to a person by email. The conversation stays in this tab only
// (sessionStorage); nothing is stored on the server (privacy.html#support-chat).
(function () {
  var MAIL = 'support@taskdesk.dev'; // private-scan: allow the public support address
  var API = window.TASKDESK_HELP_API || 'https://help.taskdesk.dev/v1/chat';
  var FACE = '<svg viewBox="14 14 152 152" aria-hidden="true"><circle cx="90" cy="94" r="58" fill="#a7f3d0"/><circle cx="90" cy="94" r="58" fill="none" class="sl" stroke-width="13" stroke-linecap="round" stroke-dasharray="252.48 111.95" transform="rotate(-112 90 94)"/><g class="eo"><circle cx="81" cy="90" r="7.5" class="fk"/><circle cx="115" cy="90" r="7.5" class="fk"/></g><g class="ec"><path d="M72.38 89q8.62 7.88 17.25 0" class="sk" fill="none" stroke-width="4.95" stroke-linecap="round"/><path d="M106.38 89q8.62 7.88 17.25 0" class="sk" fill="none" stroke-width="4.95" stroke-linecap="round"/></g><path d="M91.5 115q6.5 6.5 13 0" class="sk" fill="none" stroke-width="4" stroke-linecap="round"/><path d="M38 88A52 52 0 0 1 142 88" class="sl" fill="none" stroke-width="7" stroke-linecap="round" transform="translate(0 -14)"/><rect x="136" y="68" width="16" height="30" rx="8" class="fp sl" stroke-width="5"/><circle cx="36.61" cy="71.34" r="12.5" class="halo" fill="none" stroke="#4ade80" stroke-width="3"/><circle cx="36.61" cy="71.34" r="12.5" class="live"/><g class="zz"><path d="M150 46h11l-11 11h11 M165 31h8l-8 8h8" class="sl" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g><g class="act"><g transform="translate(116 114) scale(1.2)"><g class="ko"><path d="M7 15H57V27A5 5 0 0 0 57 37V49H7V37A5 5 0 0 0 7 27Z" class="fp sl" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 19V45" class="sk" fill="none" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 27H31M15 37H26" class="sk" fill="none" stroke-width="3.59" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M7 15H57V27A5 5 0 0 0 57 37V49H7V37A5 5 0 0 0 7 27Z" class="fp sl" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 19V45" class="sk" fill="none" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 27H31M15 37H26" class="sk" fill="none" stroke-width="3.59" stroke-linecap="round" stroke-linejoin="round"/></g></g></svg>';
  var wrap = document.createElement('div');
  wrap.className = 'helpbot';
  wrap.innerHTML =
    '<div class="hb-card" role="dialog" aria-label="Help" hidden>' +
      '<button type="button" class="hb-x" aria-label="Close (Esc)" title="Close (Esc)">×</button>' +
      '<div class="hb-head"><span class="hb-face bot">' + FACE + '</span><div><b>Support Bot</b><span>Answers from the Taskdesk docs</span></div></div>' +
      '<div class="hb-log" aria-live="polite"></div>' +
      '<form class="hb-ask"><textarea rows="1" maxlength="2000" placeholder="Ask about Taskdesk…" aria-label="Your question"></textarea>' +
        '<button type="submit" class="hb-send" aria-label="Send (Enter)" title="Send (Enter)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>' +
      '<div class="hb-foot"><a class="hb-mail" href="#">Email a person</a><span>·</span><button type="button" class="hb-new">New chat</button></div>' +
    '</div>' +
    '<button type="button" class="hb-dot" aria-label="Need help?" aria-expanded="false"><span class="hb-face bot">' + FACE + '</span></button>';
  document.body.appendChild(wrap);
  var hero = document.getElementById('hero') || document.querySelector('.phero');
  if (hero && 'IntersectionObserver' in window && matchMedia('(max-width: 640px)').matches) {
    new IntersectionObserver(function (es) { wrap.classList.toggle('away', es[0].intersectionRatio > 0.25); }, { threshold: [0, 0.25, 0.5] }).observe(hero);
  }
  var card = wrap.querySelector('.hb-card'), dot = wrap.querySelector('.hb-dot'), log = wrap.querySelector('.hb-log');
  var form = wrap.querySelector('.hb-ask'), box = form.querySelector('textarea'), send = form.querySelector('.hb-send');
  var mail = wrap.querySelector('.hb-mail');
  var HELLO = 'Hey! I am the Taskdesk support Bot. Ask me anything about installing, setting up or using Taskdesk. I answer from the public docs; for anything else a person answers by email.';
  var msgs = [], busy = false;
  try { msgs = JSON.parse(sessionStorage.getItem('hb-chat') || '[]'); } catch (e) {}

  function save() { try { sessionStorage.setItem('hb-chat', JSON.stringify(msgs.slice(-20))); } catch (e) {} }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // A small, safe markdown: paragraphs, lists, `code`, **bold**, [links](https://…). Everything else stays text.
  function inline(s) {
    var parts = s.split(/(`[^`\n]+`)/g);
    return parts.map(function (p) {
      if (/^`[^`]+`$/.test(p)) return '<code>' + esc(p.slice(1, -1)) + '</code>';
      return esc(p)
        .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
        .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        .replace(/(^|[\s(])(https:\/\/[^\s)<]+[^\s)<.,;:])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    }).join('');
  }
  function md(text) {
    var out = [], list = null;
    text.split('\n').forEach(function (line) {
      var m = line.match(/^\s*(?:(\d+)[.)]|[-*•])\s+(.*)/);
      if (m) {
        var kind = m[1] ? 'ol' : 'ul';
        if (!list || list.kind !== kind) { list = { kind: kind, items: [] }; out.push(list); }
        list.items.push(m[2]);
        return;
      }
      if (!line.trim()) { list = null; out.push(null); return; }
      if (list && /^\s{2,}/.test(line)) { list.items[list.items.length - 1] += ' ' + line.trim(); return; }
      list = null;
      var last = out[out.length - 1];
      if (typeof last === 'string') out[out.length - 1] = last + '<br>' + inline(line.replace(/^#+\s*/, ''));
      else out.push(inline(line.replace(/^#+\s*/, '')));
    });
    return out.filter(Boolean).map(function (b) {
      if (typeof b === 'string') return '<p>' + b + '</p>';
      return '<' + b.kind + '>' + b.items.map(function (i) { return '<li>' + inline(i) + '</li>'; }).join('') + '</' + b.kind + '>';
    }).join('');
  }
  function bubble(m) {
    var el = document.createElement('div');
    el.className = 'hb-m ' + (m.role === 'user' ? 'me' : 'bot');
    if (m.role === 'user') el.textContent = m.content;
    else {
      el.innerHTML = md(m.content || '') + (m.sources && m.sources.length && m.content ? '<div class="hb-src">' + m.sources.map(function (s) {
        return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title.replace(/\.md\b/, '')) + '</a>';
      }).join('') + '</div>' : '');
      if (m.note) el.insertAdjacentHTML('beforeend', '<p class="hb-note">' + m.note + '</p>');
    }
    return el;
  }
  function render() {
    log.innerHTML = '';
    log.appendChild(bubble({ role: 'assistant', content: HELLO }));
    msgs.forEach(function (m) { log.appendChild(bubble(m)); });
    if (busy && msgs.length && !msgs[msgs.length - 1].content) log.lastChild.innerHTML = '<span class="hb-typing"><i></i><i></i><i></i></span>';
    log.scrollTop = log.scrollHeight;
    mailLink();
  }
  function mailLink() {
    var t = msgs.filter(function (m) { return m.content; }).map(function (m) { return (m.role === 'user' ? 'Me: ' : 'Support Bot: ') + m.content; }).join('\n\n');
    var body = t ? 'Hi,\n\n\n\n---\nMy chat with the support Bot on taskdesk.dev:\n\n' + t.slice(-1500) : '';
    mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Taskdesk question') + (body ? '&body=' + encodeURIComponent(body) : '');
  }
  function fail(m, note) { m.content = ''; m.note = note; }
  var OFFLINE = 'I cannot answer right now. A person answers by email: <a href="mailto:' + MAIL + '">' + MAIL + '</a>, or open an issue on <a href="https://github.com/taskdeskdev/taskdesk/issues" target="_blank" rel="noopener">GitHub</a>.';

  function ask(q) {
    if (busy || !q.trim()) return;
    busy = true; send.disabled = true;
    msgs.push({ role: 'user', content: q.trim() });
    var m = { role: 'assistant', content: '' };
    msgs.push(m);
    render();
    var history = msgs.slice(0, -1).filter(function (x) { return x.content; }).slice(-12).map(function (x) { return { role: x.role, content: x.content }; });
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history }) })
      .then(function (r) {
        if (r.status === 429) return r.json().then(function (j) {
          fail(m, j.limit === 'total' ? 'Lots of questions today, so I am taking a break. ' + OFFLINE : 'That is a lot of questions in a short time. Try again in a minute, or write to <a href="mailto:' + MAIL + '">' + MAIL + '</a>.');
        });
        if (!r.ok || !r.body) { fail(m, OFFLINE); return; }
        var reader = r.body.getReader(), dec = new TextDecoder(), buf = '';
        function pump() {
          return reader.read().then(function (x) {
            if (x.done) return;
            buf += dec.decode(x.value, { stream: true });
            var lines = buf.split('\n'); buf = lines.pop();
            lines.forEach(function (l) {
              if (!l) return;
              var o; try { o = JSON.parse(l); } catch (e) { return; }
              if (o.sources) m.sources = o.sources;
              if (o.t) m.content += o.t;
              if (o.error) { if (!m.content) fail(m, OFFLINE); else m.note = 'The answer stopped halfway. Ask again, or write to <a href="mailto:' + MAIL + '">' + MAIL + '</a>.'; }
            });
            render();
            return pump();
          });
        }
        return pump();
      })
      .catch(function () { if (!m.content) fail(m, OFFLINE); })
      .then(function () {
        if (!m.content && !m.note) fail(m, OFFLINE);
        // A failed answer is not sent along with the next question.
        busy = false; send.disabled = false; save(); render(); box.focus();
      });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); var q = box.value; box.value = ''; grow(); ask(q); });
  box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  function grow() { box.style.height = 'auto'; var h = box.scrollHeight; box.style.height = Math.min(h, 120) + 'px'; box.style.overflowY = h > 120 ? 'auto' : 'hidden'; }
  box.addEventListener('input', grow);
  wrap.querySelector('.hb-new').addEventListener('click', function () { if (busy) return; msgs = []; save(); render(); box.focus(); });

  function set(open) {
    card.hidden = !open; dot.setAttribute('aria-expanded', open); wrap.classList.toggle('open', open);
    try { sessionStorage.setItem('hb-seen', '1'); } catch (e) {}
    if (open) { render(); setTimeout(function () { box.focus(); }, 30); }
  }
  dot.addEventListener('click', function () { set(card.hidden); });
  wrap.querySelector('.hb-x').addEventListener('click', function () { set(false); dot.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) set(false); });
  // A one-time nudge per visit, after a while.
  var seen = false; try { seen = sessionStorage.getItem('hb-seen'); } catch (e) {}
  if (!seen) setTimeout(function () { if (card.hidden) wrap.classList.add('nudge'); setTimeout(function () { wrap.classList.remove('nudge'); }, 6000); }, 9000);
})();

// Downloads: one button for the visitor's own platform (Mac, Windows, Linux, iPhone or Android), the Stable/Beta
// choice for the desktop app, and one link with the other platforms' icons to the downloads page. [data-os-group]
// orders its [data-os] children (the desktop cards on the downloads page) with the visitor's system first.
// Two channels to start on: Stable (the default; the release `desktop`) and Beta (the pointer release `desktop-beta`,
// which carries the beta build's files under the same names). An app installed from the Beta files stays on beta by
// itself; Edge is a switch in the app (Settings › Care › Channel), not a download. The choice is kept per visitor
// (localStorage) and can come in the address (?channel=beta). [data-ch-cmd] shows the server install line for it.
(function () {
  var BASE = 'https://github.com/taskdeskdev/taskdesk/releases/download/';
  var CH = 'stable';
  try { CH = localStorage.getItem('td-channel') === 'beta' ? 'beta' : 'stable'; } catch (e) {}
  var q = /[?&]channel=(stable|beta)\b/.exec(location.search);
  if (q) CH = q[1];
  var ALL = 'download.html';
  // The Mac app comes in one build per chip: Apple silicon (M1 and newer) and Intel (Taskdesk-arm64.dmg,
  // Taskdesk-x64.dmg; Taskdesk.dmg is only the Apple silicon one, kept for old links). Browsers rarely say the chip
  // (Safari says Intel on every Mac), so Apple silicon is the default, every Mac since 2020; Chrome and Edge tell
  // (below) and an Intel Mac then gets its own build. The button does not name the chip: the other build is on the
  // downloads page, an Intel app on Apple silicon updates itself into the Apple silicon one, and the Apple silicon
  // disk image tells an Intel Mac where its build is.
  var MAC_SPLIT = true, MAC_ARM = true;
  // Safari and Firefox say "Intel" on every Mac: there the Mac button gets a small "Mac with Intel" link under it.
  var CHIP_KNOWN = !!(navigator.userAgentData && navigator.userAgentData.getHighEntropyValues);
  function links() {
    var R = BASE + (CH === 'beta' ? 'desktop-beta/' : 'desktop/');
    var dmg = !MAC_SPLIT ? 'Taskdesk.dmg' : MAC_ARM ? 'Taskdesk-arm64.dmg' : 'Taskdesk-x64.dmg';
    return {
      mac: { logo: 'apple', label: 'Download for Mac', short: 'Download', href: R + dmg, intel: MAC_SPLIT && MAC_ARM && !CHIP_KNOWN ? R + 'Taskdesk-x64.dmg' : '', desktop: true },
      windows: { logo: 'windows', label: 'Download for Windows', short: 'Download', href: R + 'TaskdeskSetup.exe', desktop: true },
      // Linux: the AppImage (it updates itself on its channel); .deb, .rpm, apt and dnf are on the downloads page.
      linux: { logo: 'linux', label: 'Download for Linux', short: 'Download', href: R + 'Taskdesk-x86_64.AppImage', desktop: true },
      // iPhone: the App Store on stable, the public TestFlight on beta.
      iphone: CH === 'beta' ? { logo: 'apple', label: 'Get the iPhone beta', short: 'Get the beta', href: 'https://testflight.apple.com/join/5MjGPRa6' }
        : { logo: 'apple', label: 'Download on the App Store', short: 'App Store', href: 'https://apps.apple.com/app/id6838464799' },
      // Android: no public download until Google Play is live (testers go on the Play internal track).
      android: { logo: 'android', label: 'Android app coming soon' }
    };
  }
  var ua = navigator.userAgent || '', pf = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  var mine = /Android/i.test(ua) ? 'android'
    : /iPhone|iPad|iPod/i.test(ua) || (/Mac/.test(pf) && navigator.maxTouchPoints > 1) ? 'iphone'
    : /Win/i.test(pf + ua) ? 'windows' : /Mac/i.test(pf + ua) ? 'mac' : /Linux|X11|CrOS/i.test(pf + ua) ? 'linux' : null;
  // The other platforms' icons on the "other platforms" link (Apple once, for Mac and iPhone).
  var ICONS = ['apple', 'windows', 'linux', 'android'];
  // logos.svg sits next to site.js, so pages in a folder (docs/, compare/) find it too.
  var LOGOS = (document.currentScript && document.currentScript.src || 'site.js').replace(/site\.js(\?.*)?$/, 'logos.svg');
  function icon(l) { return '<svg aria-hidden="true"><use href="' + LOGOS + '#' + l + '"/></svg>'; }
  function chooser() {
    return '<div class="dl-ch" role="group" aria-label="Release channel">' + ['stable', 'beta'].map(function (c) {
      return '<button type="button" data-ch="' + c + '" aria-pressed="' + (c === CH) + '"' + (c === 'beta' ? ' title="Each release a few days early. Switch any time in the app: Settings › Care › Channel."' : '') + '>' + (c === 'beta' ? 'Beta' : 'Stable') + '</button>';
    }).join('') + '</div>';
  }
  function render() {
    var OS = links();
    [].forEach.call(document.querySelectorAll('[data-ch-cmd]'), function (el) {
      el.textContent = el.getAttribute('data-ch-cmd').replace('| sudo bash', CH === 'beta' ? '| sudo env TASKDESK_UPDATE_CHANNEL=beta bash' : '| sudo bash');
    });
    var o = mine && OS[mine];
    var label = o ? o.label : '';
    // [data-dl-btn] (the home page's hero) and the top bar's main button on every page: only the button, for this
    // platform; the bar's says just "Download" with the platform's icon. Without a download here (Android, unknown)
    // they stay links to the guide.
    [].forEach.call(document.querySelectorAll('[data-dl-btn], header.top a.btn-primary'), function (el) {
      if (!o || !o.href) return;
      el.href = o.href;
      el.innerHTML = icon(o.logo) + '<span>' + (el.closest('header') ? o.short : label) + '</span>';
      el.classList.add('has-dl');
      el.removeAttribute('aria-current');
    });
    var main = !o ? '<a class="dl-btn" href="' + ALL + '"><span>Download Taskdesk</span></a>'
      : o.href ? '<a class="dl-btn has-dl" href="' + o.href + '">' + icon(o.logo) + '<span>' + label + '</span></a>'
      : '<span class="dl-btn soon" aria-disabled="true">' + icon(o.logo) + '<span>' + o.label + '</span></span>';
    var others = ICONS.filter(function (l) { return !o || l !== o.logo || (mine === 'mac' || mine === 'iphone'); });
    var other = '<a class="dl-other" href="' + ALL + '"><span class="dl-icons">' + others.map(icon).join('') + '</span>' + (o ? 'Other platforms' : 'All platforms') + '</a>';
    var alt = o && o.intel ? '<a class="dl-alt" href="' + o.intel + '">Download for Mac with Intel</a>' : '';
    var html = '<div class="dl-line">' + main + (o && o.desktop ? chooser() : '') + '</div>' + alt + other;
    // The hero's small print gets the same link.
    [].forEach.call(document.querySelectorAll('[data-dl-alt]'), function (el) {
      el.innerHTML = o && o.intel ? ' · <a href="' + o.intel + '">Mac with Intel</a>' : '';
    });
    [].forEach.call(document.querySelectorAll('[data-dl]'), function (el) { el.innerHTML = html; });
    document.dispatchEvent(new Event('td:dl'));
  }
  render();
  // Chrome and Edge name the chip on request: an Intel Mac then gets the Intel build.
  var uad = navigator.userAgentData;
  if (MAC_SPLIT && mine === 'mac' && uad && uad.getHighEntropyValues) {
    uad.getHighEntropyValues(['architecture']).then(function (v) {
      if (v && v.architecture === 'x86') { MAC_ARM = false; render(); }
    }, function () {});
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ch]');
    if (!b) return;
    CH = b.getAttribute('data-ch');
    try { localStorage.setItem('td-channel', CH); } catch (e2) {}
    render();
    var again = document.querySelector('[data-ch="' + CH + '"]');
    if (again) again.focus();
  });
  var desk = mine === 'mac' || mine === 'windows' || mine === 'linux' ? mine : null;
  if (!desk) return;
  [].forEach.call(document.querySelectorAll('[data-os-group]'), function (g) {
    var items = [].slice.call(g.children).filter(function (i) { return i.hasAttribute('data-os'); });
    var me = items.filter(function (i) { return i.getAttribute('data-os') === desk; })[0];
    if (!me) return;
    g.insertBefore(me, g.firstChild); g.classList.add('has-mine');
    items.forEach(function (i) { i.classList.toggle('mine', i === me); i.classList.toggle('other', i !== me); });
  });
})();

// Download buttons that come on screen while the page scrolls (the home page's closing section) pulse once. The top
// bar keeps its own button and stays as it is.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let seen = new WeakSet(); // a button already on screen when the page opens does not pulse
  const io = new IntersectionObserver(es => es.forEach(e => {
    const first = !seen.has(e.target); seen.add(e.target);
    if (e.isIntersecting && !first) { e.target.classList.remove('attn'); void e.target.offsetWidth; e.target.classList.add('attn'); }
  }), { rootMargin: '-64px 0px 0px 0px', threshold: .6 });
  const watch = () => { io.disconnect(); seen = new WeakSet(); document.querySelectorAll('main a.dl-btn').forEach(b => io.observe(b)); };
  watch();
  // site.js draws the download boxes again when the channel changes: the buttons are new elements then.
  document.addEventListener('td:dl', watch);
})();

// A link to a folded section (#ssh on the Get started page, old "Your server" links) opens it.
(function () {
  function open() {
    var el = location.hash && document.getElementById(location.hash.slice(1));
    var d = el && (el.tagName === 'DETAILS' ? el : el.closest && el.closest('details'));
    if (d) { d.open = true; el.scrollIntoView(); }
  }
  open(); window.addEventListener('hashchange', open);
})();

// Logo rows: the rows a strip needs anyway are filled evenly (no last row of one logo): the narrowest width that still
// takes that many rows gives the breaks. In a .logo-strip the logos then grow to close each row (.even in site.css), the
// small .pm-logos keep the width of their text. One row stays as it is.
(() => {
  const strips = [...document.querySelectorAll('.logo-strip, .pm-logos')]; if (!strips.length) return;
  const lay = s => {
    s.querySelectorAll('.lg-br').forEach(b => b.remove()); s.classList.remove('even');
    const items = [...s.children], gap = parseFloat(getComputedStyle(s).columnGap) || 0, W = parseFloat(getComputedStyle(s).width); // not clientWidth: rounded, a row could then fit here and not on the page
    const w = items.map(i => i.getBoundingClientRect().width);
    const rows = C => { const br = []; let x = 0; w.forEach((v, i) => { if (x && x + gap + v > C) { br.push(i); x = 0; } x += (x ? gap : 0) + v; }); return br; };
    const n = rows(W).length; if (!n) return;
    let lo = Math.max(...w), hi = W; while (hi - lo > 1) { const m = (lo + hi) / 2; rows(m).length > n ? lo = m : hi = m; }
    rows(hi).forEach(i => { const b = document.createElement('i'); b.className = 'lg-br'; b.setAttribute('aria-hidden', 'true'); items[i].before(b); });
    if (s.classList.contains('logo-strip')) s.classList.add('even');
  };
  const all = () => strips.forEach(lay);
  let lastW = innerWidth;
  all(); addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; all(); } }); document.fonts && document.fonts.ready.then(all);
})();

// Links within the page glide to their section; a reload or Back lands on the spot at once (see site.css, html).
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const to = a.hash.length > 1 && document.getElementById(decodeURIComponent(a.hash.slice(1)));
  if (!to || to.closest('details:not([open])')) return; // a folded section: the hash opens it (above)
  e.preventDefault();
  history.pushState(null, '', a.hash);
  to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
