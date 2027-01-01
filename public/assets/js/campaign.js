/* ============================================================
   FANFOLD — campaign brief builder: packs, line-up steppers,
   add-ons, live estimate receipt, details draft, validation,
   WhatsApp brief message and success screen.
   ============================================================ */
(function () {
  'use strict';
  var M = window.Market;
  if (!M) return;
  var esc = M.esc, CFG = M.CFG, LIM = M.LIM, FEES = M.FEES;
  var form = document.getElementById('brief-form');
  if (!form) return;
  function $(x) { return document.getElementById(x); }
  var MAXQ = LIM.maxQty || 5;
  var MAXC = LIM.maxCreators || 8;
  var NOTES_MAX = LIM.notesMax || 300;
  var FIELDS = ['brand', 'contact', 'phone', 'email', 'category', 'goal', 'start', 'weeks', 'budget', 'notes'];

  /* ---------- static bits from config ---------- */
  $('fee-note').textContent = Math.round((FEES.serviceRate || 0.1) * 100) + '%, or ' + Math.round((FEES.bulkRate || 0.08) * 100) + '% from ' + (FEES.bulkFrom || 5) + ' creators';
  var cat = $('f-category');
  (CFG.categories || []).forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c; cat.appendChild(o); });
  var weeks = $('f-weeks');
  for (var w = 1; w <= (LIM.maxWeeks || 8); w++) { var o = document.createElement('option'); o.value = String(w); o.textContent = M.plural(w, 'week'); weeks.appendChild(o); }
  weeks.value = '2';
  $('goal-chips').innerHTML = (CFG.goals || []).map(function (g, i) {
    return '<label><input type="radio" name="goal" value="' + esc(g) + '"' + (i === 0 ? ' id="f-goal"' : '') + '><span>' + esc(g) + '</span></label>';
  }).join('');
  var minStart = M.addDays(M.today(), LIM.leadDays || 3);
  var maxStart = M.addDays(M.today(), LIM.startWindowDays || 120);
  var start = $('f-start');
  start.setAttribute('min', M.isoDay(minStart));
  start.setAttribute('max', M.isoDay(maxStart));
  $('start-hint').textContent = 'Earliest ' + M.fmtDate(minStart, true) + ' (creators need ' + (LIM.leadDays || 3) + ' days to plan).';

  /* ---------- details draft ---------- */
  function collect() {
    var d = {};
    FIELDS.forEach(function (k) {
      if (k === 'goal') { var g = form.querySelector('input[name="goal"]:checked'); d.goal = g ? g.value : ''; return; }
      var el = form.elements[k];
      d[k] = el ? String(el.value || '').trim() : '';
    });
    d.notesRaw = form.elements.notes.value;
    return d;
  }
  function fill(details) {
    FIELDS.forEach(function (k) {
      var v = details[k];
      if (typeof v !== 'string') return;
      if (k === 'goal') { form.querySelectorAll('input[name="goal"]').forEach(function (i) { i.checked = i.value === v; }); return; }
      var el = form.elements[k];
      if (!el) return;
      if (el.tagName.toLowerCase() === 'select') { if (Array.prototype.some.call(el.options, function (op) { return op.value === v; })) el.value = v; }
      else el.value = v;
    });
  }
  fill(M.brief.get().details);
  M.counter(form.elements.notes, $('notes-count'), NOTES_MAX);
  var saveDraft = M.debounce(function () { var d = collect(); delete d.notesRaw; M.brief.setDetails(d); }, 250);
  form.addEventListener('input', function (e) { if (e.target.name && FIELDS.indexOf(e.target.name) !== -1) { saveDraft(); if (e.target.name === 'budget') renderEstimate(); } });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'addon') { M.brief.setAddon(e.target.value, e.target.checked); return; }
    if (e.target.name && FIELDS.indexOf(e.target.name) !== -1) { saveDraft(); if (e.target.name === 'budget') renderEstimate(); }
  });

  /* ---------- packs ---------- */
  function renderPacks() {
    var cur = M.brief.get().pack;
    $('pack-picker').innerHTML = (CFG.packs || []).map(function (p) {
      var on = cur === p.id;
      return '<button type="button" class="pack-pick' + (on ? ' is-on' : '') + '" data-pick-pack="' + esc(p.id) + '" aria-pressed="' + on + '">' +
        '<span class="font-bold">' + esc(p.name) + '</span><span class="text-xs">' + esc(p.sticker) + ' · ' + esc(M.money(M.packEstimate(p).total)) + '</span></button>';
    }).join('');
  }
  var pendingPack = null;
  function askPack(id, trigger) {
    var p = M.pack(id);
    if (!p) return;
    if (!M.brief.count()) { usePack(id); return; }
    pendingPack = id;
    $('pack-dialog-text').textContent = 'Your ' + M.plural(M.brief.count(), 'creator') + ' and add-ons will be replaced by ' + p.name + ' (' + M.plural(p.lineup.length, 'creator') + '). Your campaign details stay.';
    M.openOverlay('pack-dialog', trigger);
  }
  function usePack(id) {
    var p = M.pack(id);
    if (!p || !M.brief.applyPack(id)) return;
    M.toast(p.name + ' added to your brief', 'success');
  }
  $('pack-confirm').addEventListener('click', function () {
    var id = pendingPack; pendingPack = null;
    M.closeOverlay('pack-dialog');
    if (id) usePack(id);
  });

  /* ---------- line-up ---------- */
  function rowHtml(row) {
    var c = M.creator(row.id);
    if (!c) return '';
    var sum = 0;
    var steps = M.offered(c).map(function (d) {
      var q = row.items[d.id] || 0;
      sum += q * c.rates[d.id];
      return '<li class="del-step' + (q ? ' is-picked' : '') + '"><span class="min-w-0 flex-1"><span class="font-semibold">' + esc(d.short) + '</span> <span class="text-xs text-muted">' + esc(M.money(c.rates[d.id])) + ' each</span></span>' +
        '<span class="stepper stepper--sm" role="group" aria-label="' + esc(d.short) + ' for ' + esc(c.name) + '">' +
          '<button type="button" data-q="-1" data-id="' + esc(c.id) + '" data-del="' + esc(d.id) + '" aria-label="One fewer ' + esc(d.short) + ' for ' + esc(c.name) + '"' + (q <= 0 ? ' disabled' : '') + '><i data-lucide="minus" class="h-3.5 w-3.5" aria-hidden="true"></i></button>' +
          '<output>' + q + '</output>' +
          '<button type="button" data-q="1" data-id="' + esc(c.id) + '" data-del="' + esc(d.id) + '" aria-label="One more ' + esc(d.short) + ' for ' + esc(c.name) + '"' + (q >= MAXQ ? ' disabled' : '') + '><i data-lucide="plus" class="h-3.5 w-3.5" aria-hidden="true"></i></button>' +
        '</span></li>';
    }).join('');
    var none = !Object.keys(row.items).length;
    return '<li class="lineup-row' + (none ? ' is-empty' : '') + '" data-row="' + esc(c.id) + '">' +
      '<a href="/creator?id=' + encodeURIComponent(c.id) + '" class="lineup-thumb" style="--tilt:' + M.tilt(c.id) + 'deg" tabindex="-1" aria-hidden="true">' + M.avatarImg(c, 120, 140) + '</a>' +
      '<div class="min-w-0 flex-1">' +
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div class="min-w-0"><a href="/creator?id=' + encodeURIComponent(c.id) + '" class="lineup-name">' + esc(c.name) + '</a>' +
            '<p class="text-xs text-muted">@' + esc(c.handle) + ' · ' + esc(M.tier(c).name) + ' · ' + esc(M.city(c.city)) + '</p></div>' +
          '<span class="lineup-total">' + esc(M.money(sum)) + '</span>' +
        '</div>' +
        '<ul class="del-steps" role="list">' + steps + '</ul>' +
        (none ? '<p class="row-warn"><i data-lucide="circle-alert" class="h-4 w-4" aria-hidden="true"></i>Pick at least one deliverable, or remove ' + esc(c.name.split(' ')[0]) + '.</p>' : '') +
      '</div>' +
      '<button type="button" class="icon-btn icon-btn--sm" data-remove-row="' + esc(c.id) + '" aria-label="Remove ' + esc(c.name) + ' from brief"><i data-lucide="x" class="h-4 w-4" aria-hidden="true"></i></button>' +
    '</li>';
  }
  function focusKey(el) {
    if (!el || !el.getAttribute) return null;
    if (el.hasAttribute('data-q')) return '[data-q="' + el.getAttribute('data-q') + '"][data-id="' + el.getAttribute('data-id') + '"][data-del="' + el.getAttribute('data-del') + '"]';
    return null;
  }
  function renderLineup() {
    var rows = M.brief.lineup();
    var key = focusKey(document.activeElement);
    $('lineup').innerHTML = rows.map(rowHtml).join('');
    $('lineup-empty').hidden = rows.length > 0;
    $('lineup-count').textContent = rows.length + ' / ' + MAXC;
    $('clear-lineup').hidden = rows.length === 0;
    var sl = M.shortlist.list().filter(function (id) { return !M.brief.has(id); });
    $('add-shortlist-label').textContent = sl.length ? 'Add shortlisted (' + sl.length + ')' : 'Shortlist is in your brief';
    $('add-shortlist').disabled = sl.length === 0;
    if (key) {
      var again = document.querySelector('#lineup ' + key);
      if (again && !again.disabled) again.focus();
      else if (again) { var sib = again.parentNode.querySelector('button:not([disabled])'); if (sib) sib.focus(); }
    }
  }
  $('lineup').addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]');
    if (q) {
      var id = q.getAttribute('data-id'), del = q.getAttribute('data-del');
      var row = M.brief.lineup().filter(function (r) { return r.id === id; })[0];
      if (!row) return;
      M.brief.setItem(id, del, (row.items[del] || 0) + Number(q.getAttribute('data-q')));
      return;
    }
    var rm = e.target.closest('[data-remove-row]');
    if (rm) {
      var rid = rm.getAttribute('data-remove-row'), c = M.creator(rid);
      var next = rm.closest('.lineup-row');
      next = next && (next.nextElementSibling || next.previousElementSibling);
      var nextId = next && next.getAttribute('data-row');
      M.brief.removeCreator(rid);
      if (c) M.toast(c.name + ' removed from your brief', 'info');
      var f = nextId && document.querySelector('[data-remove-row="' + nextId + '"]');
      (f || $('add-shortlist')).focus();
    }
  });
  $('add-shortlist').addEventListener('click', function () {
    var r = M.shortlistToBrief();
    if (r.full) M.toast('Added ' + r.added + '. A brief holds up to ' + MAXC + ' creators.', 'error');
    else if (r.added) M.toast(M.plural(r.added, 'creator') + ' added from your shortlist', 'success');
  });
  $('clear-lineup').addEventListener('click', function () {
    if (!M.brief.count()) return;
    M.brief.clearLineup();
    M.toast('Line-up cleared', 'info');
    $('add-shortlist').focus();
  });
  document.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('[data-pick-pack]');
    if (p) askPack(p.getAttribute('data-pick-pack'), p);
  });

  /* ---------- add-ons ---------- */
  $('addon-list').innerHTML = (CFG.addons || []).map(function (a) {
    return '<label class="addon-card"><input type="checkbox" name="addon" value="' + esc(a.id) + '">' +
      '<span class="addon-check" aria-hidden="true"><i data-lucide="check" class="h-3.5 w-3.5"></i></span>' +
      '<span class="min-w-0 flex-1"><span class="block font-bold">' + esc(a.name) + '</span><span class="block text-sm text-muted">' + esc(a.blurb) + '</span><span class="mt-1 block text-xs font-semibold text-pink">' + esc(a.note) + '</span></span>' +
      '<span class="addon-amt" data-addon-amt="' + esc(a.id) + '">৳0</span></label>';
  }).join('');
  function syncAddons(b) {
    form.querySelectorAll('input[name="addon"]').forEach(function (i) { i.checked = b.addons.indexOf(i.value) !== -1; });
  }

  /* ---------- estimate ---------- */
  function budgetValue() {
    var raw = String(form.elements.budget.value || '').replace(/[৳,\s]/g, '');
    if (!raw) return { empty: true, value: 0, ok: true };
    var ok = /^\d+$/.test(raw) && Number(raw) > 0;
    return { empty: false, value: ok ? Number(raw) : 0, ok: ok };
  }
  function leader(label, amount, cls) { return '<div class="leader ' + (cls || '') + '"><span>' + label + '</span><span class="leader-dots" aria-hidden="true"></span><span class="leader-amt">' + esc(M.money(amount)) + '</span></div>'; }
  function renderEstimate() {
    var b = M.brief.get();
    var est = M.estimate(b);
    var host = $('estimate');
    (CFG.addons || []).forEach(function (a) {
      var row = est.addons.filter(function (x) { return x.addon.id === a.id; })[0];
      var amt = row ? row.amount : M.estimate({ lineup: b.lineup, addons: [a.id] }).addonsTotal;
      var el = document.querySelector('[data-addon-amt="' + a.id + '"]');
      if (el) el.textContent = (row ? '' : '+') + M.money(amt);
    });
    if (!est.lines.length) {
      host.innerHTML = '<p class="receipt-empty">Add creators to see the estimate. Packs start from ' + esc(M.money(Math.min.apply(null, (CFG.packs || []).map(function (p) { return M.packEstimate(p).total; })))) + '.</p>';
    } else {
      var lines = est.lines.map(function (l) {
        return '<li><div class="leader"><span class="font-bold">' + esc(l.creator.name) + '</span><span class="leader-dots" aria-hidden="true"></span><span class="leader-amt">' + esc(M.money(l.total)) + '</span></div>' +
          '<p class="text-xs text-muted">' + esc(l.items.length ? l.items.map(function (i) { return i.qty + '× ' + i.name; }).join(', ') : 'No deliverable picked') + '</p></li>';
      }).join('');
      var bud = budgetValue(), budget = '';
      if (!bud.empty && bud.ok) {
        var diff = bud.value - est.total;
        budget = diff < 0
          ? '<p class="budget-warn" role="status"><i data-lucide="triangle-alert" class="h-4 w-4" aria-hidden="true"></i><span>Over your budget of ' + esc(M.money(bud.value)) + ' by <strong>' + esc(M.money(-diff)) + '</strong>.</span></p>'
          : '<p class="budget-ok"><i data-lucide="circle-check" class="h-4 w-4" aria-hidden="true"></i><span>' + esc(M.money(diff)) + ' left in your budget of ' + esc(M.money(bud.value)) + '.</span></p>';
      }
      host.innerHTML = '<ul class="receipt-lines" role="list">' + lines + '</ul>' +
        '<div class="receipt-sums">' +
          leader('Creator fees', est.creators) +
          est.addons.map(function (a) { return leader(esc(a.addon.name), a.amount, 'leader--sub'); }).join('') +
          leader('Service fee (' + Math.round(est.serviceRate * 100) + '%)', est.service) +
          leader('VAT ' + Math.round((FEES.vatRate || 0.15) * 100) + '% on fee + add-ons', est.vat) +
        '</div>' +
        '<div class="receipt-total"><span>Est. total</span><span id="est-total" data-cms-skip>' + esc(M.money(est.total)) + '</span></div>' +
        (est.count >= (FEES.bulkFrom || 5) ? '<p class="bulk-note"><i data-lucide="party-popper" class="h-4 w-4" aria-hidden="true"></i>' + (FEES.bulkFrom || 5) + '+ creators: service fee drops to ' + Math.round((FEES.bulkRate || 0.08) * 100) + '%.</p>' :
          '<p class="bulk-note bulk-note--muted">Add ' + ((FEES.bulkFrom || 5) - est.count) + ' more creator' + ((FEES.bulkFrom || 5) - est.count === 1 ? '' : 's') + ' with a deliverable for a ' + Math.round((FEES.bulkRate || 0.08) * 100) + '% service fee.</p>') +
        budget;
    }
    M.tick($('bar-total'), M.money(est.total));
    $('est-live').textContent = est.lines.length ? 'Estimated total ' + M.money(est.total) : 'No creators in the brief';
    M.icons();
    return est;
  }

  function renderAll() {
    var b = M.brief.get();
    renderPacks(); renderLineup(); syncAddons(b); renderEstimate();
    M.icons();
  }
  M.brief.onChange(renderAll);
  M.shortlist.onChange(renderLineup);

  /* ---------- validation ---------- */
  function validate(d) {
    var errs = [];
    var rows = M.brief.lineup();
    var withItems = rows.filter(function (r) { return Object.keys(r.items).length; });
    if (!withItems.length) errs.push({ field: 'lineup', msg: 'Add at least one creator with a deliverable.' });
    rows.filter(function (r) { return !Object.keys(r.items).length; }).forEach(function (r) {
      var c = M.creator(r.id); errs.push({ field: 'lineup', msg: (c ? c.name : r.id) + ' has no deliverable picked: add one or remove them.' });
    });
    if (d.brand.length < 2) errs.push({ field: 'brand', msg: 'Enter your brand or business name.' });
    if (d.contact.length < 2) errs.push({ field: 'contact', msg: 'Enter your name.' });
    if (!M.validPhone(d.phone)) errs.push({ field: 'phone', msg: 'Enter a Bangladesh mobile number like 01712345678.' });
    if (d.email && !M.validEmail(d.email)) errs.push({ field: 'email', msg: 'Check the email address, or leave it empty.' });
    if (!d.category) errs.push({ field: 'category', msg: 'Choose a product category.' });
    if (!d.goal) errs.push({ field: 'goal', msg: 'Choose the main goal.' });
    var sd = M.parseIso(d.start);
    if (!sd) errs.push({ field: 'start', msg: 'Choose a start date.' });
    else if (sd < minStart || sd > maxStart) errs.push({ field: 'start', msg: 'Pick a start date between ' + M.fmtDate(minStart) + ' and ' + M.fmtDate(maxStart) + '.' });
    var wk = Number(d.weeks);
    if (!(wk >= 1 && wk <= (LIM.maxWeeks || 8))) errs.push({ field: 'weeks', msg: 'Choose a duration.' });
    if (!budgetValue().ok) errs.push({ field: 'budget', msg: 'Write the budget as a number of taka, e.g. 80000.' });
    if (d.notesRaw.length > NOTES_MAX) errs.push({ field: 'notes', msg: 'Keep notes under ' + NOTES_MAX + ' characters.' });
    if (!form.elements.consent.checked) errs.push({ field: 'consent', msg: 'Please tick the box to confirm you understand this is a brief, not a booking.' });
    return errs;
  }

  /* ---------- message ---------- */
  function message(refNo, d, est, opts) {
    opts = opts || {};
    var b = M.brief.get();
    var L = ['📸 CREATOR CAMPAIGN BRIEF — Ref: ' + refNo];
    L.push('🏷️ Brand: ' + d.brand + ' · Category: ' + d.category);
    L.push('👤 Contact: ' + d.contact + ' · 📞 ' + M.normPhone(d.phone) + (d.email ? ' · ✉️ ' + d.email : ''));
    L.push('🎯 Goal: ' + d.goal + ' · 🗓️ Start: ' + M.fmtDate(d.start, true) + ' · ⏳ Weeks: ' + d.weeks);
    var lines = est.lines.filter(function (l) { return l.items.length; });
    L.push('👥 Line-up (' + lines.length + '):');
    lines.forEach(function (l, i) {
      L.push((i + 1) + '. ' + l.creator.name + (opts.noHandles ? '' : ' (@' + l.creator.handle + ')') + ' — ' + l.items.map(function (x) { return x.qty + '× ' + x.name; }).join(', ') + ' — ' + M.money(l.total));
    });
    if (est.addons.length) L.push('➕ Add-ons: ' + est.addons.map(function (a) { return a.addon.name + ' (' + M.money(a.amount) + ')'; }).join(', '));
    L.push('💰 Creators ' + M.money(est.creators) + (est.addonsTotal ? ' · Add-ons ' + M.money(est.addonsTotal) : '') + ' · Service ' + M.money(est.service) + ' · VAT ' + M.money(est.vat) + ' · Est. total ' + M.money(est.total));
    var bud = budgetValue();
    if (!bud.empty && bud.ok) L.push('💼 Budget: ' + M.money(bud.value));
    var notes = (opts.notes !== undefined ? opts.notes : d.notes).replace(/\s+/g, ' ').trim();
    if (notes) L.push('📝 Notes: ' + notes);
    L.push('Sample rates — please check dates and send the final quote.');
    if (b.pack && M.pack(b.pack) && opts.pack !== false) L.splice(4, 0, '📦 Started from: ' + M.pack(b.pack).name);
    return L.join('\n');
  }
  var LIMIT = 1800;
  function fitMessage(refNo, d, est) {
    var msg = message(refNo, d, est);
    if (encodeURIComponent(msg).length <= LIMIT) return msg;
    var notes = d.notes.replace(/\s+/g, ' ').trim();
    while (notes.length > 20) {
      notes = M.clip(notes, Math.floor(notes.length * 0.8));
      msg = message(refNo, d, est, { notes: notes });
      if (encodeURIComponent(msg).length <= LIMIT) return msg;
    }
    msg = message(refNo, d, est, { notes: notes, noHandles: true, pack: false });
    if (encodeURIComponent(msg).length <= LIMIT) return msg;
    return message(refNo, d, est, { notes: '', noHandles: true, pack: false });
  }

  /* ---------- submit + success ---------- */
  var box = $('brief-errors');
  var last = null;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = collect();
    var errs = validate(d);
    M.showErrors(form, box, errs);
    if (errs.length) return;
    var saveD = collect(); delete saveD.notesRaw; M.brief.setDetails(saveD);
    var est = M.estimate(M.brief.get());
    var refNo = M.ref();
    var msg = fitMessage(refNo, d, est);
    var url = M.waUrl(msg);
    last = { ref: refNo, msg: msg, url: url };
    M.pushSent({ ref: refNo, at: new Date().toISOString(), total: est.total, creators: est.count, brand: d.brand });
    try { window.open(url, '_blank', 'noopener'); } catch (err) { /* popup blocked: the button below still works */ }
    showSuccess();
  });
  function showSuccess() {
    if (!last) return;
    $('ok-ref').textContent = last.ref;
    $('ok-msg').textContent = last.msg;
    $('ok-open').setAttribute('href', last.url);
    var hist = M.read(M.KEYS.sent, []);
    hist = Array.isArray(hist) ? hist.filter(function (h) { return h && typeof h.ref === 'string'; }) : [];
    $('ok-history').innerHTML = hist.length > 1 ? '<h3 class="text-sm font-bold">Earlier briefs on this device</h3><ul class="history" role="list">' + hist.slice(1).map(function (h) {
      return '<li><span class="font-bold">' + esc(h.ref) + '</span><span class="text-muted">' + esc(h.brand || '') + ' · ' + esc(M.plural(Number(h.creators) || 0, 'creator')) + ' · ' + esc(M.money(h.total)) + '</span></li>';
    }).join('') + '</ul>' : '';
    $('builder').hidden = true;
    $('brief-bar').hidden = true;
    var s = $('brief-success');
    s.hidden = false;
    try { s.scrollIntoView({ behavior: M.reduced() ? 'auto' : 'smooth', block: 'start' }); } catch (err) { /* ignore */ }
    s.focus();
  }
  function showBuilder() {
    $('brief-success').hidden = true;
    $('builder').hidden = false;
    $('brief-bar').hidden = false;
  }
  $('ok-copy').addEventListener('click', function () { if (last) M.copyText(last.msg, 'Brief copied'); });
  $('ok-edit').addEventListener('click', function () { showBuilder(); $('f-lineup').focus(); });
  $('ok-new').addEventListener('click', function () {
    M.brief.clear();
    form.reset();
    weeks.value = '2';
    fill({});
    M.showErrors(form, box, []);
    showBuilder();
    $('f-lineup').focus();
    M.toast('New brief started', 'info');
  });

  /* ---------- boot ---------- */
  renderAll();
  var qp = M.param('pack');
  if (qp && M.pack(qp) && M.brief.get().pack !== qp) askPack(qp, $('pack-picker'));
})();
