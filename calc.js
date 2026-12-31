'use strict';

// Single-source-of-truth adapter delegating all Belgian Bruto-Netto payroll rules
// (FOD Financiën / RSZ - ONSS, 2025–2026) to the self-contained calculator-kit engine + descriptor.
// All monetary calculations are performed in exact BigInt integer eurocents.

const _isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const _CK = _isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const _DESCRIPTOR = _isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!_CK || !_DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const _kitEngine = _CK.createCalculatorEngine(_DESCRIPTOR);
const _P2026 = _DESCRIPTOR.params.be2026;
const _P2025 = _DESCRIPTOR.params.be2025;

const LAW_META = Object.freeze({
  region: _DESCRIPTOR.LAW_META.region,
  taxYear: _DESCRIPTOR.LAW_META.taxYear,
  effectiveFrom: '2025-01-01',
  reviewDue: _DESCRIPTOR.LAW_META.reviewDue,
  authority: 'FOD Financiën / RSZ (ONSS)',
  officialUrl: _DESCRIPTOR.LAW_META.officialUrl
});

const RSZ_RATE_BPS = Number(_P2026.rszRateBps);
const MAX_SALARY_CENTS = Number(_P2026.maxSalaryCents);

function _projectYearRules(p) {
  return Object.freeze({
    taxYearLabel: p.taxYearLabel,
    forfaitPct: Number(p.forfaitPct),
    forfaitCapCents: Number(p.forfaitCapCents),
    taxFreeBaseCents: Number(p.taxFreeBaseCents),
    fiscaleBonusCapCents: Number(p.fiscaleBonusCapCents),
    brackets: Object.freeze(
      p.ippTiers.map((tier, idx, arr) => Object.freeze({
        id: 'b' + String(Number(tier.rateNum) / 100),
        ratePct: Number(tier.rateNum) / 100,
        fromCents: idx === 0 ? 0 : Number(arr[idx - 1].upTo),
        upToCents: tier.upTo === null ? Infinity : Number(tier.upTo)
      }))
    )
  });
}

const YEAR_RULES = Object.freeze({
  '2026': _projectYearRules(_P2026),
  '2025': _projectYearRules(_P2025)
});

function parseUtcDate(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isLawReviewDue(nowDate = new Date()) {
  const dueMs = parseUtcDate(LAW_META.reviewDue);
  if (dueMs === null) return false;
  const currentUtcMs = Date.UTC(
    nowDate.getUTCFullYear(),
    nowDate.getUTCMonth(),
    nowDate.getUTCDate()
  );
  return currentUtcMs > dueMs;
}

function clampSalaryCents(cents, fallback = 350000) {
  const n = Number(cents);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_SALARY_CENTS, Math.max(0, Math.round(n)));
}

// Strict bilingual euro parser (nl-BE "3.500,50", en-IE "3,500.50", space grouping "4 000,01"),
// delegating exact BigInt parsing and bounds enforcement to CalculatorKit.parseStrictInputNumber.
function parseEuroToCents(raw) {
  const text = String(raw ?? '').trim().replace(/[\u00a0\u202f]/g, ' ');
  let normalized;
  let decimal = ',';
  let group = '.';
  let allowGrouping = false;
  let allowSpaceGrouping = false;

  if (/^\d+(?:[.,]\d{1,2})?$/.test(text)) {
    normalized = text.replace(',', '.');
    decimal = '.';
    group = ',';
  } else if (/^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)) {
    normalized = text;
    decimal = '.';
    group = ',';
    allowGrouping = true;
  } else if (/^[1-9]\d{0,2}(?:\.\d{3})+(?:,\d{1,2})?$/.test(text)) {
    normalized = text;
    decimal = ',';
    group = '.';
    allowGrouping = true;
  } else if (/^[1-9]\d{0,2}(?: \d{3})+(?:[.,]\d{1,2})?$/.test(text)) {
    normalized = text.replace(',', '.');
    decimal = '.';
    group = ',';
    allowSpaceGrouping = true;
  } else {
    return null;
  }

  const parsed = _CK.parseStrictInputNumber(normalized, {
    digits: 2,
    decimal,
    group,
    allowGrouping,
    allowSpaceGrouping,
    signed: false,
    min: 0n,
    max: BigInt(MAX_SALARY_CENTS)
  });
  if (parsed.status !== 'ok') return null;
  return _CK.toSafeIntegerOrThrow(parsed.value);
}

function normalizeConfig(input = {}) {
  const year = Object.hasOwn(YEAR_RULES, String(input.year)) ? String(input.year) : '2026';
  const direction = input.direction === 'net_to_gross' ? 'net_to_gross' : 'gross_to_net';
  const period = input.period === 'year' ? 'year' : 'month';
  const salaryCents = clampSalaryCents(input.salaryCents, 350000);
  const munNum = Number(input.municipalPct);
  const municipalPct = Number.isFinite(munNum) ? Math.min(12, Math.max(0, Math.round(munNum * 10) / 10)) : 7.0;
  const regNum = Number(input.regimePct);
  const regimePct = [100, 80, 50].includes(regNum) ? regNum : 100;
  const childNum = Number(input.children);
  const children = Number.isInteger(childNum) ? Math.min(4, Math.max(0, childNum)) : 0;
  const workerType = input.workerType === 'arbeider' ? 'arbeider' : 'bediende';
  const monthsNum = Number(input.months);
  const months = monthsNum === 13.92 ? 13.92 : 12;
  return { year, direction, period, salaryCents, municipalPct, regimePct, children, workerType, months };
}

