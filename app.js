'use strict';

const el = id => document.getElementById(id);
const storageKey = 'be-bruto-netto.language';
const stateKey = 'be-bruto-netto.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  year: '2026',
  direction: 'gross_to_net',
  period: 'month',
  salaryCents: 350000,
  municipalPct: 7.0,
  regimePct: 100,
  children: 0,
  workerType: 'bediende',
  months: 12
});

let state = loadState();
let undoSnapshot = null;
let undoType = '';
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? (options.canUndo ? 4500 : 1800);
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (toastUndo) toastUndo.hidden = !options.canUndo;
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (toastUndo) toastUndo.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {}
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(cents, lang) {
  const locale = lang === 'nl' ? 'nl-BE' : 'en-IE';
  const sign = cents < 0 ? '−' : '';
  const abs = Math.abs(cents) / 100;
  return sign + '€ ' + abs.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatInputEur(cents, lang) {
  const val = cents / 100;
  if (lang === 'nl') {
    return Number.isInteger(val) ? String(val) : val.toFixed(2).replace('.', ',');
  }
  return Number.isInteger(val) ? String(val) : val.toFixed(2);
}

function fmtTemplate(str, vars) {
  let out = String(str || '');
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll('{' + k + '}', String(v));
  return out;
}

function updateLawBanner() {
  const banner = el('lawReviewBanner');
  if (!banner) return;
  banner.hidden = !isLawReviewDue(new Date());
}

function syncFormControlsFromState() {
  const lang = currentLang();
  el('salaryInput').value = formatInputEur(state.salaryCents, lang);
  el('municipalInput').value = String(state.municipalPct);
  el('regimeSelect').value = String(state.regimePct);
  el('childrenSelect').value = String(state.children);
  el('workerTypeSelect').value = state.workerType;
  el('monthsSelect').value = String(state.months);
}

function checkSalary() {
  const input = el('salaryInput');
  const cents = parseEuroToCents(input.value);
  const invalid = cents === null;
  input.setAttribute('aria-invalid', String(invalid));
  el('salaryError').textContent = invalid ? (currentLang() === 'nl' ? 'Ongeldig bedrag' : 'Invalid amount') + ' (€ 0 – 1 000 000)' : '';
  for (const id of ['printBtn', 'copyBtn', 'tabBreakdown']) el(id).disabled = invalid;
  document.body.classList.toggle('invalid-salary', invalid);
  return cents;
}

function render() {
  if (checkSalary() === null) return;
  const lang = currentLang();
  const t = messages[lang];
  const res = evaluatePayroll(state);
  const m = res.monthly;
  const a = res.annual;

  // Toggle buttons & labels
  const isGrossToNet = state.direction === 'gross_to_net';
  el('dirGrossToNet').setAttribute('aria-pressed', String(isGrossToNet));
  el('dirGrossToNet').classList.toggle('is-selected', isGrossToNet);
  el('dirNetToGross').setAttribute('aria-pressed', String(!isGrossToNet));
  el('dirNetToGross').classList.toggle('is-selected', !isGrossToNet);

  const isMonth = state.period === 'month';
  el('periodMonth').setAttribute('aria-pressed', String(isMonth));
  el('periodMonth').classList.toggle('is-selected', isMonth);
  el('periodYear').setAttribute('aria-pressed', String(!isMonth));
  el('periodYear').classList.toggle('is-selected', !isMonth);

  el('year2026').setAttribute('aria-pressed', String(state.year === '2026'));
  el('year2026').classList.toggle('is-selected', state.year === '2026');
  el('year2025').setAttribute('aria-pressed', String(state.year === '2025'));
  el('year2025').classList.toggle('is-selected', state.year === '2025');

  el('salaryLabel').textContent = isGrossToNet ? t.salaryLabelGross : t.salaryLabelNet;
  el('taxYearPill').textContent = state.year;

  for (const btn of document.querySelectorAll('.preset-btn')) {
    const pCents = Number(btn.dataset.preset);
    const locale = lang === 'nl' ? 'nl-BE' : 'en-IE';
    btn.textContent = '€ ' + (pCents / 100).toLocaleString(locale, { maximumFractionDigits: 0 });
    btn.classList.toggle('is-active', isMonth && state.salaryCents === pCents);
  }
  for (const btn of document.querySelectorAll('.mun-chip')) {
    const mun = Number(btn.dataset.mun);
    btn.classList.toggle('is-active', Math.abs(state.municipalPct - mun) < 0.05);
  }

  // Hero & Mobile Hero
  const headlineCents = isGrossToNet ? m.netCents : m.grossCents;
  const headlineText = formatEur(headlineCents, lang);
  el('heroLabel').textContent = isGrossToNet ? t.heroTitleNet : t.heroTitleGross;
  el('mobileHeroLabel').textContent = isGrossToNet ? t.heroTitleNet : t.heroTitleGross;
  el('heroNet').textContent = headlineText;
  el('mobileHeroNet').textContent = headlineText;
  el('heroBadge').textContent = `${state.year} · ${state.regimePct}%`;

  const takeHomeStr = res.takeHomePct.toFixed(1);
  el('mobileHeroRatio').textContent = `${takeHomeStr}%`;
  el('heroAnnualLine').textContent = fmtTemplate(t.heroAnnualLine, {
    annualNet: formatEur(a.netCents, lang),
    annualGross: formatEur(a.grossCents, lang)
  });
  el('heroRatioLine').textContent = fmtTemplate(t.heroRatioLine, {
    takeHome: takeHomeStr,
    marginal: res.marginalRatePct
  });

  // Stacked bar widths
  const grossSafe = m.grossCents > 0 ? m.grossCents : 1;
  const netPct = Math.max(0, (m.netCents / grossSafe) * 100);
  const rszPct = Math.max(0, (m.netRszCents / grossSafe) * 100);
  const taxPct = Math.max(0, (m.totalTaxCents / grossSafe) * 100);
  const bbszPct = Math.max(0, Math.max(0, 100 - netPct - rszPct - taxPct));
  el('barNet').style.width = netPct.toFixed(2) + '%';
  el('barRsz').style.width = rszPct.toFixed(2) + '%';
  el('barTax').style.width = taxPct.toFixed(2) + '%';
  el('barBbsz').style.width = bbszPct.toFixed(2) + '%';

  // KPI strip
  el('kpiGross').textContent = formatEur(m.grossCents, lang);
  el('kpiRsz').textContent = formatEur(m.netRszCents, lang);
  el('kpiTax').textContent = formatEur(m.totalTaxCents, lang);
  el('kpiBbsz').textContent = formatEur(m.bbszCents, lang);

  // Waterfall table
  const wfRows = [
    { label: t.rowGross, mo: m.grossCents, yr: a.grossCents, cls: '' },
    { label: t.rowRszGross, mo: -m.grossRszCents, yr: -Math.round(m.grossRszCents * state.months), cls: 'is-sub' },
    ...(m.socialWerkbonusCents > 0 ? [{ label: t.rowSocialBonus, mo: m.socialWerkbonusCents, yr: Math.round(m.socialWerkbonusCents * state.months), cls: 'is-credit' }] : []),
    { label: t.rowRszNet, mo: -m.netRszCents, yr: -a.netRszCents, cls: '' },
    { label: t.rowTaxableGross, mo: m.taxableGrossCents, yr: a.taxableGrossCents, cls: 'is-sub' },
    { label: t.rowForfait, mo: -Math.round(a.forfaitCents / state.months), yr: -a.forfaitCents, cls: 'is-sub' },
    { label: t.rowNetTaxable, mo: Math.round(a.netTaxableCents / state.months), yr: a.netTaxableCents, cls: 'is-sub' },
    { label: t.rowGrossIpp, mo: -Math.round(a.grossIppCents / state.months), yr: -a.grossIppCents, cls: 'is-sub' },
    { label: t.rowTaxFree, mo: Math.round(a.taxFreeCreditCents / state.months), yr: a.taxFreeCreditCents, cls: 'is-credit' },
    ...(a.fiscalWerkbonusCents > 0 ? [{ label: t.rowFiscalBonus, mo: Math.round(a.fiscalWerkbonusCents / state.months), yr: a.fiscalWerkbonusCents, cls: 'is-credit' }] : []),
    { label: t.rowFedIpp, mo: -m.federalIppCents, yr: -a.federalIppCents, cls: '' },
    { label: `${t.rowMunicipal} (${state.municipalPct}%)`, mo: -m.municipalCents, yr: -a.municipalCents, cls: '' },
    { label: t.rowBbsz, mo: -m.bbszCents, yr: -a.bbszCents, cls: '' },
    { label: t.rowNet, mo: m.netCents, yr: a.netCents, cls: 'is-total' },
    { label: t.rowEmployerCost, mo: m.employerCostCents, yr: Math.round(m.employerCostCents * state.months), cls: 'is-employer' }
  ];

  const tbody = el('waterfallBody');
  tbody.textContent = '';
  for (const r of wfRows) {
    const tr = document.createElement('tr');
    if (r.cls) tr.className = r.cls;
    const td1 = document.createElement('td');
    td1.textContent = r.label;
    const td2 = document.createElement('td');
    td2.className = 'num';
    td2.dir = 'ltr';
    td2.textContent = formatEur(r.mo, lang);
    const td3 = document.createElement('td');
    td3.className = 'num';
    td3.dir = 'ltr';
    td3.textContent = formatEur(r.yr, lang);
    tr.append(td1, td2, td3);
    tbody.append(tr);
  }

  // Progressive IPP brackets
  const bList = el('bracketsList');
  bList.textContent = '';
  const maxSlice = Math.max(1, ...res.bracketSlices.map(b => b.sliceIncomeCents));
  for (const b of res.bracketSlices) {
    const row = document.createElement('div');
    row.className = 'bracket-row';
    const head = document.createElement('div');
    head.className = 'bracket-head';

    const left = document.createElement('span');
    let rangeStr;
    if (b.fromCents === 0) {
      rangeStr = fmtTemplate(t.bracketUpTo, { to: formatEur(b.upToCents, lang) });
    } else if (!Number.isFinite(b.upToCents)) {
      rangeStr = fmtTemplate(t.bracketAbove, { from: formatEur(b.fromCents, lang) });
    } else {
      rangeStr = fmtTemplate(t.bracketRange, {
        from: formatEur(b.fromCents, lang),
        to: formatEur(b.upToCents, lang)
      });
    }
    const rateStrong = document.createElement('strong');
    rateStrong.className = 'bracket-rate';
    rateStrong.textContent = `${b.ratePct}% `;
    left.append(rateStrong, document.createTextNode(rangeStr));

    const right = document.createElement('span');
    right.dir = 'ltr';
    right.textContent = fmtTemplate(t.bracketTax, { tax: formatEur(b.sliceTaxCents, lang) });
    head.append(left, right);

    const track = document.createElement('div');
    track.className = 'bracket-track';
    const fill = document.createElement('div');
    fill.className = 'bracket-fill';
    const fillPct = b.sliceIncomeCents > 0
      ? (Number.isFinite(b.upToCents)
        ? Math.min(100, (b.sliceIncomeCents / (b.upToCents - b.fromCents)) * 100)
        : Math.min(100, (b.sliceIncomeCents / maxSlice) * 100))
      : 0;
    fill.style.width = fillPct.toFixed(1) + '%';
    track.append(fill);

    row.append(head, track);
    bList.append(row);
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle + ' (BE)';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'be-bruto-netto', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  updateLawBanner();
  syncFormControlsFromState();
  render();
}

// Mobile tabs
function setActiveTab(tabName) {
  const calcActive = tabName === 'calc';
  el('tabCalc').setAttribute('aria-selected', String(calcActive));
  el('tabBreakdown').setAttribute('aria-selected', String(!calcActive));
  el('panelCalc').classList.toggle('is-active', calcActive);
  el('panelBreakdown').classList.toggle('is-active', !calcActive);
}
el('tabCalc').onclick = () => setActiveTab('calc');
el('tabBreakdown').onclick = () => setActiveTab('breakdown');
el('mobileSeeDetails').onclick = () => setActiveTab('breakdown');

// Direction, period, year
el('dirGrossToNet').onclick = () => { state = normalizeConfig({ ...state, direction: 'gross_to_net' }); saveState(); render(); };
el('dirNetToGross').onclick = () => { state = normalizeConfig({ ...state, direction: 'net_to_gross' }); saveState(); render(); };
el('periodMonth').onclick = () => { state = normalizeConfig({ ...state, period: 'month' }); saveState(); render(); };
el('periodYear').onclick = () => { state = normalizeConfig({ ...state, period: 'year' }); saveState(); render(); };
el('year2026').onclick = () => { state = normalizeConfig({ ...state, year: '2026' }); saveState(); render(); };
el('year2025').onclick = () => { state = normalizeConfig({ ...state, year: '2025' }); saveState(); render(); };

// Live salary & municipal tax input
el('salaryInput').oninput = () => {
  const cents = checkSalary();
  if (cents === null) return;
  state = normalizeConfig({ ...state, salaryCents: cents });
  saveState();
  render();
};
el('municipalInput').oninput = () => {
  const val = Number(el('municipalInput').value);
  if (Number.isFinite(val)) {
    state = normalizeConfig({ ...state, municipalPct: val });
    saveState();
    render();
  }
};
el('municipalInput').onblur = () => {
  el('municipalInput').value = String(state.municipalPct);
};

for (const btn of document.querySelectorAll('.preset-btn')) {
  btn.onclick = () => {
    const pCents = Number(btn.dataset.preset);
    state = normalizeConfig({ ...state, period: 'month', salaryCents: pCents });
    saveState();
    syncFormControlsFromState();
    render();
  };
}
for (const btn of document.querySelectorAll('.mun-chip')) {
  btn.onclick = () => {
    const mun = Number(btn.dataset.mun);
    state = normalizeConfig({ ...state, municipalPct: mun });
    saveState();
    el('municipalInput').value = String(state.municipalPct);
    render();
  };
}

// Exceptions controls
el('regimeSelect').onchange = () => { state = normalizeConfig({ ...state, regimePct: Number(el('regimeSelect').value) }); saveState(); render(); };
el('childrenSelect').onchange = () => { state = normalizeConfig({ ...state, children: Number(el('childrenSelect').value) }); saveState(); render(); };
el('workerTypeSelect').onchange = () => { state = normalizeConfig({ ...state, workerType: el('workerTypeSelect').value }); saveState(); render(); };
el('monthsSelect').onchange = () => { state = normalizeConfig({ ...state, months: Number(el('monthsSelect').value) }); saveState(); render(); };

// Copy, Print, Reset & Undo
async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

el('copyBtn').onclick = async () => {
  const lang = currentLang();
  const t = messages[lang];
  const res = evaluatePayroll(state);
  const m = res.monthly;
  const summary = [
    `${t.appTitle} (${state.year}, BE)`,
    `${t.rowGross}: ${formatEur(m.grossCents, lang)}`,
    `${t.rowRszNet}: ${formatEur(-m.netRszCents, lang)}`,
    `${t.rowFedIpp}: ${formatEur(-m.federalIppCents, lang)}`,
    `${t.rowMunicipal} (${state.municipalPct}%): ${formatEur(-m.municipalCents, lang)}`,
    `${t.rowBbsz}: ${formatEur(-m.bbszCents, lang)}`,
    `${t.rowNet}: ${formatEur(m.netCents, lang)} (${res.takeHomePct.toFixed(1)}%)`
  ].join('\n');
  const ok = await copyText(summary);
  showToast(ok ? t.copyDone : t.shareFailed);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  undoSnapshot = { ...state };
  undoType = 'sample';
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  syncFormControlsFromState();
  render();
  showToast(t.resetDone, { canUndo: true });
};

el('resetAllBtn').onclick = () => {
  const t = messages[currentLang()];
  undoSnapshot = { state: { ...state }, lang: choice };
  undoType = 'all';
  try {
    localStorage.removeItem(stateKey);
    localStorage.removeItem(storageKey);
  } catch {}
  choice = undefined;
  state = normalizeConfig(DEFAULT_STATE);
  if (dialog.open) dialog.close();
  translate();
  showToast(t.resetAllDone, { canUndo: true });
};

toastUndo.onclick = () => {
  if (!undoSnapshot) return;
  if (undoType === 'all') {
    state = normalizeConfig(undoSnapshot.state);
    choice = undoSnapshot.lang;
    try {
      if (choice) localStorage.setItem(storageKey, choice);
      else localStorage.removeItem(storageKey);
    } catch {}
    saveState();
    translate();
  } else {
    state = normalizeConfig(undoSnapshot);
    saveState();
    syncFormControlsFromState();
    render();
  }
  undoSnapshot = null;
  toast.classList.remove('show');
  toastUndo.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Language & Help dialog
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('shareBtn');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${t.shareSummary} ${url}` : t.shareSummary;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: t.shareSummary, url } : { title, text: t.shareSummary });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(summary);
    showToast(ok ? t.shareCopied : t.shareFailed);
  };
}

translate();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
