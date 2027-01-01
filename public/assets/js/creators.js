/* ============================================================
   FANFOLD — creator directory: search, filters, sort, chips,
   URL sync, remembered filters and the mobile filter sheet.
   ============================================================ */
(function () {
  'use strict';
  var M = window.Market;
  if (!M) return;
  var esc = M.esc, CFG = M.CFG, KEYS = M.KEYS;
  var creators = M.list('creators');
  var BANDS = CFG.rateBands || [];
  var SORTS = ['recommended', 'rate', 'audience', 'er', 'new'];

  var form = document.getElementById('filters');
  var grid = document.getElementById('creator-grid');
  if (!form || !grid) return;
  var q = document.getElementById('q');
  var sortSel = document.getElementById('sort');
  var citySel = document.getElementById('f-city');

  /* ---------- state ---------- */
  function blank() { return { q: '', niche: [], platform: [], tier: [], city: '', lang: '', rate: '', sort: 'recommended' }; }
  function ids(name) { return M.list(name).map(function (x) { return x.id; }); }
  function clean(s) {
    var b = blank();
    if (!s || typeof s !== 'object') return b;
    b.q = typeof s.q === 'string' ? s.q.slice(0, 80) : '';
    ['niche', 'platform', 'tier'].forEach(function (k) {
      var valid = ids(k === 'niche' ? 'niches' : (k === 'platform' ? 'platforms' : 'tiers'));
      var v = Array.isArray(s[k]) ? s[k] : (typeof s[k] === 'string' && s[k] ? s[k].split(',') : []);
      b[k] = v.filter(function (x, i, a) { return valid.indexOf(x) !== -1 && a.indexOf(x) === i; });
    });
    b.city = ids('cities').indexOf(s.city) !== -1 ? s.city : '';
    b.lang = ['bn', 'en', 'both'].indexOf(s.lang) !== -1 ? s.lang : '';
    b.rate = BANDS.some(function (x) { return x.id === s.rate; }) ? s.rate : '';
    b.sort = SORTS.indexOf(s.sort) !== -1 ? s.sort : 'recommended';
    return b;
  }
  function fromUrl() {
    var p;
    try { p = new URLSearchParams(window.location.search); } catch (err) { return null; }
    var keys = ['q', 'niche', 'platform', 'tier', 'city', 'lang', 'rate', 'sort'];
    if (!keys.some(function (k) { return p.has(k); })) return null;
    var o = {};
    keys.forEach(function (k) { if (p.has(k)) o[k] = p.get(k); });
    return clean(o);
  }
  var state = fromUrl() || clean(M.read(KEYS.filters, null));

  /* ---------- build controls ---------- */
  function checkChips(host, name, items, labelKey) {
    host.innerHTML = items.map(function (it) {
      return '<label class="check-chip"><input type="checkbox" name="' + name + '" value="' + esc(it.id) + '">' +
        (it.icon ? '<i data-lucide="' + esc(it.icon) + '" class="h-4 w-4" aria-hidden="true"></i>' : '') +
        '<span>' + esc(it[labelKey || 'name']) + '</span>' + (it.range ? '<small>' + esc(it.range) + '</small>' : '') + '</label>';
    }).join('');
  }
  checkChips(document.getElementById('f-niche'), 'niche', M.list('niches'), 'short');
  checkChips(document.getElementById('f-platform'), 'platform', M.list('platforms'));
  checkChips(document.getElementById('f-tier'), 'tier', M.list('tiers'));
  M.list('cities').forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.textContent = c.name; citySel.appendChild(o); });
  document.getElementById('f-rate').innerHTML = '<label class="radio-row"><input type="radio" name="rate" value="" checked><span>Any rate</span></label>' +
    BANDS.map(function (b) { return '<label class="radio-row"><input type="radio" name="rate" value="' + esc(b.id) + '"><span>' + esc(b.label) + '</span></label>'; }).join('');

  function toControls() {
    q.value = state.q;
    ['niche', 'platform', 'tier'].forEach(function (k) {
      form.querySelectorAll('input[name="' + k + '"]').forEach(function (i) { i.checked = state[k].indexOf(i.value) !== -1; });
    });
    citySel.value = state.city;
    form.querySelectorAll('input[name="lang"]').forEach(function (i) { i.checked = i.value === state.lang; });
    form.querySelectorAll('input[name="rate"]').forEach(function (i) { i.checked = i.value === state.rate; });
    sortSel.value = state.sort;
  }
  function fromControls() {
    var s = blank();
    s.q = q.value.trim();
    ['niche', 'platform', 'tier'].forEach(function (k) {
      form.querySelectorAll('input[name="' + k + '"]:checked').forEach(function (i) { s[k].push(i.value); });
    });
    s.city = citySel.value;
    var l = form.querySelector('input[name="lang"]:checked'); s.lang = l ? l.value : '';
    var r = form.querySelector('input[name="rate"]:checked'); s.rate = r ? r.value : '';
    s.sort = sortSel.value;
    state = clean(s);
  }

  /* ---------- filter + sort ---------- */
  function band(id) { for (var i = 0; i < BANDS.length; i++) if (BANDS[i].id === id) return BANDS[i]; return null; }
  function pass(c, s) {
    if (!M.matches(c, s.q)) return false;
    if (s.niche.length && !c.niches.some(function (n) { return s.niche.indexOf(n) !== -1; })) return false;
    if (s.platform.length && !c.platforms.some(function (p) { return s.platform.indexOf(p.id) !== -1; })) return false;
    if (s.tier.length && s.tier.indexOf(M.tier(c).id) === -1) return false;
    if (s.city && c.city !== s.city) return false;
    var L = c.languages || [];
    if (s.lang === 'bn' && L.indexOf('bn') === -1) return false;
    if (s.lang === 'en' && L.indexOf('en') === -1) return false;
    if (s.lang === 'both' && !(L.indexOf('bn') !== -1 && L.indexOf('en') !== -1)) return false;
    if (s.rate) { var b = band(s.rate), r = M.startRate(c); if (b && (r < b.min || r > b.max)) return false; }
    return true;
  }
  function sorted(list, how) {
    var l = list.slice();
    var byName = function (a, b) { return a.name.localeCompare(b.name); };
    if (how === 'rate') l.sort(function (a, b) { return M.startRate(a) - M.startRate(b) || byName(a, b); });
    else if (how === 'audience') l.sort(function (a, b) { return M.maxAudience(b) - M.maxAudience(a) || byName(a, b); });
    else if (how === 'er') l.sort(function (a, b) { return M.bestEr(b) - M.bestEr(a) || byName(a, b); });
    else if (how === 'new') l.sort(function (a, b) { return a.joinedDaysAgo - b.joinedDaysAgo || byName(a, b); });
    else l.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || M.maxAudience(b) - M.maxAudience(a) || byName(a, b); });
    return l;
  }
  function results() { return sorted(creators.filter(function (c) { return pass(c, state); }), state.sort); }

  /* ---------- chips ---------- */
  function activeChips() {
    var out = [];
    if (state.q) out.push({ k: 'q', v: '', label: '“' + state.q + '”' });
    state.niche.forEach(function (id) { var n = M.niche(id); out.push({ k: 'niche', v: id, label: n ? n.short : id }); });
    state.platform.forEach(function (id) { var p = M.platform(id); out.push({ k: 'platform', v: id, label: p ? p.name : id }); });
    state.tier.forEach(function (id) { var t = M.list('tiers').filter(function (x) { return x.id === id; })[0]; out.push({ k: 'tier', v: id, label: (t ? t.name : id) + ' tier' }); });
    if (state.city) out.push({ k: 'city', v: '', label: M.city(state.city) });
    if (state.lang) out.push({ k: 'lang', v: '', label: state.lang === 'bn' ? 'Bangla' : (state.lang === 'en' ? 'English' : 'Bangla & English') });
    if (state.rate) { var b = band(state.rate); out.push({ k: 'rate', v: '', label: b ? b.label : state.rate }); }
    return out;
  }
  function renderChips(list) {
    var host = document.getElementById('active-chips');
    if (!list.length) { host.innerHTML = ''; host.hidden = true; return; }
    host.hidden = false;
    host.innerHTML = list.map(function (c) {
      return '<button type="button" class="active-chip" data-chip="' + esc(c.k) + '" data-chip-value="' + esc(c.v) + '" aria-label="Remove filter ' + esc(c.label) + '">' + esc(c.label) + '<i data-lucide="x" class="h-3.5 w-3.5" aria-hidden="true"></i></button>';
    }).join('') + '<button type="button" class="link-btn" data-chip="all">Clear all</button>';
  }

  /* ---------- render ---------- */
  function save() {
    M.write(KEYS.filters, state);
    try {
      var p = new URLSearchParams();
      if (state.q) p.set('q', state.q);
      ['niche', 'platform', 'tier'].forEach(function (k) { if (state[k].length) p.set(k, state[k].join(',')); });
      ['city', 'lang', 'rate'].forEach(function (k) { if (state[k]) p.set(k, state[k]); });
      if (state.sort !== 'recommended') p.set('sort', state.sort);
      var qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
    } catch (err) { /* file:// or sandbox */ }
  }
  function render() {
    var list = results();
    var chips = activeChips();
    grid.innerHTML = list.map(function (c, i) { return '<div class="grid-item" data-reveal style="--d:' + Math.min(i, 8) * 40 + 'ms">' + M.polaroid(c, { quick: true }) + '</div>'; }).join('');
    var empty = document.getElementById('empty-state');
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    if (!list.length) {
      document.getElementById('empty-suggest').innerHTML = ['food', 'beauty', 'tech', 'comedy'].map(function (id) {
        var n = M.niche(id); return '<a class="chip" href="/creators?niche=' + id + '">' + esc(n ? n.short : id) + '</a>';
      }).join('');
    }
    var total = creators.length;
    document.getElementById('result-count').textContent = list.length === total ? 'Showing all ' + total + ' creators' : M.plural(list.length, 'creator') + ' of ' + total + ' match';
    var fc = chips.filter(function (c) { return c.k !== 'q'; }).length;
    var fcEl = document.getElementById('filter-count');
    fcEl.textContent = String(fc); fcEl.classList.toggle('is-empty', fc === 0);
    document.getElementById('sheet-show').textContent = 'Show ' + M.plural(list.length, 'creator');
    renderChips(chips);
    save();
    M.icons();
    M.initReveal(grid);
  }

  /* ---------- events ---------- */
  toControls();
  render();
  form.addEventListener('change', function () { fromControls(); render(); });
  sortSel.addEventListener('change', function () { fromControls(); render(); });
  q.addEventListener('input', M.debounce(function () { fromControls(); render(); }, 160));
  document.getElementById('dir-search').addEventListener('submit', function (e) { e.preventDefault(); fromControls(); render(); });
  function resetAll() { var keep = state.sort; state = blank(); state.sort = keep; toControls(); render(); }
  document.getElementById('filters-reset').addEventListener('click', resetAll);
  document.getElementById('empty-reset').addEventListener('click', function () { resetAll(); q.focus(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-chip]');
    if (!b) return;
    var k = b.getAttribute('data-chip'), v = b.getAttribute('data-chip-value');
    if (k === 'all') { resetAll(); return; }
    if (Array.isArray(state[k])) state[k] = state[k].filter(function (x) { return x !== v; });
    else state[k] = '';
    toControls(); render();
    var next = document.querySelector('#active-chips [data-chip]');
    if (next) next.focus(); else q.focus();
  });
  /* the sheet is a modal dialog on small screens only */
  var sheet = document.getElementById('filter-sheet');
  document.addEventListener('overlay:opened', function (e) { if (e.detail.id === 'filter-sheet') { sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); } });
  document.addEventListener('overlay:closed', function (e) { if (e.detail.id === 'filter-sheet') { sheet.removeAttribute('role'); sheet.removeAttribute('aria-modal'); sheet.removeAttribute('aria-hidden'); } });
  window.addEventListener('resize', M.debounce(function () { if (window.innerWidth >= 1024 && M.isOpen('filter-sheet')) M.closeOverlay('filter-sheet'); }, 150));
})();