function _formatCommaCents(cents) {
  return _CK.formatMinorToDecimalString(BigInt(Math.max(0, Math.round(cents))), 2, ',');
}

function _formatCommaTenths(pct) {
  const tenths = Math.max(0, Math.min(120, Math.round(pct * 10)));
  return _CK.formatMinorToDecimalString(BigInt(tenths), 1, ',');
}

function _evalDateForYear(year) {
  return year === '2025' ? '2025-06-01' : '2026-06-01';
}

function computeWerkbonusMonthly(monthlyGrossCents, grossRszMonthlyCents, regimePct, workerType) {
  if (monthlyGrossCents <= 0 || grossRszMonthlyCents <= 0) {
    return { luikA: 0, luikB: 0, socialBonus: 0, fiscalBonusBaseMonthly: 0 };
  }
  const grossClamped = clampSalaryCents(monthlyGrossCents, 0);
  const evalRes = _kitEngine.evaluate({
    monthlyGrossEur: _formatCommaCents(grossClamped),
    municipalPct: '7,0',
    regimePct: String([100, 80, 50].includes(Number(regimePct)) ? Number(regimePct) : 100),
    children: '0',
    workerType: workerType === 'arbeider' ? 'arbeider' : 'bediende',
    months: '12'
  }, { evaluationDate: _evalDateForYear('2026') });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return { luikA: 0, luikB: 0, socialBonus: 0, fiscalBonusBaseMonthly: 0 };
  }
  const o = evalRes.snapshot.outputs;
  const luikA = _CK.toSafeIntegerOrThrow(o.luikACents);
  const luikB = _CK.toSafeIntegerOrThrow(o.luikBCents);
  const rawSocial = luikA + luikB;
  const rszCap = Math.max(0, Math.round(Number(grossRszMonthlyCents)));
  const socialBonus = Math.min(rszCap, rawSocial);
  const fiscalBonusBaseMonthly = rawSocial === 0
    ? 0
    : (socialBonus === _CK.toSafeIntegerOrThrow(o.socialWerkbonusCents)
      ? _CK.toSafeIntegerOrThrow(o.fiscalBonusBaseMonthlyCents)
      : _CK.toSafeIntegerOrThrow(_CK.divRoundBigInt(
        (BigInt(luikA) * BigInt(_P2026.wbFiscalARateBps) + BigInt(luikB) * BigInt(_P2026.wbFiscalBRateBps)) * BigInt(socialBonus),
        BigInt(rawSocial) * 10000n,
        'HALF_UP'
      )));
  return { luikA, luikB, socialBonus, fiscalBonusBaseMonthly };
}

function computeAnnualBbszCents(annualTaxableGrossCents) {
  const x = BigInt(Math.max(0, Math.round(Number(annualTaxableGrossCents) || 0)));
  let total = 0n;
  let prev = 0n;
  for (const tier of _P2026.bbszTiers) {
    const upTo = tier.upTo === null ? x : (x < BigInt(tier.upTo) ? x : BigInt(tier.upTo));
    const slice = upTo > prev ? upTo - prev : 0n;
    const rate = BigInt(tier.rateNum);
    if (slice > 0n && rate > 0n) {
      total += _CK.divRoundBigInt(slice * rate, 10000n, 'HALF_UP');
    }
    if (tier.upTo === null || x <= upTo) break;
    prev = BigInt(tier.upTo);
  }
  return _CK.toSafeIntegerOrThrow(total);
}

