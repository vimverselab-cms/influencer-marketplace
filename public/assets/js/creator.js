/* ============================================================
   FANFOLD — creator profile (?id=…): print, reach, audience,
   work wall + lightbox, rate card steppers → brief, similar rail.
   ============================================================ */
(function () {
  'use strict';
  var M = window.Market;
  if (!M) return;
  var esc = M.esc, CFG = M.CFG;
  var id = M.param('id');
  var c = id ? M.creator(id) : null;
  var profile = document.getElementById('profile');
  var nf = document.getElementById('not-found');

  if (!c) {
    if (profile) profile.hidden = true;
    if (nf) nf.hidden = false;
    document.title = 'Creator not found | ' + CFG.brandName;
    M.icons();
    return;
  }
  document.title = c.name + ' (@' + c.handle + ') — Sample creator | ' + CFG.brandName;
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', c.name + ', a fictional sample ' + M.nicheNames(c, 'short').join(' and ').toLowerCase() + ' creator from ' + M.city(c.city) + ': reach, sample audience and rate card.');

  function $(x) { return document.getElementById(x); }
  function html(x, v) { var el = $(x); if (el) el.innerHTML = v; }
  function text(x, v) { var el = $(x); if (el) el.textContent = v; }
  var t = M.tier(c);

  /* ---------- hero ---------- */
  text('pf-crumb', c.name);
  text('pf-name', c.name);
  text('pf-handle', '@' + c.handle + ' · ' + M.city(c.city));
  text('pf-bio', c.bio);
  html('pf-print', '<div class="polaroid polaroid--hero" style="--tilt:' + M.tilt(c.id) + 'deg">' +
    '<div class="polaroid-photo">' + M.avatarImg(c, 640, 720, '', true) + '</div>' +
    M.tierSticker(c, 'polaroid-sticker polaroid-sticker--lg') +
    '<div class="polaroid-lip"><p class="polaroid-name">' + esc(c.name) + '</p><p class="polaroid-sub">' + esc(t.range) + ' audience · sample</p></div></div>');
  html('pf-stickers', '<span class="sticker sticker--' + esc(t.id) + '" style="--r:-5deg">' + esc(t.name) + ' · ' + esc(t.range) + '</span>' +
    M.nicheNames(c).map(function (n, i) { return '<span class="sticker sticker--soft" style="--r:' + (i % 2 ? 4 : -3) + 'deg">' + esc(n) + '</span>'; }).join('') +
    (M.isNew(c) ? '<span class="sticker sticker--new" style="--r:6deg">New on the board</span>' : '') +
    '<span class="sticker sticker--outline" style="--r:2deg">Sample</span>');
  html('pf-styles', (c.styles || []).map(function (s) { return '<span class="tag tag--lg">' + esc(s) + '</span>'; }).join(''));
  var facts = [
    ['City', M.city(c.city)],
    ['Languages', M.langText(c.languages)],
    ['Starting rate', M.money(M.startRate(c))],
    ['On the board since', String(c.since)]
  ];
  html('pf-facts', facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join(''));
  var ask = M.waUrl('👋 Hi ' + CFG.brandName + ', I\u2019d like to know more about ' + c.name + ' (@' + c.handle + ', id ' + c.id + ') for a campaign.');
  html('pf-actions',
    '<button type="button" class="btn btn-ghost heart-btn--label' + (M.shortlist.has(c.id) ? ' is-on' : '') + '" data-shortlist="' + esc(c.id) + '" aria-pressed="' + M.shortlist.has(c.id) + '" aria-label="Shortlist ' + esc(c.name) + '"><i data-lucide="heart" class="h-4 w-4" aria-hidden="true"></i><span class="heart-label">' + (M.shortlist.has(c.id) ? 'Shortlisted' : 'Shortlist') + '</span></button>' +
    '<a href="#rates" class="btn btn-primary">Pick deliverables<i data-lucide="arrow-down" class="h-4 w-4" aria-hidden="true"></i></a>' +
    '<a href="' + esc(ask) + '" target="_blank" rel="noopener" class="btn btn-ghost" id="pf-ask-top"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>Ask about ' + esc(c.name.split(' ')[0]) + '</a>');
  var askBtn = $('pf-ask');
  if (askBtn) askBtn.setAttribute('href', ask);
  html('pf-sticky-heart', M.heartButton(c, 'heart-btn--bar'));

  /* ---------- reach ---------- */
  var maxA = M.maxAudience(c) || 1;
  html('pf-platforms', '<h3 class="h-card">Platforms</h3><ul class="plat-list" role="list">' +
    c.platforms.slice().sort(function (a, b) { return b.audience - a.audience; }).map(function (p) {
      var pl = M.platform(p.id) || { name: p.id, icon: 'users' };
      return '<li class="plat-row"><span class="plat-ico"><i data-lucide="' + esc(pl.icon) + '" class="h-5 w-5" aria-hidden="true"></i></span>' +
        '<div class="min-w-0 flex-1"><div class="flex items-baseline justify-between gap-3"><span class="font-bold">' + esc(pl.name) + '</span><span class="plat-num">' + esc(M.num(p.audience)) + '</span></div>' +
        '<span class="bar" aria-hidden="true"><span class="bar-fill" style="--w:' + Math.max(6, Math.round(p.audience / maxA * 100)) + '%"></span></span>' +
        '<p class="mt-1 text-xs text-muted">Sample engagement rate ' + esc(p.er.toFixed(1)) + '%</p></div></li>';
    }).join('') + '</ul><p class="mt-4 text-xs text-muted">Followers or subscribers, sample figures.</p>');
  var A = c.audience || { ages: [], women: 0, cities: [] };
  var bands = M.list('ageBands');
  html('pf-audience', '<h3 class="h-card">Audience <span class="text-muted font-sans text-sm font-semibold">(sample)</span></h3>' +
    '<ul class="age-bars" role="list">' + bands.map(function (b, i) {
      var v = A.ages[i] || 0;
      return '<li><span class="age-label">' + esc(b) + '</span><span class="bar" aria-hidden="true"><span class="bar-fill bar-fill--mint" style="--w:' + v + '%"></span></span><span class="age-val">' + v + '%</span></li>';
    }).join('') + '</ul>' +
    '<div class="split mt-6"><div class="flex justify-between text-sm font-bold"><span>Women ' + A.women + '%</span><span>Men ' + (100 - A.women) + '%</span></div>' +
    '<span class="split-bar" aria-hidden="true"><span style="--w:' + A.women + '%"></span></span></div>' +
    '<p class="mt-6 text-sm font-bold">Top cities</p><div class="mt-2 flex flex-wrap gap-2">' + (A.cities || []).map(function (id, i) { return '<span class="tag">' + (i + 1) + '. ' + esc(M.city(id)) + '</span>'; }).join('') + '</div>');

  /* ---------- work wall + lightbox ---------- */
  var shots = (c.shots || []).map(function (k) { return M.shot(k, 900, 900); });
  html('pf-shots', shots.map(function (s, i) {
    var th = M.shot(c.shots[i], 520, 560);
    return '<li><button type="button" class="shot" data-shot="' + i + '" style="--tilt:' + M.tilt(c.id + i, 5) + 'deg" aria-label="Enlarge photo ' + (i + 1) + ': ' + esc(s.alt) + '">' +
      '<img src="' + esc(th.src) + '" alt="' + esc(s.alt) + '" width="520" height="560" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
      '<span class="shot-cap">' + esc(s.alt) + '</span></button></li>';
  }).join(''));
  var lbIndex = 0;
  function showShot(i) {
    if (!shots.length) return;
    lbIndex = (i + shots.length) % shots.length;
    var img = $('lb-img');
    img.setAttribute('src', shots[lbIndex].src);
    img.setAttribute('alt', shots[lbIndex].alt);
    text('lb-caption', shots[lbIndex].alt);
    text('lb-count', (lbIndex + 1) + ' / ' + shots.length);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-shot]');
    if (b) { showShot(Number(b.getAttribute('data-shot'))); M.openOverlay('lightbox', b); }
  });
  $('lb-prev').addEventListener('click', function () { showShot(lbIndex - 1); });
  $('lb-next').addEventListener('click', function () { showShot(lbIndex + 1); });
  document.addEventListener('keydown', function (e) {
    if (!M.isOpen('lightbox')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); showShot(lbIndex + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); showShot(lbIndex - 1); }
  });

  /* ---------- rate card ---------- */
  var offered = M.offered(c);
  var maxQ = M.LIM.maxQty || 5;
  var qty = {};
  function loadQty() {
    qty = {};
    var row = M.brief.lineup().filter(function (r) { return r.id === c.id; })[0];
    if (row) offered.forEach(function (d) { qty[d.id] = row.items[d.id] || 0; });
    else { offered.forEach(function (d) { qty[d.id] = 0; }); var ch = M.cheapest(c); if (ch) qty[ch.id] = 1; }
  }
  loadQty();
  html('pf-rates', offered.map(function (d) {
    return '<li class="rate-item" data-del="' + esc(d.id) + '">' +
      '<span class="rate-ico"><i data-lucide="' + esc(d.icon) + '" class="h-5 w-5" aria-hidden="true"></i></span>' +
      '<div class="min-w-0 flex-1"><h3 class="rate-name">' + esc(d.name) + '</h3><p class="mt-1 text-sm text-soft">' + esc(d.includes) + '</p>' +
        '<p class="mt-1 text-xs text-muted">Turnaround ' + esc(d.turnaround) + '</p></div>' +
      '<div class="rate-right"><span class="rate-price">' + esc(M.money(c.rates[d.id])) + '</span>' +
        '<div class="stepper" role="group" aria-label="Quantity: ' + esc(d.short) + '">' +
          '<button type="button" data-step="-1" data-del="' + esc(d.id) + '" aria-label="One fewer ' + esc(d.short) + '"><i data-lucide="minus" class="h-4 w-4" aria-hidden="true"></i></button>' +
          '<output id="qty-' + esc(d.id) + '" aria-live="polite">0</output>' +
          '<button type="button" data-step="1" data-del="' + esc(d.id) + '" aria-label="One more ' + esc(d.short) + '"><i data-lucide="plus" class="h-4 w-4" aria-hidden="true"></i></button>' +
        '</div></div></li>';
  }).join(''));
  function selectedItems() { var o = {}; Object.keys(qty).forEach(function (k) { if (qty[k] > 0) o[k] = qty[k]; }); return o; }
  function renderQty() {
    var total = 0, n = 0;
    offered.forEach(function (d) {
      var q = qty[d.id] || 0;
      text('qty-' + d.id, String(q));
      total += q * c.rates[d.id]; n += q;
      var li = document.querySelector('.rate-item[data-del="' + d.id + '"]');
      if (li) {
        li.classList.toggle('is-picked', q > 0);
        var minus = li.querySelector('[data-step="-1"]'), plus = li.querySelector('[data-step="1"]');
        if (minus) minus.disabled = q <= 0;
        if (plus) plus.disabled = q >= maxQ;
      }
    });
    M.tick($('pf-rate-total'), M.money(total));
    text('pf-rate-count', n ? M.plural(n, 'piece') + ': ' + M.itemsText(selectedItems()) : 'Nothing picked yet');
    var inBrief = M.brief.has(c.id);
    text('pf-add-label', inBrief ? 'Update brief' : 'Add to brief');
    $('pf-open-brief').hidden = !inBrief;
    M.icons();
  }
  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('[data-step]');
    if (!s || !s.closest('#pf-rates')) return;
    var d = s.getAttribute('data-del');
    qty[d] = Math.max(0, Math.min(maxQ, (qty[d] || 0) + Number(s.getAttribute('data-step'))));
    $('pf-add-error').hidden = true;
    renderQty();
  });
  $('pf-add').addEventListener('click', function () {
    var err = $('pf-add-error');
    var items = selectedItems();
    if (!Object.keys(items).length) { err.textContent = 'Pick at least one deliverable first.'; err.hidden = false; return; }
    var res = M.brief.addCreator(c.id, items);
    if (res === 'full') { err.textContent = 'Your brief already has ' + (M.LIM.maxCreators || 8) + ' creators. Remove one in the brief first.'; err.hidden = false; return; }
    err.hidden = true;
    M.slap($('pf-add'));
    M.toast(res === 'updated' ? 'Brief updated for ' + c.name : c.name + ' added to your brief', 'success', { href: '/campaign', label: 'Open brief' });
    renderQty();
  });
  M.brief.onChange(function () { loadQty(); renderQty(); });
  renderQty();

  /* ---------- ideas, collabs ---------- */
  var ideas = [];
  c.niches.forEach(function (nid) { var n = M.niche(nid); if (n) ideas = ideas.concat(n.ideas || []); });
  html('pf-ideas', ideas.slice(0, 5).map(function (x) { return '<li><i data-lucide="sparkle" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(x) + '</span></li>'; }).join(''));
  html('pf-collabs', (c.collabs || []).map(function (x) { return '<li><i data-lucide="check" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(x.charAt(0).toUpperCase() + x.slice(1)) + '</span></li>'; }).join(''));

  /* ---------- similar ---------- */
  var sim = M.list('creators').filter(function (x) { return x.id !== c.id; }).map(function (x) {
    var shared = x.niches.filter(function (n) { return c.niches.indexOf(n) !== -1; }).length;
    return { c: x, score: shared * 10 + (x.city === c.city ? 3 : 0) + (M.tier(x).id === t.id ? 1 : 0) };
  }).filter(function (o) { return o.score >= 3; }).sort(function (a, b) { return b.score - a.score || a.c.name.localeCompare(b.c.name); }).slice(0, 8);
  html('pf-similar', sim.map(function (o) { return '<div class="rail-item" role="listitem">' + M.polaroid(o.c, { quick: true, size: 'sm' }) + '</div>'; }).join(''));

  M.icons();
})();
