/* ============================================================
   FANFOLD — creator application: niches, platforms, draft,
   validation and the WhatsApp application message.
   ============================================================ */
(function () {
  'use strict';
  var M = window.Market;
  if (!M) return;
  var esc = M.esc, CFG = M.CFG, LIM = M.LIM, KEYS = M.KEYS;
  var form = document.getElementById('join-form');
  if (!form) return;
  function $(x) { return document.getElementById(x); }
  var ABOUT_MAX = LIM.aboutMax || 240;
  var MIN_AUD = LIM.minAudience || 1000;
  var MAX_N = LIM.maxNiches || 3;
  var plats = M.list('platforms');

  /* ---------- controls ---------- */
  M.list('cities').forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.textContent = c.name; $('f-city').appendChild(o); });
  $('niche-chips').innerHTML = M.list('niches').map(function (n, i) {
    return '<label class="check-chip"><input type="checkbox" name="niche" value="' + esc(n.id) + '"' + (i === 0 ? ' id="f-niche"' : '') + '><i data-lucide="' + esc(n.icon) + '" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(n.short) + '</span></label>';
  }).join('');
  $('plat-inputs').innerHTML = plats.map(function (p, i) {
    return '<div class="plat-input"><label class="check-chip"><input type="checkbox" name="plat" value="' + esc(p.id) + '"' + (i === 0 ? ' id="f-platforms"' : '') + '><i data-lucide="' + esc(p.icon) + '" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(p.name) + '</span></label>' +
      '<input name="aud-' + esc(p.id) + '" class="field field--sm" type="text" inputmode="numeric" maxlength="9" placeholder="Audience" aria-label="' + esc(p.name) + ' followers or subscribers"></div>';
  }).join('');
  $('creator-faq').innerHTML = M.faqHtml(M.list('faqs').filter(function (f) { return f.for === 'creator'; }), 'cfaq');
  M.counter(form.elements.about, $('about-count'), ABOUT_MAX);

  /* ---------- draft ---------- */
  var TEXT = ['name', 'handle', 'phone', 'email', 'city', 'rate', 'link1', 'link2', 'link3', 'about'];
  function checked(name) { return Array.prototype.map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; }); }
  function num(v) { var s = String(v || '').replace(/[৳,\s]/g, ''); return /^\d+$/.test(s) ? Number(s) : (s ? NaN : 0); }
  function collect() {
    var d = {};
    TEXT.forEach(function (k) { d[k] = String(form.elements[k].value || '').trim(); });
    d.handle = d.handle.replace(/^@+/, '');
    d.lang = checked('lang'); d.niche = checked('niche'); d.plat = checked('plat');
    d.aud = {};
    plats.forEach(function (p) { d.aud[p.id] = String(form.elements['aud-' + p.id].value || '').trim(); });
    d.aboutRaw = form.elements.about.value;
    return d;
  }
  function fill(d) {
    if (!d || typeof d !== 'object') return;
    TEXT.forEach(function (k) { if (typeof d[k] === 'string') form.elements[k].value = d[k].slice(0, 400); });
    ['lang', 'niche', 'plat'].forEach(function (k) {
      var v = Array.isArray(d[k]) ? d[k] : [];
      form.querySelectorAll('input[name="' + k + '"]').forEach(function (i) { i.checked = v.indexOf(i.value) !== -1; });
    });
    if (d.aud && typeof d.aud === 'object') plats.forEach(function (p) { if (typeof d.aud[p.id] === 'string') form.elements['aud-' + p.id].value = d.aud[p.id]; });
  }
  fill(M.read(KEYS.join, null));
  form.elements.about.dispatchEvent(new Event('input'));
  var save = M.debounce(function () { var d = collect(); delete d.aboutRaw; M.write(KEYS.join, d); }, 250);
  form.addEventListener('input', function (e) {
    var m = /^aud-(\w+)$/.exec(e.target.name || '');
    if (m) { var box = form.querySelector('input[name="plat"][value="' + m[1] + '"]'); if (box && e.target.value.trim()) box.checked = true; }
    save();
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'niche' && checked('niche').length > MAX_N) { e.target.checked = false; M.toast('Pick up to ' + MAX_N + ' niches', 'error'); }
    save();
  });

  /* ---------- validation ---------- */
  function validate(d) {
    var errs = [];
    if (d.name.length < 2) errs.push({ field: 'name', msg: 'Enter your full name.' });
    if (!/^[A-Za-z0-9._]{2,40}$/.test(d.handle)) errs.push({ field: 'handle', msg: 'Enter your handle using letters, numbers, dots or underscores.' });
    if (!M.validPhone(d.phone)) errs.push({ field: 'phone', msg: 'Enter a Bangladesh mobile number like 01712345678.' });
    if (d.email && !M.validEmail(d.email)) errs.push({ field: 'email', msg: 'Check the email address, or leave it empty.' });
    if (!d.city) errs.push({ field: 'city', msg: 'Choose your city.' });
    if (!d.lang.length) errs.push({ field: 'lang', msg: 'Pick at least one language.' });
    if (!d.niche.length || d.niche.length > MAX_N) errs.push({ field: 'niche', msg: 'Pick one to ' + MAX_N + ' niches.' });
    var bad = d.plat.filter(function (id) { var n = num(d.aud[id]); return !(n > 0); });
    var big = d.plat.filter(function (id) { return num(d.aud[id]) >= MIN_AUD; });
    if (!d.plat.length) errs.push({ field: 'platforms', msg: 'Tick at least one platform and add its audience size.' });
    else if (bad.length) errs.push({ field: 'platforms', msg: 'Add a number for ' + bad.map(function (id) { return (M.platform(id) || {}).name; }).join(', ') + '.' });
    else if (!big.length) errs.push({ field: 'platforms', msg: 'You need at least ' + M.num(MIN_AUD) + ' followers on one platform to join.' });
    var r = num(d.rate);
    if (!(r >= 500)) errs.push({ field: 'rate', msg: 'Enter your starting rate in taka (500 or more).' });
    if (!M.validUrl(d.link1)) errs.push({ field: 'link1', msg: 'Add a link to one of your posts, starting with https://' });
    ['link2', 'link3'].forEach(function (k) { if (d[k] && !M.validUrl(d[k])) errs.push({ field: k, msg: 'Check the extra link, or leave it empty.' }); });
    if (d.aboutRaw.length > ABOUT_MAX) errs.push({ field: 'about', msg: 'Keep “about” under ' + ABOUT_MAX + ' characters.' });
    if (!form.elements.consent.checked) errs.push({ field: 'consent', msg: 'Please tick the box to confirm.' });
    return errs;
  }

  /* ---------- message ---------- */
  function message(refNo, d, about) {
    var L = ['🌟 CREATOR APPLICATION — Ref: ' + refNo];
    L.push('👤 Name: ' + d.name + ' · @' + d.handle + ' · 📍 ' + M.city(d.city));
    L.push('📞 ' + M.normPhone(d.phone) + (d.email ? ' · ✉️ ' + d.email : ''));
    L.push('🏷️ Niches: ' + d.niche.map(function (id) { var n = M.niche(id); return n ? n.short : id; }).join(', ') + ' · 🗣️ Languages: ' + M.langText(d.lang));
    L.push('📱 Platforms: ' + plats.filter(function (p) { return d.plat.indexOf(p.id) !== -1; }).map(function (p) { return p.name + ' ' + M.num(num(d.aud[p.id])); }).join(' · '));
    L.push('💰 Reel from: ' + M.money(num(d.rate)));
    var links = [d.link1, d.link2, d.link3].filter(Boolean);
    L.push('🔗 Links: ' + links.join(' · '));
    about = String(about === undefined ? d.about : about).replace(/\s+/g, ' ').trim();
    if (about) L.push('📝 About: ' + about);
    return L.join('\n');
  }
  function fit(refNo, d) {
    var about = d.about, msg = message(refNo, d, about);
    while (encodeURIComponent(msg).length > 1800 && about.length > 20) { about = M.clip(about, Math.floor(about.length * 0.8)); msg = message(refNo, d, about); }
    return msg;
  }

  /* ---------- submit ---------- */
  var box = $('join-errors'), last = null;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = collect();
    var errs = validate(d);
    M.showErrors(form, box, errs);
    if (errs.length) return;
    var refNo = M.ref();
    var msg = fit(refNo, d);
    var url = M.waUrl(msg, CFG.creatorWhatsapp);
    last = { ref: refNo, msg: msg, url: url };
    try { window.open(url, '_blank', 'noopener'); } catch (err) { /* ignore */ }
    $('join-ref').textContent = refNo;
    $('join-msg').textContent = msg;
    $('join-open').setAttribute('href', url);
    form.hidden = true;
    var s = $('join-success');
    s.hidden = false;
    try { s.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'start' }); } catch (err) { /* ignore */ }
    s.focus();
  });
  $('join-copy').addEventListener('click', function () { if (last) M.copyText(last.msg, 'Application copied'); });
  $('join-again').addEventListener('click', function () { $('join-success').hidden = true; form.hidden = false; form.elements.name.focus(); });
  $('join-clear').addEventListener('click', function () {
    form.reset(); M.remove(KEYS.join); M.showErrors(form, box, []);
    form.elements.about.dispatchEvent(new Event('input'));
    M.toast('Form cleared', 'info');
  });
  M.icons();
  M.initReveal();
})();
