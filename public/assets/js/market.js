/* ============================================================
   FANFOLD — shared module (window.Market)
   Helpers, lookups, the shortlist and brief stores, the pricing
   engine, theme, toasts, overlays, rails, the polaroid renderer
   and the site chrome (header, menu, shortlist drawer, footer,
   WhatsApp bubble). Loaded after config.js and data.js.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG || {};
  var DATA = window.DATA || {};
  var KEYS = CFG.storageKeys || {};
  var LIM = CFG.limits || {};
  var FEES = CFG.fees || {};

  /* ---------------- tiny helpers ---------------- */
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null || raw === undefined || raw === '') return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (err) { return fallback; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (err) { return false; }
  }
  function remove(key) { try { window.localStorage.removeItem(key); } catch (err) { /* private mode */ } }
  function pad(n) { return String(n).padStart(2, '0'); }
  function num(n) {
    var v = Math.round(Number(n) || 0);
    try { return v.toLocaleString(CFG.numberLocale || 'en-IN'); } catch (err) { return String(v); }
  }
  function money(n) { return (CFG.currency || '৳') + num(n); }
  /** 24500 → "24.5K", 1250000 → "1.25M" */
  function compact(n) {
    n = Number(n) || 0;
    if (n >= 1000000) return trim(n / 1000000, n >= 10000000 ? 1 : 2) + 'M';
    if (n >= 1000) return trim(n / 1000, n >= 100000 ? 0 : 1) + 'K';
    return String(Math.round(n));
  }
  function trim(v, d) { return String(Number(v.toFixed(d))); }
  function ref() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    var d = new Date();
    return (CFG.refPrefix || 'IM') + '-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + s;
  }
  function waUrl(message, number) {
    var n = String(number || CFG.whatsappNumber || '').replace(/\D/g, '');
    return 'https://wa.me/' + n + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  function photo(id, width, height) {
    if (!id) return '/assets/img/fallback.svg';
    if (/^https?:|^\//.test(id)) return id;
    return 'https://images.unsplash.com/' + id + '?w=' + (width || 800) + (height ? '&h=' + height : '') + '&q=80&auto=format&fit=crop';
  }
  function shot(key, width, height) {
    var p = (DATA.photos || {})[key];
    return p ? { src: photo(p.id, width, height), alt: p.alt } : { src: '/assets/img/fallback.svg', alt: '' };
  }
  function param(name) { try { return new URLSearchParams(window.location.search).get(name); } catch (err) { return null; } }
  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') { try { window.lucide.createIcons(); } catch (err) { /* ignore */ } }
  }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function clip(s, max) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > max ? s.slice(0, max - 1).trim() + '…' : s; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }

  /* ---------------- dates ---------------- */
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(date, n) { var d = new Date(date.getTime()); d.setDate(d.getDate() + n); return d; }
  function parseIso(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) || d.getDate() !== Number(m[3]) ? null : d;
  }
  function isoDay(date) { return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()); }
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(date, withDay) {
    if (typeof date === 'string') date = parseIso(date);
    if (!date) return '';
    return (withDay ? WD[date.getDay()] + ' ' : '') + date.getDate() + ' ' + MO[date.getMonth()] + ' ' + date.getFullYear();
  }

  /* ---------------- lookups ---------------- */
  function list(name) { return Array.isArray(DATA[name]) ? DATA[name] : []; }
  function find(name, id) { var l = list(name); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function creator(id) { return find('creators', id); }
  function niche(id) { return find('niches', id); }
  function platform(id) { return find('platforms', id); }
  function deliverable(id) { return find('deliverables', id); }
  function city(id) { var c = find('cities', id); return c ? c.name : (id || ''); }
  function addon(id) { var a = CFG.addons || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function pack(id) { var p = CFG.packs || []; for (var i = 0; i < p.length; i++) if (p[i].id === id) return p[i]; return null; }
  function maxAudience(c) { return (c.platforms || []).reduce(function (m, p) { return Math.max(m, p.audience || 0); }, 0); }
  function totalAudience(c) { return (c.platforms || []).reduce(function (s, p) { return s + (p.audience || 0); }, 0); }
  function topPlatform(c) { return (c.platforms || []).slice().sort(function (a, b) { return b.audience - a.audience; })[0] || null; }
  function bestEr(c) { return (c.platforms || []).reduce(function (m, p) { return Math.max(m, p.er || 0); }, 0); }
  function tier(c) {
    var a = maxAudience(c), t = list('tiers');
    for (var i = t.length - 1; i >= 0; i--) if (a >= t[i].min) return t[i];
    return t[0] || { id: 'nano', name: 'Nano' };
  }
  function offered(c) { return list('deliverables').filter(function (d) { return c.rates && typeof c.rates[d.id] === 'number'; }); }
  function startRate(c) { var r = offered(c).map(function (d) { return c.rates[d.id]; }); return r.length ? Math.min.apply(null, r) : 0; }
  function cheapest(c) { var o = offered(c).slice().sort(function (a, b) { return c.rates[a.id] - c.rates[b.id]; }); return o[0] || null; }
  function isNew(c) { return typeof c.joinedDaysAgo === 'number' && c.joinedDaysAgo <= (LIM.newDays || 30); }
  function langText(langs) { return (langs || []).map(function (l) { return l === 'bn' ? 'Bangla' : (l === 'en' ? 'English' : l); }).join(' & '); }
  function nicheNames(c, key) { return (c.niches || []).map(function (id) { var n = niche(id); return n ? n[key || 'name'] : id; }); }
  /** Stable tilt from the id: -4deg … +4deg */
  function tilt(id, range) {
    var h = 0; id = String(id || '');
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997;
    var r = range || 4;
    return Math.round(((h % 81) / 80 * 2 * r - r) * 10) / 10;
  }
  function haystack(c) {
    return [c.name, c.handle, '@' + c.handle, city(c.city), nicheNames(c).join(' '), nicheNames(c, 'short').join(' '), (c.styles || []).join(' '), c.bio, tier(c).name, langText(c.languages)].join(' ').toLowerCase();
  }
  function matches(c, q) {
    q = String(q || '').toLowerCase().replace(/^@/, '').trim();
    if (!q) return true;
    var h = haystack(c);
    return q.split(/\s+/).every(function (w) { return h.indexOf(w.replace(/^@/, '')) !== -1; });
  }

  /* ---------------- shortlist store ---------------- */
  var slListeners = [];
  function loadShortlist() {
    var raw = read(KEYS.shortlist, null);
    var ids = raw && Array.isArray(raw.ids) ? raw.ids : [];
    var seen = {};
    return ids.filter(function (id) { if (typeof id !== 'string' || seen[id] || !creator(id)) return false; seen[id] = true; return true; });
  }
  var slIds = loadShortlist();
  function persistShortlist() { write(KEYS.shortlist, { v: 1, ids: slIds }); emitShortlist(); }
  function emitShortlist() {
    updateBadges(); syncShortlistButtons(); renderShortlistDrawer();
    slListeners.forEach(function (fn) { try { fn(slIds.slice()); } catch (err) { /* ignore */ } });
  }
  var shortlist = {
    list: function () { return slIds.slice(); },
    has: function (id) { return slIds.indexOf(id) !== -1; },
    count: function () { return slIds.length; },
    add: function (id) { if (!creator(id) || shortlist.has(id)) return false; slIds.unshift(id); persistShortlist(); return true; },
    remove: function (id) { var i = slIds.indexOf(id); if (i === -1) return false; slIds.splice(i, 1); persistShortlist(); return true; },
    toggle: function (id) { return shortlist.has(id) ? (shortlist.remove(id), false) : shortlist.add(id); },
    clear: function () { slIds = []; persistShortlist(); },
    onChange: function (fn) { if (typeof fn === 'function') slListeners.push(fn); }
  };

  /* ---------------- brief store ---------------- */
  var DETAIL_FIELDS = ['brand', 'contact', 'phone', 'email', 'category', 'goal', 'start', 'weeks', 'budget', 'notes'];
  var brListeners = [];
  function maxQty() { return LIM.maxQty || 5; }
  function cleanItems(c, items) {
    var out = {};
    if (!c || !items || typeof items !== 'object') return out;
    Object.keys(items).forEach(function (k) {
      var q = Math.floor(Number(items[k]) || 0);
      if (typeof c.rates[k] === 'number' && q > 0) out[k] = Math.min(q, maxQty());
    });
    return out;
  }
  function cleanBrief(raw) {
    var b = { v: 1, lineup: [], addons: [], details: {}, pack: null };
    if (!raw || typeof raw !== 'object') return b;
    var seen = {};
    (Array.isArray(raw.lineup) ? raw.lineup : []).forEach(function (row) {
      if (!row || typeof row.id !== 'string' || seen[row.id] || b.lineup.length >= (LIM.maxCreators || 8)) return;
      var c = creator(row.id);
      if (!c) return;
      seen[row.id] = true;
      b.lineup.push({ id: row.id, items: cleanItems(c, row.items) });
    });
    b.addons = (Array.isArray(raw.addons) ? raw.addons : []).filter(function (id, i, a) { return addon(id) && a.indexOf(id) === i; });
    var d = raw.details && typeof raw.details === 'object' ? raw.details : {};
    DETAIL_FIELDS.forEach(function (k) { if (typeof d[k] === 'string') b.details[k] = d[k].slice(0, 400); });
    b.pack = pack(raw.pack) ? raw.pack : null;
    return b;
  }
  var briefState = cleanBrief(read(KEYS.brief, null));
  function persistBrief() { write(KEYS.brief, briefState); emitBrief(); }
  function emitBrief() {
    updateBadges(); syncBriefButtons();
    brListeners.forEach(function (fn) { try { fn(brief.get()); } catch (err) { /* ignore */ } });
  }
  function rowIndex(id) { for (var i = 0; i < briefState.lineup.length; i++) if (briefState.lineup[i].id === id) return i; return -1; }
  var brief = {
    get: function () { return JSON.parse(JSON.stringify(briefState)); },
    lineup: function () { return briefState.lineup.map(function (r) { return { id: r.id, items: Object.assign({}, r.items) }; }); },
    has: function (id) { return rowIndex(id) !== -1; },
    count: function () { return briefState.lineup.length; },
    isFull: function () { return briefState.lineup.length >= (LIM.maxCreators || 8); },
    /** Adds a creator (or merges items). Returns 'added' | 'updated' | 'full' | 'invalid'. */
    addCreator: function (id, items) {
      var c = creator(id);
      if (!c) return 'invalid';
      var i = rowIndex(id);
      var clean = cleanItems(c, items || {});
      if (i !== -1) { briefState.lineup[i].items = Object.keys(clean).length ? clean : briefState.lineup[i].items; persistBrief(); return 'updated'; }
      if (brief.isFull()) return 'full';
      if (!Object.keys(clean).length) { var ch = cheapest(c); if (ch) clean[ch.id] = 1; }
      briefState.lineup.push({ id: id, items: clean });
      persistBrief();
      return 'added';
    },
    removeCreator: function (id) { var i = rowIndex(id); if (i === -1) return false; briefState.lineup.splice(i, 1); persistBrief(); return true; },
    setItem: function (id, del, qty) {
      var i = rowIndex(id), c = creator(id);
      if (i === -1 || !c || typeof c.rates[del] !== 'number') return false;
      var q = Math.max(0, Math.min(maxQty(), Math.floor(Number(qty) || 0)));
      if (q) briefState.lineup[i].items[del] = q; else delete briefState.lineup[i].items[del];
      persistBrief();
      return true;
    },
    setAddon: function (id, on) {
      if (!addon(id)) return;
      var i = briefState.addons.indexOf(id);
      if (on && i === -1) briefState.addons.push(id);
      if (!on && i !== -1) briefState.addons.splice(i, 1);
      persistBrief();
    },
    setDetails: function (obj) {
      DETAIL_FIELDS.forEach(function (k) { if (obj && typeof obj[k] === 'string') briefState.details[k] = obj[k].slice(0, 400); });
      write(KEYS.brief, briefState);
    },
    applyPack: function (id) {
      var p = pack(id);
      if (!p) return false;
      briefState.lineup = [];
      p.lineup.forEach(function (row) { var c = creator(row.creator); if (c && briefState.lineup.length < (LIM.maxCreators || 8)) briefState.lineup.push({ id: row.creator, items: cleanItems(c, row.items) }); });
      briefState.addons = (p.addons || []).filter(function (a) { return addon(a); });
      briefState.pack = id;
      persistBrief();
      return true;
    },
    clearLineup: function () { briefState.lineup = []; briefState.addons = []; briefState.pack = null; persistBrief(); },
    clear: function () { briefState = cleanBrief(null); persistBrief(); },
    onChange: function (fn) { if (typeof fn === 'function') brListeners.push(fn); }
  };
  window.addEventListener('storage', function (e) {
    if (e.key === KEYS.shortlist) { slIds = loadShortlist(); emitShortlist(); }
    if (e.key === KEYS.brief) { briefState = cleanBrief(read(KEYS.brief, null)); emitBrief(); }
  });

  /* ---------------- pricing engine ---------------- */
  /** estimate({ lineup: [{ id, items }], addons: [] }) → lines, creators, count, addons, service, vat, total */
  function estimate(b) {
    b = b || {};
    var lines = [], creatorsTotal = 0, count = 0;
    (b.lineup || []).forEach(function (row) {
      var c = creator(row.id);
      if (!c) return;
      var items = [], sum = 0;
      offered(c).forEach(function (d) {
        var q = Math.min(maxQty(), Math.max(0, Math.floor(Number((row.items || {})[d.id]) || 0)));
        if (!q) return;
        var amount = c.rates[d.id] * q;
        items.push({ id: d.id, name: d.short, qty: q, rate: c.rates[d.id], amount: amount });
        sum += amount;
      });
      if (items.length) count++;
      creatorsTotal += sum;
      lines.push({ creator: c, items: items, total: sum });
    });
    var adds = [], addonsTotal = 0;
    (b.addons || []).forEach(function (id) {
      var a = addon(id);
      if (!a) return;
      var amount = 0;
      if (a.type === 'pct') amount = Math.round(creatorsTotal * a.rate);
      else if (a.type === 'perCreator') amount = a.price * count;
      else amount = count ? a.price : 0;
      adds.push({ addon: a, amount: amount });
      addonsTotal += amount;
    });
    var rate = count >= (FEES.bulkFrom || 5) ? (FEES.bulkRate || 0.08) : (FEES.serviceRate || 0.10);
    var service = Math.round(creatorsTotal * rate);
    var vat = Math.round((service + addonsTotal) * (FEES.vatRate || 0.15));
    return { lines: lines, creators: creatorsTotal, count: count, addons: adds, addonsTotal: addonsTotal, serviceRate: rate, service: service, vat: vat, total: creatorsTotal + addonsTotal + service + vat };
  }
  function packEstimate(p) {
    if (typeof p === 'string') p = pack(p);
    if (!p) return estimate({});
    return estimate({ lineup: p.lineup.map(function (r) { return { id: r.creator, items: r.items }; }), addons: p.addons || [] });
  }
  function itemsText(items) {
    return list('deliverables').filter(function (d) { return items && items[d.id]; }).map(function (d) { return items[d.id] + '× ' + d.short; }).join(', ');
  }

  /* ---------------- theme ---------------- */
  var THEME_KEY = KEYS.theme || 'im.theme.v1';
  var THEME_COLORS = { light: '#EFE9FF', dark: '#150C29' };
  function currentTheme() { return document.documentElement.classList.contains('dark') ? 'dark' : 'light'; }
  function setMetaTheme() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[currentTheme()]);
  }
  function syncThemeButtons() {
    var dark = currentTheme() === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
    });
    document.querySelectorAll('[data-logo]').forEach(function (img) {
      img.setAttribute('src', dark ? '/assets/img/logo-dark.svg' : '/assets/img/logo-light.svg');
    });
  }
  function applyTheme(mode, persist) {
    var root = document.documentElement;
    if (!reduced()) root.classList.add('theme-fading');
    root.classList.toggle('dark', mode === 'dark');
    if (persist) { try { window.localStorage.setItem(THEME_KEY, mode); } catch (err) { /* ignore */ } }
    setMetaTheme(); syncThemeButtons();
    clearTimeout(applyTheme.t);
    applyTheme.t = setTimeout(function () { root.classList.remove('theme-fading'); }, 320);
  }
  function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
    var mode = saved === 'dark' || saved === 'light' ? saved : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
    setMetaTheme();
    if (!saved && window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var on = function (e) { var still = null; try { still = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ } if (!still) applyTheme(e.matches ? 'dark' : 'light', false); };
      if (mq.addEventListener) mq.addEventListener('change', on); else if (mq.addListener) mq.addListener(on);
    }
  }

  /* ---------------- toast ---------------- */
  var toastTimer;
  function toast(message, kind, link) {
    var el = document.getElementById('toast');
    if (!el) return;
    var icon = kind === 'error' ? 'triangle-alert' : (kind === 'info' ? 'info' : 'heart');
    el.innerHTML = '<i data-lucide="' + icon + '" class="h-4 w-4 shrink-0" aria-hidden="true"></i><span>' + esc(message) + '</span>' +
      (link ? '<a class="toast-link" href="' + esc(link.href) + '">' + esc(link.label) + '</a>' : '');
    el.className = 'toast is-on' + (kind === 'error' ? ' is-error' : '');
    icons();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'toast'; }, 3600);
  }

  /* ---------------- clipboard ---------------- */
  function copyText(text, okMsg) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'sr-only';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        toast(ok ? (okMsg || 'Copied') : 'Copy blocked — select the text to copy it', ok ? 'success' : 'error');
      } catch (err) { toast('Copy blocked — select the text to copy it', 'error'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(okMsg || 'Copied'); }, fallback);
    else fallback();
  }

  /* ---------------- overlays ---------------- */
  var stack = [];
  function focusables(c) {
    return Array.prototype.slice.call(c.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.closest('[hidden]'); });
  }
  function isOpen(id) { for (var i = 0; i < stack.length; i++) if (stack[i].id === id) return true; return false; }
  function openOverlay(id, trigger) {
    var panel = document.getElementById(id);
    if (!panel || isOpen(id)) return;
    stack.push({ id: id, panel: panel, trigger: trigger || document.activeElement });
    panel.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    document.querySelectorAll('[data-open="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    document.dispatchEvent(new CustomEvent('overlay:opened', { detail: { id: id } }));
    window.requestAnimationFrame(function () {
      if (!isOpen(id)) return; /* closed before the first frame */
      panel.classList.add('is-open');
      var target = panel.querySelector('[data-autofocus]') || focusables(panel)[0] || panel;
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    });
  }
  function closeOverlay(id) {
    if (!stack.length) return;
    var index = stack.length - 1;
    if (id) { index = -1; for (var i = stack.length - 1; i >= 0; i--) if (stack[i].id === id) { index = i; break; } if (index < 0) return; }
    var entry = stack.splice(index, 1)[0];
    entry.panel.classList.remove('is-open');
    entry.panel.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('[data-open="' + entry.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (!entry.panel.hasAttribute('data-static-lg')) setTimeout(function () { if (!entry.panel.classList.contains('is-open')) entry.panel.hidden = true; }, 260);
    if (!stack.length) document.body.classList.remove('is-locked');
    var t = entry.trigger;
    if (t && typeof t.focus === 'function' && document.contains(t)) { try { t.focus({ preventScroll: true }); } catch (err) { t.focus(); } }
    document.dispatchEvent(new CustomEvent('overlay:closed', { detail: { id: entry.id } }));
  }
  document.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); closeOverlay(); return; }
    if (e.key !== 'Tab') return;
    var l = focusables(top.panel);
    if (!l.length) { e.preventDefault(); return; }
    var first = l[0], last = l[l.length - 1];
    if (e.shiftKey && (document.activeElement === first || !top.panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------------- number tick ---------------- */
  function tick(el, text) {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    if (reduced()) return;
    el.classList.remove('is-ticking');
    void el.offsetWidth;
    el.classList.add('is-ticking');
  }

  /* ---------------- stickers + polaroid ---------------- */
  function tierSticker(c, extra) {
    var t = tier(c);
    return '<span class="sticker sticker--' + esc(t.id) + ' ' + (extra || '') + '" style="--r:' + tilt(c.id + 't', 9) + 'deg">' + esc(t.name) + '</span>';
  }
  function heartButton(c, extra) {
    var on = shortlist.has(c.id);
    return '<button type="button" class="heart-btn ' + (extra || '') + (on ? ' is-on' : '') + '" data-shortlist="' + esc(c.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from shortlist: ' : 'Shortlist ') + esc(c.name) + '">' +
      '<i data-lucide="heart" class="h-[18px] w-[18px]" aria-hidden="true"></i></button>';
  }
  function briefButton(c, extra, label) {
    var on = brief.has(c.id);
    return '<button type="button" class="brief-btn ' + (extra || '') + (on ? ' is-on' : '') + '" data-add-brief="' + esc(c.id) + '"' + (label ? ' data-label="' + esc(label) + '"' : '') + ' aria-label="' + (on ? 'In your brief: ' : 'Add to brief: ') + esc(c.name) + '">' +
      '<i data-lucide="' + (on ? 'check' : 'plus') + '" data-brief-ico="' + (on ? 'check' : 'plus') + '" class="h-4 w-4" aria-hidden="true"></i><span class="brief-btn-label" data-cms-skip>' + (on ? 'In brief' : (label || 'Add to brief')) + '</span></button>';
  }
  function avatarImg(c, w, h, cls, eager) {
    return '<img src="' + esc(photo(c.avatar, w, h)) + '" alt="Stock portrait used for the sample creator ' + esc(c.name) + '" width="' + w + '" height="' + h + '"' +
      (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' class="' + (cls || '') + '" onerror="this.onerror=null;this.src=\'/assets/img/avatar.svg\'">';
  }
  function platformLine(c) {
    var t = topPlatform(c);
    if (!t) return '';
    var p = platform(t.id) || { name: t.id, icon: 'users' };
    return '<span class="plat-line"><i data-lucide="' + esc(p.icon) + '" class="h-3.5 w-3.5" aria-hidden="true"></i>' + esc(compact(t.audience)) + ' on ' + esc(p.name) + '<span class="sample-mark">sample</span></span>';
  }
  /** opts: { size: 'sm'|'md'|'lg', meta: bool (niche tags + rate under the print), quick: bool (add to brief), eager: bool, heading: 'h2'|'h3' } */
  function polaroid(c, opts) {
    opts = opts || {};
    var size = opts.size || 'md';
    var dims = size === 'lg' ? [520, 560] : (size === 'sm' ? [300, 320] : [420, 450]);
    var href = '/creator?id=' + encodeURIComponent(c.id);
    var h = opts.heading || 'h3';
    var tags = nicheNames(c, 'short').map(function (n) { return '<span class="tag">' + esc(n) + '</span>'; }).join('');
    return '<article class="pcard pcard--' + size + '" data-creator="' + esc(c.id) + '" style="--tilt:' + tilt(c.id) + 'deg">' +
      '<div class="polaroid">' +
        '<a href="' + href + '" class="polaroid-photo" tabindex="-1" aria-hidden="true">' + avatarImg(c, dims[0], dims[1], '', opts.eager) + '</a>' +
        tierSticker(c, 'polaroid-sticker') +
        (isNew(c) ? '<span class="sticker sticker--new polaroid-new" style="--r:' + tilt(c.id + 'n', 8) + 'deg">New</span>' : '') +
        heartButton(c, 'polaroid-heart') +
        '<div class="polaroid-lip">' +
          '<' + h + ' class="polaroid-name"><a href="' + href + '" class="polaroid-link">' + esc(c.name) + '</a></' + h + '>' +
          '<p class="polaroid-sub">@' + esc(c.handle) + ' · ' + esc(city(c.city)) + '</p>' +
        '</div>' +
      '</div>' +
      (opts.meta === false ? '' :
        '<div class="pcard-meta">' +
          '<div class="flex flex-wrap gap-1.5">' + tags + '</div>' +
          '<div class="pcard-row">' + platformLine(c) + '<span class="from-rate">from <strong>' + esc(money(startRate(c))) + '</strong></span></div>' +
          (opts.quick ? briefButton(c, 'w-full mt-3') : '') +
        '</div>') +
    '</article>';
  }
  function syncShortlistButtons() {
    document.querySelectorAll('[data-shortlist]').forEach(function (b) {
      var id = b.getAttribute('data-shortlist'), c = creator(id);
      if (!c) return;
      var on = shortlist.has(id);
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', (on ? 'Remove from shortlist: ' : 'Shortlist ') + c.name);
      var lbl = b.querySelector('.heart-label');
      if (lbl) lbl.textContent = on ? 'Shortlisted' : 'Shortlist';
    });
  }
  function syncBriefButtons() {
    var swapped = false;
    document.querySelectorAll('[data-add-brief]').forEach(function (b) {
      var id = b.getAttribute('data-add-brief'), c = creator(id);
      if (!c) return;
      var on = brief.has(id);
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-label', (on ? 'In your brief: ' : 'Add to brief: ') + c.name);
      var lbl = b.querySelector('.brief-btn-label');
      if (lbl) lbl.textContent = on ? 'In brief' : (b.getAttribute('data-label') || 'Add to brief');
      var ic = b.querySelector('[data-lucide], svg');
      var want = on ? 'check' : 'plus';
      if (ic && ic.getAttribute('data-brief-ico') !== want) {
        var ni = document.createElement('i');
        ni.setAttribute('data-lucide', want); ni.setAttribute('data-brief-ico', want);
        ni.setAttribute('class', 'h-4 w-4'); ni.setAttribute('aria-hidden', 'true');
        ic.parentNode.replaceChild(ni, ic);
        swapped = true;
      }
    });
    if (swapped) icons();
  }
  function slap(el) {
    if (!el || reduced()) return;
    el.classList.remove('is-slapped'); void el.offsetWidth; el.classList.add('is-slapped');
  }

  /* delegated: shortlist, quick add, rails, theme, open/close */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var th = t.closest('[data-theme-toggle]');
    if (th) { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
    var op = t.closest('[data-open]');
    if (op) { e.preventDefault(); openOverlay(op.getAttribute('data-open'), op); return; }
    var cl = t.closest('[data-close]');
    if (cl) {
      var id = cl.getAttribute('data-close');
      if (cl.tagName.toLowerCase() === 'a' && cl.getAttribute('href') && cl.getAttribute('href').charAt(0) !== '#') { closeOverlay(id); return; }
      e.preventDefault(); closeOverlay(id); return;
    }
    var sl = t.closest('[data-shortlist]');
    if (sl) {
      e.preventDefault();
      var sid = sl.getAttribute('data-shortlist'), c = creator(sid);
      if (!c) return;
      var added = shortlist.toggle(sid);
      slap(sl);
      toast(added ? c.name + ' shortlisted' : c.name + ' removed from shortlist', added ? 'success' : 'info');
      return;
    }
    var ab = t.closest('[data-add-brief]');
    if (ab) {
      e.preventDefault();
      var bid = ab.getAttribute('data-add-brief'), bc = creator(bid);
      if (!bc) return;
      if (brief.has(bid)) { toast(bc.name + ' is already in your brief', 'info', { href: '/campaign', label: 'Open brief' }); return; }
      var res = brief.addCreator(bid);
      if (res === 'full') toast('A brief holds up to ' + (LIM.maxCreators || 8) + ' creators', 'error');
      else { slap(ab); toast(bc.name + ' added to your brief', 'success', { href: '/campaign', label: 'Open brief' }); }
      return;
    }
    var rb = t.closest('[data-rail]');
    if (rb) {
      var rail = document.getElementById(rb.getAttribute('data-target'));
      if (!rail) return;
      var dir = rb.getAttribute('data-rail') === 'next' ? 1 : -1;
      try { rail.scrollBy({ left: dir * Math.max(260, rail.clientWidth * 0.8), behavior: reduced() ? 'auto' : 'smooth' }); } catch (err) { rail.scrollLeft += dir * 300; }
    }
  });

  /* ---------------- chrome ---------------- */
  var NAV = [
    { key: 'creators', label: 'Creators', href: '/creators' },
    { key: 'niches', label: 'Niches', href: '/#niches' },
    { key: 'how', label: 'How it works', href: '/#how' },
    { key: 'packs', label: 'Packs', href: '/#packs' },
    { key: 'join', label: 'For creators', href: '/join' }
  ];
  function logo(dark) {
    return '<img ' + (dark ? '' : 'data-logo ') + 'src="/assets/img/logo-' + (dark ? 'dark' : 'light') + '.svg" alt="' + esc(CFG.brandName) + '" width="150" height="36" class="brand-logo" onerror="this.onerror=null;this.src=\'/assets/img/favicon.svg\'">';
  }
  function themeButton(extra) {
    return '<button type="button" class="icon-btn ' + (extra || '') + '" data-theme-toggle aria-pressed="false" aria-label="Switch theme">' +
      '<span class="theme-ico theme-ico-moon" aria-hidden="true"><i data-lucide="moon" class="h-[18px] w-[18px]"></i></span>' +
      '<span class="theme-ico theme-ico-sun" aria-hidden="true"><i data-lucide="sun" class="h-[18px] w-[18px]"></i></span></button>';
  }
  function renderHeader(page) {
    var host = document.getElementById('site-header');
    if (!host) return;
    host.innerHTML =
      '<a href="#main" class="skip-link">Skip to content</a>' +
      '<header class="site-header" data-header>' +
        '<div class="container flex h-[74px] items-center justify-between gap-3">' +
          '<a href="/" class="brand-link" aria-label="' + esc(CFG.brandName) + ' — home">' + logo() + '</a>' +
          '<nav class="hidden items-center gap-1 lg:flex" aria-label="Main">' +
            NAV.map(function (n) {
              var on = n.key === page;
              return '<a href="' + n.href + '" class="nav-link' + (on ? ' is-active' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a>';
            }).join('') +
          '</nav>' +
          '<div class="flex items-center gap-2">' +
            '<button type="button" class="pill-btn" data-open="shortlist-drawer" aria-controls="shortlist-drawer" aria-expanded="false" aria-label="Open shortlist">' +
              '<i data-lucide="heart" class="h-[18px] w-[18px]" aria-hidden="true"></i><span class="hidden sm:inline">Shortlist</span>' +
              '<span class="count-badge" data-shortlist-count data-cms-skip>0</span></button>' +
            themeButton('hidden sm:inline-flex') +
            '<a href="/campaign" class="btn btn-primary btn-sm hidden md:inline-flex' + (page === 'campaign' ? ' is-current' : '') + '"' + (page === 'campaign' ? ' aria-current="page"' : '') + '>Build a brief<span class="count-badge count-badge--ink" data-brief-count data-cms-skip>0</span></a>' +
            '<button type="button" class="icon-btn lg:hidden" data-open="mobile-menu" aria-controls="mobile-menu" aria-expanded="false" aria-label="Open menu"><i data-lucide="menu" class="h-5 w-5" aria-hidden="true"></i></button>' +
          '</div>' +
        '</div>' +
      '</header>' + renderMenu(page) + shortlistShell();
  }
  function renderMenu(page) {
    var links = NAV.concat([
      { key: 'campaign', label: 'Build a brief', href: '/campaign' },
      { key: 'policy', label: 'Policies', href: '/policy' }
    ]);
    return '<div class="overlay" id="mobile-menu" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-label="Site menu">' +
      '<div class="overlay-scrim" data-close="mobile-menu"></div>' +
      '<div class="drawer drawer--menu">' +
        '<div class="flex items-center justify-between"><span class="sticker sticker--pink" style="--r:-6deg">Menu</span>' +
          '<button type="button" class="icon-btn" data-close="mobile-menu" data-autofocus aria-label="Close menu"><i data-lucide="x" class="h-5 w-5" aria-hidden="true"></i></button></div>' +
        '<nav class="mt-6 flex flex-col" aria-label="Mobile">' +
          links.map(function (n, i) {
            var on = n.key === page;
            return '<a href="' + n.href + '" class="drawer-link' + (on ? ' is-active' : '') + '" data-close="mobile-menu"' + (on ? ' aria-current="page"' : '') + ' style="--i:' + i + '"><span class="flex-1">' + esc(n.label) + '</span><i data-lucide="arrow-up-right" class="h-5 w-5" aria-hidden="true"></i></a>';
          }).join('') +
        '</nav>' +
        '<div class="mt-auto grid gap-3 pt-8">' +
          '<div class="drawer-theme"><div><p class="text-sm font-bold">Appearance</p><p class="text-xs text-muted">Lilac pin-board or aubergine night</p></div>' + themeButton('') + '</div>' +
          '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-ghost w-full justify-center"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>WhatsApp the team</a>' +
          '<p class="text-xs text-muted">' + esc(CFG.hours || '') + '</p>' +
        '</div>' +
      '</div></div>';
  }
  function shortlistShell() {
    return '<div class="overlay" id="shortlist-drawer" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="sl-title">' +
      '<div class="overlay-scrim" data-close="shortlist-drawer"></div>' +
      '<div class="drawer drawer--right">' +
        '<div class="flex items-center justify-between gap-3">' +
          '<h2 id="sl-title" class="h-card">Your shortlist <span class="count-badge" data-shortlist-count data-cms-skip>0</span></h2>' +
          '<button type="button" class="icon-btn" data-close="shortlist-drawer" data-autofocus aria-label="Close shortlist"><i data-lucide="x" class="h-5 w-5" aria-hidden="true"></i></button>' +
        '</div>' +
        '<p class="mt-1 text-sm text-muted">Saved on this device only. Add them to a brief when you are ready.</p>' +
        '<div id="sl-body" class="sl-body" data-cms-skip></div>' +
      '</div></div>';
  }
  function renderShortlistDrawer() {
    var body = document.getElementById('sl-body');
    if (!body) return;
    var ids = shortlist.list();
    if (!ids.length) {
      body.innerHTML = '<div class="empty-card mt-6"><span class="sticker sticker--mint" style="--r:-5deg">Empty</span>' +
        '<p class="mt-4 font-display text-lg font-semibold">No one pinned yet.</p>' +
        '<p class="mt-2 text-sm text-muted">Tap the heart on any creator print to keep them here.</p>' +
        '<a href="/creators" class="btn btn-primary btn-sm mt-5" data-close="shortlist-drawer">Browse creators</a></div>';
      icons(); return;
    }
    body.innerHTML = '<ul class="sl-list" role="list">' + ids.map(function (id) {
      var c = creator(id);
      return '<li class="sl-item">' +
        '<a href="/creator?id=' + encodeURIComponent(id) + '" class="sl-thumb" style="--tilt:' + tilt(id) + 'deg" tabindex="-1" aria-hidden="true">' + avatarImg(c, 120, 120) + '</a>' +
        '<div class="min-w-0 flex-1"><a href="/creator?id=' + encodeURIComponent(id) + '" class="font-bold hover:underline">' + esc(c.name) + '</a>' +
          '<p class="text-xs text-muted">@' + esc(c.handle) + ' · ' + esc(tier(c).name) + ' · from ' + esc(money(startRate(c))) + '</p></div>' +
        '<button type="button" class="icon-btn icon-btn--sm" data-sl-remove="' + esc(id) + '" aria-label="Remove ' + esc(c.name) + ' from shortlist"><i data-lucide="x" class="h-4 w-4" aria-hidden="true"></i></button>' +
      '</li>';
    }).join('') + '</ul>' +
    '<div class="mt-6 grid gap-2">' +
      '<button type="button" class="btn btn-primary w-full justify-center" data-sl-all>Add all to brief<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></button>' +
      '<button type="button" class="btn btn-ghost w-full justify-center" data-sl-clear>Clear shortlist</button>' +
    '</div>';
    icons();
  }
  /** Adds shortlisted creators to the brief (cheapest deliverable ×1). Returns { added, skipped, full }. */
  function shortlistToBrief() {
    var r = { added: 0, skipped: 0, full: 0 };
    shortlist.list().forEach(function (id) {
      if (brief.has(id)) { r.skipped++; return; }
      var res = brief.addCreator(id);
      if (res === 'added') r.added++; else if (res === 'full') r.full++;
    });
    return r;
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var rm = t.closest('[data-sl-remove]');
    if (rm) { shortlist.remove(rm.getAttribute('data-sl-remove')); var first = document.querySelector('#sl-body button'); if (first) first.focus(); else { var x = document.querySelector('#shortlist-drawer [data-close]'); if (x) x.focus(); } return; }
    if (t.closest('[data-sl-all]')) {
      var r = shortlistToBrief();
      if (r.full) toast('Added ' + r.added + '; a brief holds up to ' + (LIM.maxCreators || 8) + ' creators', 'error', { href: '/campaign', label: 'Open brief' });
      else toast(r.added ? plural(r.added, 'creator') + ' added to your brief' : 'They are already in your brief', r.added ? 'success' : 'info', { href: '/campaign', label: 'Open brief' });
      return;
    }
    if (t.closest('[data-sl-clear]')) {
      if (window.confirm('Remove everyone from your shortlist?')) { shortlist.clear(); toast('Shortlist cleared', 'info'); }
    }
  });

  function social(href, icon, label) {
    return '<a href="' + esc(href || '#') + '" class="social-btn" aria-label="' + esc(label) + '" target="_blank" rel="noopener"><i data-lucide="' + icon + '" class="h-4 w-4" aria-hidden="true"></i></a>';
  }
  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var s = CFG.social || {};
    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer-cta">' +
            '<div class="min-w-0"><span class="sticker sticker--mint" style="--r:-4deg">Ready?</span>' +
              '<p class="footer-cta-title">Pin your favourites.<br class="hidden sm:block"> We\u2019ll line up the collab.</p></div>' +
            '<div class="flex flex-wrap gap-3">' +
              '<a href="/campaign" class="btn btn-primary">Build a brief<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>' +
              '<a href="/join" class="btn btn-outline-light">I\u2019m a creator</a>' +
            '</div>' +
          '</div>' +
          '<div class="footer-grid">' +
            '<div class="footer-brand">' +
              '<a href="/" class="inline-flex" aria-label="' + esc(CFG.brandName) + ' — home">' + logo(true) + '</a>' +
              '<p class="footer-blurb">A creator marketplace theme for Bangladesh. Brands shortlist creators and send one brief; a real team checks dates, contracts and the final quote. Nothing is booked or paid on this site.</p>' +
              '<div class="mt-5 flex gap-2">' + social(s.facebook, 'thumbs-up', 'Facebook page') + social(s.instagram, 'camera', 'Instagram profile') + social(s.youtube, 'play', 'YouTube channel') + '</div>' +
            '</div>' +
            '<div><h2 class="footer-head">Niches</h2><ul class="footer-list">' +
              list('niches').slice(0, 6).map(function (n) { return '<li><a href="/creators?niche=' + encodeURIComponent(n.id) + '">' + esc(n.name) + '</a></li>'; }).join('') +
            '</ul></div>' +
            '<div><h2 class="footer-head">Brands</h2><ul class="footer-list">' +
              '<li><a href="/creators">All creators</a></li><li><a href="/#packs">Starter packs</a></li><li><a href="/campaign">Build a brief</a></li>' +
              '<li><a href="/#how">How it works</a></li><li><a href="/policy#brands">Brand terms</a></li>' +
            '</ul></div>' +
            '<div><h2 class="footer-head">Creators</h2><ul class="footer-list">' +
              '<li><a href="/join">Apply to join</a></li><li><a href="/policy#creators">Creator terms</a></li><li><a href="/policy#disclosure">Ad labels</a></li><li><a href="/policy#privacy">Privacy</a></li>' +
            '</ul></div>' +
            '<div class="footer-visit"><h2 class="footer-head">Studio desk</h2><address class="not-italic">' +
              '<p class="footer-line"><i data-lucide="map-pin" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(CFG.address) + '</span></p>' +
              '<p class="footer-line"><i data-lucide="phone" class="h-4 w-4" aria-hidden="true"></i><a href="tel:' + esc(CFG.phoneHref) + '">' + esc(CFG.phone) + '</a></p>' +
              '<p class="footer-line"><i data-lucide="mail" class="h-4 w-4" aria-hidden="true"></i><a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + '</a></p>' +
              '<p class="footer-line"><i data-lucide="clock" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(CFG.hours) + '</span></p>' +
            '</address></div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<p>© ' + new Date().getFullYear() + ' ' + esc(CFG.brandName) + '. Sample theme: every creator, number and rate shown is fictional.</p>' +
            '<p class="flex flex-wrap items-center gap-4"><a href="/policy">Policies</a><a href="/policy#sample">Sample data</a><a href="#main" class="inline-flex items-center gap-1">Back to top<i data-lucide="arrow-up" class="h-3.5 w-3.5" aria-hidden="true"></i></a></p>' +
          '</div>' +
        '</div>' +
      '</footer>' +
      '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="wa-bubble" aria-label="Chat with ' + esc(CFG.brandName) + ' on WhatsApp"><i data-lucide="message-circle" class="h-6 w-6" aria-hidden="true"></i><span class="wa-bubble-label">WhatsApp</span></a>' +
      '<div id="toast" class="toast" role="status" aria-live="polite"></div>';
  }
  function updateBadges() {
    var n = slIds.length, b = briefState.lineup.length;
    document.querySelectorAll('[data-shortlist-count]').forEach(function (el) { el.textContent = String(n); el.classList.toggle('is-empty', n === 0); });
    document.querySelectorAll('[data-brief-count]').forEach(function (el) { el.textContent = String(b); el.classList.toggle('is-empty', b === 0); });
    var sl = document.querySelector('.pill-btn[data-open="shortlist-drawer"]');
    if (sl) sl.setAttribute('aria-label', 'Open shortlist, ' + plural(n, 'creator'));
  }
  function initHeaderScroll() {
    var h = document.querySelector('[data-header]');
    if (!h) return;
    var on = function () { h.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', on, { passive: true }); on();
  }
  function initReveal(root) {
    var els = (root || document).querySelectorAll('[data-reveal]:not(.is-in)');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduced()) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  function initFaq() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-faq]');
      if (!b) return;
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if (p) p.hidden = open;
    });
  }
  function faqHtml(items, prefix) {
    return (items || []).map(function (f, i) {
      var id = (prefix || 'faq') + '-' + i;
      return '<div class="faq-item"><h3><button type="button" class="faq-q" data-faq aria-expanded="false" aria-controls="' + id + '"><span>' + esc(f.q) + '</span><span class="faq-icon" aria-hidden="true"><i data-lucide="plus" class="h-5 w-5"></i></span></button></h3>' +
        '<div class="faq-a" id="' + id + '" hidden><p>' + esc(f.a) + '</p></div></div>';
    }).join('');
  }
  /** Inline errors per field plus one summary box. errs: [{ field, msg }] */
  function showErrors(form, box, errs) {
    form.querySelectorAll('.field-error').forEach(function (el) { el.textContent = ''; el.hidden = true; });
    form.querySelectorAll('[aria-invalid="true"]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (!errs.length) { if (box) { box.hidden = true; box.innerHTML = ''; } return; }
    errs.forEach(function (er) {
      var f = form.querySelector('[name="' + er.field + '"]');
      if (f) f.setAttribute('aria-invalid', 'true');
      var slot = form.querySelector('[data-error-for="' + er.field + '"]');
      if (slot) { slot.textContent = er.msg; slot.hidden = false; }
    });
    if (box) {
      box.innerHTML = '<p class="font-bold"><i data-lucide="triangle-alert" class="mr-1 inline h-4 w-4 align-[-2px]" aria-hidden="true"></i>Please fix ' + plural(errs.length, 'thing') + ':</p><ul>' +
        errs.map(function (er) { return '<li><a href="#f-' + esc(er.field) + '" data-jump="' + esc(er.field) + '">' + esc(er.msg) + '</a></li>'; }).join('') + '</ul>';
      box.hidden = false;
      icons();
      try { box.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); } catch (err) { /* ignore */ }
      box.focus();
    }
  }
  document.addEventListener('click', function (e) {
    var j = e.target.closest && e.target.closest('[data-jump]');
    if (!j) return;
    var f = document.querySelector('[name="' + j.getAttribute('data-jump') + '"]');
    if (f) { e.preventDefault(); f.focus(); }
  });
  function normPhone(v) { return String(v || '').replace(/[\s-]/g, '').replace(/^\+?88/, ''); }
  function validPhone(v) { return /^01[3-9]\d{8}$/.test(normPhone(v)); }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); }
  function validUrl(v) { return /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]{2,}/i.test(String(v || '').trim()); }
  function counter(input, out, max) {
    if (!input || !out) return;
    var on = function () { out.textContent = input.value.length + ' / ' + max; out.classList.toggle('is-over', input.value.length > max); };
    input.addEventListener('input', on); on();
  }
  /** Keeps a list of sent references (newest first). */
  function pushSent(entry) {
    var l = read(KEYS.sent, []);
    if (!Array.isArray(l)) l = [];
    l.unshift(entry);
    write(KEYS.sent, l.slice(0, LIM.sentKept || 10));
  }

  /* ---------------- boot ---------------- */
  initTheme();
  var page = document.body.getAttribute('data-page') || '';
  var navKey = page === 'creator' ? 'creators' : (page === 'index' ? '' : page);
  renderHeader(navKey);
  renderFooter();
  renderShortlistDrawer();
  syncThemeButtons();
  updateBadges();
  initHeaderScroll();
  initFaq();
  icons();

  window.Market = {
    esc: esc, read: read, write: write, remove: remove, money: money, num: num, compact: compact, ref: ref, waUrl: waUrl,
    photo: photo, shot: shot, param: param, icons: icons, reduced: reduced, debounce: debounce, clip: clip, pad: pad, plural: plural,
    today: today, addDays: addDays, parseIso: parseIso, isoDay: isoDay, fmtDate: fmtDate,
    list: list, creator: creator, niche: niche, platform: platform, deliverable: deliverable, city: city, addon: addon, pack: pack,
    maxAudience: maxAudience, totalAudience: totalAudience, topPlatform: topPlatform, bestEr: bestEr, tier: tier, offered: offered,
    startRate: startRate, cheapest: cheapest, isNew: isNew, langText: langText, nicheNames: nicheNames, tilt: tilt, matches: matches,
    shortlist: shortlist, brief: brief, estimate: estimate, packEstimate: packEstimate, itemsText: itemsText, shortlistToBrief: shortlistToBrief,
    toast: toast, copyText: copyText, openOverlay: openOverlay, closeOverlay: closeOverlay, isOpen: isOpen, tick: tick,
    polaroid: polaroid, tierSticker: tierSticker, heartButton: heartButton, briefButton: briefButton, avatarImg: avatarImg, platformLine: platformLine,
    syncShortlistButtons: syncShortlistButtons, syncBriefButtons: syncBriefButtons, slap: slap,
    faqHtml: faqHtml, initReveal: initReveal, showErrors: showErrors, validPhone: validPhone, normPhone: normPhone, validEmail: validEmail, validUrl: validUrl,
    counter: counter, pushSent: pushSent,
    CFG: CFG, DATA: DATA, KEYS: KEYS, LIM: LIM, FEES: FEES
  };
})();
