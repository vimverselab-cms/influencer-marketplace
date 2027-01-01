/* ============================================================
   FANFOLD — home page: polaroid fan shuffle, facts, niche wall,
   creator rails, starter packs and FAQ.
   ============================================================ */
(function () {
  'use strict';
  var M = window.Market;
  if (!M) return;
  var esc = M.esc, CFG = M.CFG;
  var creators = M.list('creators');

  /* ---------- facts ---------- */
  function setText(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
  var reach = creators.reduce(function (s, c) { return s + M.totalAudience(c); }, 0);
  setText('hero-count', String(creators.length));
  setText('hero-niches', String(M.list('niches').length));
  setText('fact-creators', String(creators.length));
  setText('fact-niches', String(M.list('niches').length));
  setText('fact-cities', String(M.list('cities').length));
  setText('fact-reach', M.compact(reach));

  /* ---------- hero fan ---------- */
  var POS = [
    { x: 0, y: 0, r: -3, z: 50, s: 1 },
    { x: -30, y: 5, r: -11, z: 40, s: 0.94 },
    { x: 30, y: 5, r: 9, z: 30, s: 0.94 },
    { x: -56, y: 12, r: -17, z: 20, s: 0.88 },
    { x: 56, y: 12, r: 15, z: 10, s: 0.88 }
  ];
  var fan = document.getElementById('hero-fan');
  var featured = creators.filter(function (c) { return c.featured; }).slice(0, 5);
  var order = featured.map(function (c) { return c.id; });
  var timer = null, paused = false, hoverPause = false, busy = false;
  var INTERVAL = 3600;

  function placeCards() {
    order.forEach(function (id, i) {
      var card = fan.querySelector('[data-fan="' + id + '"]');
      if (!card) return;
      var p = POS[i] || POS[POS.length - 1];
      card.setAttribute('data-pos', String(i));
      card.style.setProperty('--fx', p.x + '%');
      card.style.setProperty('--fy', p.y + '%');
      card.style.setProperty('--fr', p.r + 'deg');
      card.style.setProperty('--fs', String(p.s));
      card.style.zIndex = String(p.z);
      var top = i === 0;
      card.setAttribute('aria-hidden', top ? 'false' : 'true');
      card.querySelectorAll('a, button').forEach(function (el) { if (top) el.removeAttribute('tabindex'); else el.setAttribute('tabindex', '-1'); });
    });
  }
  function renderFan() {
    if (!fan || !featured.length) return;
    fan.innerHTML = featured.map(function (c) {
      return '<div class="fan-card" data-fan="' + esc(c.id) + '">' + M.polaroid(c, { size: 'sm', meta: false, eager: true, heading: 'h2' }) + '</div>';
    }).join('');
    placeCards();
    M.icons();
  }
  function shuffle() {
    if (busy || order.length < 2) return;
    busy = true;
    var topId = order[0];
    var card = fan.querySelector('[data-fan="' + topId + '"]');
    if (card) card.classList.add('is-flying');
    setTimeout(function () {
      order = order.slice(1).concat(topId);
      placeCards();
      if (card) card.classList.remove('is-flying');
      busy = false;
    }, M.reduced() ? 0 : 460);
  }
  function running() { return !paused && !hoverPause && !M.reduced(); }
  function schedule() {
    clearInterval(timer); timer = null;
    if (running()) timer = setInterval(shuffle, INTERVAL);
  }
  var toggle = document.getElementById('fan-toggle');
  function syncToggle() {
    if (!toggle) return;
    var label = document.getElementById('fan-toggle-label');
    if (M.reduced()) { /* no auto-shuffle: the button steps to the next print */
      toggle.removeAttribute('aria-pressed');
      toggle.classList.add('is-paused');
      if (label) label.textContent = 'Next print';
      return;
    }
    toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
    toggle.classList.toggle('is-paused', paused);
    if (label) label.textContent = paused ? 'Play shuffle' : 'Pause shuffle';
  }
  if (fan) {
    renderFan();
    var wrap = fan.closest('.fan-wrap') || fan;
    wrap.addEventListener('mouseenter', function () { hoverPause = true; schedule(); });
    wrap.addEventListener('mouseleave', function () { hoverPause = false; schedule(); });
    wrap.addEventListener('focusin', function () { hoverPause = true; schedule(); });
    wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) { hoverPause = false; schedule(); } });
    if (toggle) toggle.addEventListener('click', function () {
      if (M.reduced()) { shuffle(); return; } /* reduced motion: the button steps to the next print */
      paused = !paused; syncToggle(); schedule();
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { clearInterval(timer); timer = null; } else schedule(); });
    syncToggle();
    schedule();
  }

  /* ---------- quick chips ---------- */
  var chips = document.getElementById('quick-chips');
  if (chips) {
    chips.innerHTML = ['food', 'beauty', 'fashion', 'tech', 'travel', 'fitness'].map(function (id) {
      var n = M.niche(id);
      return n ? '<a class="chip" href="/creators?niche=' + encodeURIComponent(id) + '"><i data-lucide="' + esc(n.icon) + '" class="h-4 w-4" aria-hidden="true"></i>' + esc(n.short) + '</a>' : '';
    }).join('');
  }

  /* ---------- niche wall ---------- */
  var wall = document.getElementById('niche-wall');
  if (wall) {
    wall.innerHTML = M.list('niches').map(function (n, i) {
      var count = creators.filter(function (c) { return c.niches.indexOf(n.id) !== -1; }).length;
      return '<a class="niche-sticker niche-sticker--' + (i % 3) + '" href="/creators?niche=' + encodeURIComponent(n.id) + '" style="--r:' + M.tilt(n.id, 6) + 'deg" data-reveal>' +
        '<span class="niche-ico"><i data-lucide="' + esc(n.icon) + '" class="h-6 w-6" aria-hidden="true"></i></span>' +
        '<span class="niche-name">' + esc(n.name) + '</span>' +
        '<span class="niche-blurb">' + esc(n.blurb) + '</span>' +
        '<span class="niche-count">' + esc(M.plural(count, 'creator')) + '</span></a>';
    }).join('');
  }

  /* ---------- rails ---------- */
  function railItems(el) {
    if (el.hasAttribute('data-rail-new')) return creators.filter(M.isNew).sort(function (a, b) { return a.joinedDaysAgo - b.joinedDaysAgo; });
    var ns = (el.getAttribute('data-rail-niches') || '').split(',');
    return creators.filter(function (c) { return c.niches.some(function (n) { return ns.indexOf(n) !== -1; }); })
      .sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || M.maxAudience(b) - M.maxAudience(a); });
  }
  document.querySelectorAll('.rail[data-rail-niches], .rail[data-rail-new]').forEach(function (el) {
    el.innerHTML = railItems(el).map(function (c) { return '<div class="rail-item" role="listitem">' + M.polaroid(c, { quick: true }) + '</div>'; }).join('');
  });

  /* ---------- packs ---------- */
  var packGrid = document.getElementById('pack-grid');
  if (packGrid) {
    packGrid.innerHTML = (CFG.packs || []).map(function (p, i) {
      var est = M.packEstimate(p);
      var faces = p.lineup.map(function (row) {
        var c = M.creator(row.creator);
        return c ? '<li class="face" style="--tilt:' + M.tilt(c.id, 7) + 'deg">' + M.avatarImg(c, 96, 96) + '</li>' : '';
      }).join('');
      var who = p.lineup.map(function (row) { var c = M.creator(row.creator); return c ? '<li><span class="font-semibold">' + esc(c.name) + '</span> <span class="text-muted">— ' + esc(M.itemsText(row.items)) + '</span></li>' : ''; }).join('');
      var adds = (p.addons || []).map(function (id) { var a = M.addon(id); return a ? a.name : ''; }).filter(Boolean);
      return '<article class="pack-card' + (i === 1 ? ' pack-card--pop' : '') + '" data-pack="' + esc(p.id) + '" data-reveal>' +
        '<span class="sticker ' + (i === 1 ? 'sticker--mint' : 'sticker--pink') + ' pack-sticker" style="--r:' + (i % 2 ? 6 : -6) + 'deg">' + esc(p.sticker) + '</span>' +
        '<ul class="faces" role="list" aria-label="Creators in this pack">' + faces + '</ul>' +
        '<h3 class="h-card mt-5">' + esc(p.name) + '</h3>' +
        '<p class="mt-2 text-sm text-soft">' + esc(p.blurb) + '</p>' +
        '<ul class="pack-who" role="list">' + who + '</ul>' +
        (adds.length ? '<p class="mt-3 text-sm"><span class="font-bold">Add-ons:</span> ' + esc(adds.join(', ')) + '</p>' : '') +
        '<div class="pack-price"><span class="text-xs font-bold uppercase tracking-[.12em] text-muted">Sample estimate</span>' +
          '<span class="pack-total" data-pack-total>' + esc(M.money(est.total)) + '</span>' +
          '<span class="text-xs text-muted">incl. ' + Math.round(est.serviceRate * 100) + '% service fee and VAT</span></div>' +
        '<a href="/campaign?pack=' + encodeURIComponent(p.id) + '" class="btn ' + (i === 1 ? 'btn-primary' : 'btn-ink') + ' mt-5 w-full justify-center">Start from this pack<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>' +
      '</article>';
    }).join('');
  }

  /* ---------- FAQ ---------- */
  var faq = document.getElementById('faq-list');
  if (faq) faq.innerHTML = M.faqHtml(M.list('faqs').filter(function (f) { return f.for === 'brand'; }), 'faq');

  M.icons();
  M.initReveal();
})();