function calculateFromMonthlyGross(monthlyGrossCentsInput, cfgInput) {
  const cfg = normalizeConfig(cfgInput);
  const rules = YEAR_RULES[cfg.year];
  const monthlyGrossCents = clampSalaryCents(monthlyGrossCentsInput, 0);

  const evalRes = _kitEngine.evaluate({
    monthlyGrossEur: _formatCommaCents(monthlyGrossCents),
    municipalPct: _formatCommaTenths(cfg.municipalPct),
    regimePct: String(cfg.regimePct),
    children: String(cfg.children),
    workerType: cfg.workerType,
    months: String(cfg.months)
  }, { evaluationDate: _evalDateForYear(cfg.year) });

  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    throw new Error('Calculator engine rejected payroll input: ' + (evalRes.reason || 'invalid'));
  }

  const o = evalRes.snapshot.outputs;
  const n = key => _CK.toSafeIntegerOrThrow(o[key]);

  const grossCents = n('checkedGross');
  const monthlyNetCents = n('monthlyNetCents');
  const monthlyTotalTaxCents = n('monthlyTotalTaxCents');
  const monthlyBbszCents = n('monthlyBbszCents');

  const bracketSlices = (o.bracketSlices || []).map((sl, idx) => ({
    id: rules.brackets[idx]?.id || ('b' + idx),
    ratePct: _CK.toSafeIntegerOrThrow(sl.rateNum) / 100,
    fromCents: _CK.toSafeIntegerOrThrow(sl.from),
    upToCents: sl.upTo === null ? Infinity : _CK.toSafeIntegerOrThrow(sl.upTo),
    sliceIncomeCents: _CK.toSafeIntegerOrThrow(sl.taxable),
    sliceTaxCents: _CK.toSafeIntegerOrThrow(sl.charge)
  }));

  const takeHomePct = grossCents > 0 ? (monthlyNetCents / grossCents) * 100 : 0;
  const effectiveTaxPct = grossCents > 0 ? ((monthlyTotalTaxCents + monthlyBbszCents) / grossCents) * 100 : 0;

  return {
    config: cfg,
    taxYearLabel: rules.taxYearLabel,
    monthly: {
      grossCents,
      grossRszCents: n('grossRszMonthlyCents'),
      socialWerkbonusCents: n('socialWerkbonusCents'),
      netRszCents: n('netRszMonthlyCents'),
      taxableGrossCents: n('monthlyTaxableGrossCents'),
      federalIppCents: n('monthlyFederalIppCents'),
      municipalCents: n('monthlyMunicipalCents'),
      totalTaxCents: monthlyTotalTaxCents,
      bbszCents: monthlyBbszCents,
      totalDeductionsCents: n('monthlyTotalDeductionsCents'),
      netCents: monthlyNetCents,
      employerRszCents: n('monthlyEmployerRszCents'),
      employerCostCents: n('monthlyEmployerCostCents')
    },
    annual: {
      grossCents: n('annualGrossCents'),
      netRszCents: n('annualNetRszCents'),
      taxableGrossCents: n('annualTaxableGrossCents'),
      forfaitCents: n('annualForfaitCents'),
      netTaxableCents: n('annualNetTaxableCents'),
      grossIppCents: n('annualGrossIppCents'),
      taxFreeSumCents: n('taxFreeSumCents'),
      taxFreeCreditCents: n('taxFreeCreditCents'),
      fiscalWerkbonusCents: n('annualFiscalBonusCents'),
      federalIppCents: n('annualFederalIppCents'),
      municipalCents: n('annualMunicipalCents'),
      totalTaxCents: n('annualTotalTaxCents'),
      bbszCents: n('annualBbszCents'),
      totalDeductionsCents: n('annualTotalDeductionsCents'),
      netCents: n('annualNetCents')
    },
    werkbonus: {
      luikA: n('luikACents'),
      luikB: n('luikBCents'),
      socialBonus: n('socialWerkbonusCents'),
      fiscalBonusBaseMonthly: n('fiscalBonusBaseMonthlyCents')
    },
    bracketSlices,
    marginalRatePct: n('marginalRatePct'),
    takeHomePct,
    effectiveTaxPct
  };
}

// Monotone binary-search inverse solver over the single-source calculator-kit forward engine
function solveGrossFromNet(targetMonthlyNetCents, cfgInput) {
  const target = clampSalaryCents(targetMonthlyNetCents, 0);
  if (target <= 0) return calculateFromMonthlyGross(0, cfgInput);

  let lo = target;
  let hi = Math.min(MAX_SALARY_CENTS, Math.max(target * 3 + 500000, 1000000));
  while (hi < MAX_SALARY_CENTS && calculateFromMonthlyGross(hi, cfgInput).monthly.netCents < target) {
    hi = Math.min(MAX_SALARY_CENTS, hi * 2);
  }

  let bestGross = hi;
  for (let i = 0; i < 40 && lo <= hi; i++) {
    const mid = Math.floor((lo + hi) / 2);
    const res = calculateFromMonthlyGross(mid, cfgInput);
    if (res.monthly.netCents >= target) {
      bestGross = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return calculateFromMonthlyGross(bestGross, cfgInput);
}

function evaluatePayroll(input) {
  const cfg = normalizeConfig(input);
  const monthlyInputCents = cfg.period === 'year'
    ? Math.round(cfg.salaryCents / cfg.months)
    : cfg.salaryCents;
  if (cfg.direction === 'net_to_gross') {
    return solveGrossFromNet(monthlyInputCents, cfg);
  }
  return calculateFromMonthlyGross(monthlyInputCents, cfg);
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    YEAR_RULES,
    RSZ_RATE_BPS,
    isLawReviewDue,
    clampSalaryCents,
    parseEuroToCents,
    normalizeConfig,
    computeWerkbonusMonthly,
    computeAnnualBbszCents,
    calculateFromMonthlyGross,
    solveGrossFromNet,
    evaluatePayroll
  };
}
