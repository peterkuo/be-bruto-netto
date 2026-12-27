'use strict';

// Belgium Bruto-Netto Payroll Engine (FOD Financiën / RSZ - ONSS, 2025-2026)
// All monetary calculations are performed in integer eurocents for exact conservation.

const LAW_META = Object.freeze({
  region: 'BE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'FOD Financiën / RSZ (ONSS)',
  officialUrl: 'https://financien.belgium.be/nl/particulieren/belastingaangifte/tarieven-belastbaar-inkomen'
});

const RSZ_RATE_BPS = 1307; // 13.07% employee social security
const EMPLOYER_RSZ_BPS = 2500; // ~25.00% indicative private-sector employer RSZ
const BLUE_COLLAR_FACTOR_PCT = 108; // Arbeider / Ouvrier 108% base
const MAX_SALARY_CENTS = 100_000_000; // EUR 1,000,000 max input

// Indexed Belgian tax & social parameters per income year
const YEAR_RULES = Object.freeze({
  '2026': Object.freeze({
    taxYearLabel: '2026 (AJ 2027)',
    forfaitPct: 30,
    forfaitCapCents: 607000, // EUR 6,070.00
    taxFreeBaseCents: 1155000, // EUR 11,550.00
    fiscaleBonusCapCents: 76500, // EUR 765.00/yr
    brackets: Object.freeze([
      Object.freeze({ id: 'b25', ratePct: 25, fromCents: 0, upToCents: 1672000 }),
      Object.freeze({ id: 'b40', ratePct: 40, fromCents: 1672000, upToCents: 2951000 }),
      Object.freeze({ id: 'b45', ratePct: 45, fromCents: 2951000, upToCents: 5107000 }),
      Object.freeze({ id: 'b50', ratePct: 50, fromCents: 5107000, upToCents: Infinity })
    ])
  }),
  '2025': Object.freeze({
    taxYearLabel: '2025 (AJ 2026)',
    forfaitPct: 30,
    forfaitCapCents: 593000, // EUR 5,930.00
    taxFreeBaseCents: 1091000, // EUR 10,910.00
    fiscaleBonusCapCents: 76500, // EUR 765.00/yr
    brackets: Object.freeze([
      Object.freeze({ id: 'b25', ratePct: 25, fromCents: 0, upToCents: 1632000 }),
      Object.freeze({ id: 'b40', ratePct: 40, fromCents: 1632000, upToCents: 2880000 }),
      Object.freeze({ id: 'b45', ratePct: 45, fromCents: 2880000, upToCents: 4984000 }),
      Object.freeze({ id: 'b50', ratePct: 50, fromCents: 4984000, upToCents: Infinity })
    ])
  })
});

// Dependent children supplements on tax-free allowance (Belastingvrije som)
const CHILDREN_SUPPLEMENTS_CENTS = Object.freeze([
  0,        // 0 children
  198000,   // 1 child: +EUR 1,980
  511000,   // 2 children: +EUR 5,110
  1144000,  // 3 children: +EUR 11,440
  1850000   // 4+ children: +EUR 18,500
]);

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

function parseEuroToCents(raw, lang = 'en') {
  const cleaned = String(raw || '').replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return 0;
  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');
  let normalized = cleaned;
  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) {
      normalized = cleaned.replaceAll('.', '').replace(',', '.');
    } else {
      normalized = cleaned.replaceAll(',', '');
    }
  } else if (lastComma !== -1) {
    const commaCount = cleaned.split(',').length - 1;
    const afterComma = cleaned.slice(lastComma + 1);
    if (commaCount > 1 || (afterComma.length === 3 && (lang === 'en' || /^\d{1,3},\d{3}$/.test(cleaned)))) {
      normalized = cleaned.replaceAll(',', '');
    } else {
      normalized = cleaned.replace(',', '.');
    }
  } else if (lastDot !== -1) {
    const dotCount = cleaned.split('.').length - 1;
    const afterDot = cleaned.slice(lastDot + 1);
    if (dotCount > 1 || afterDot.length === 3) {
      normalized = cleaned.replaceAll('.', '');
    }
  }
  const n = Number(normalized);
  if (!Number.isFinite(n) || n < 0) return 0;
  return clampSalaryCents(Math.round(n * 100), 0);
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

// Social Werkbonus (Luik A + Luik B) for white-collar / 100% RSZ reference salary S (monthly full-time cents)
function computeWerkbonusMonthly(monthlyGrossCents, grossRszMonthlyCents, regimePct, workerType) {
  if (monthlyGrossCents <= 0 || grossRszMonthlyCents <= 0) {
    return { luikA: 0, luikB: 0, socialBonus: 0, fiscalBonusBaseMonthly: 0 };
  }
  const scale = regimePct / 100;
  const refS = scale > 0 ? Math.round(monthlyGrossCents / scale) : monthlyGrossCents;
  const adjFactor = workerType === 'arbeider' ? 1.08 : 1.0;
  const S = Math.round(refS * adjFactor);

  // Luik A (low wages): <= 2777.83 -> 120.59; 2777.83..3271.48 -> 120.59 - 0.2443*(S - 2777.83)
  let luikAFt = 0;
  if (S <= 277783) {
    luikAFt = 12059;
  } else if (S <= 327148) {
    luikAFt = Math.max(0, Math.round(12059 - 0.2443 * (S - 277783)));
  }

  // Luik B (very low wages): <= 2175.25 -> 162.62; 2175.25..2777.83 -> 162.62 - 0.2699*(S - 2175.25)
  let luikBFt = 0;
  if (S <= 217525) {
    luikBFt = 16262;
  } else if (S <= 277783) {
    luikBFt = Math.max(0, Math.round(16262 - 0.2699 * (S - 217525)));
  }

  const luikA = Math.round(luikAFt * scale);
  const luikB = Math.round(luikBFt * scale);
  const rawSocial = luikA + luikB;
  const socialBonus = Math.min(grossRszMonthlyCents, rawSocial);

  // Fiscal Werkbonus: 33.14% of Luik A + 52.54% of Luik B (scaled if capped by RSZ)
  const capRatio = rawSocial > 0 ? socialBonus / rawSocial : 0;
  const effA = luikA * capRatio;
  const effB = luikB * capRatio;
  const fiscalBonusBaseMonthly = Math.round(effA * 0.3314 + effB * 0.5254);

  return { luikA, luikB, socialBonus, fiscalBonusBaseMonthly };
}

// Annual Special Social Security Contribution (BBSZ, single/individual scale)
function computeAnnualBbszCents(annualTaxableGrossCents) {
  if (annualTaxableGrossCents <= 1859202) return 0;
  if (annualTaxableGrossCents <= 2107096) {
    return Math.min(22310, Math.round(0.09 * (annualTaxableGrossCents - 1859202)));
  }
  if (annualTaxableGrossCents <= 6016185) {
    return Math.min(73128, 22310 + Math.round(0.013 * (annualTaxableGrossCents - 2107096)));
  }
  return 73128; // Annual cap EUR 731.28 (EUR 60.94/month)
}

function calculateFromMonthlyGross(monthlyGrossCentsInput, cfgInput) {
  const cfg = normalizeConfig(cfgInput);
  const rules = YEAR_RULES[cfg.year];
  const monthlyGrossCents = clampSalaryCents(monthlyGrossCentsInput, 0);

  // 1. Personal RSZ (13.07%, 108% base for blue-collar)
  const rszBaseMonthlyCents = cfg.workerType === 'arbeider'
    ? Math.round((monthlyGrossCents * BLUE_COLLAR_FACTOR_PCT) / 100)
    : monthlyGrossCents;
  const grossRszMonthlyCents = Math.round((rszBaseMonthlyCents * RSZ_RATE_BPS) / 10000);

  // 2. Werkbonus (Social & Fiscal)
  const wb = computeWerkbonusMonthly(monthlyGrossCents, grossRszMonthlyCents, cfg.regimePct, cfg.workerType);
  const netRszMonthlyCents = Math.max(0, grossRszMonthlyCents - wb.socialBonus);

  // 3. Monthly & Annual Taxable Gross (Bruto belastbaar)
  const monthlyTaxableGrossCents = Math.max(0, monthlyGrossCents - netRszMonthlyCents);
  const annualGrossCents = Math.round(monthlyGrossCents * cfg.months);
  const annualNetRszCents = Math.round(netRszMonthlyCents * cfg.months);
  const annualTaxableGrossCents = Math.max(0, annualGrossCents - annualNetRszCents);

  // 4. Forfaitaire beroepskosten (30% capped at EUR 6,070 in 2026 / EUR 5,930 in 2025)
  const annualForfaitCents = Math.min(
    rules.forfaitCapCents,
    Math.round((annualTaxableGrossCents * rules.forfaitPct) / 100)
  );
  const annualNetTaxableCents = Math.max(0, annualTaxableGrossCents - annualForfaitCents);

  // 5. Progressive Federal IPP Brackets (25% / 40% / 45% / 50%)
  let annualGrossIppCents = 0;
  let marginalRatePct = 25;
  const bracketSlices = rules.brackets.map(b => {
    const sliceIncome = annualNetTaxableCents > b.fromCents
      ? Math.min(annualNetTaxableCents, b.upToCents) - b.fromCents
      : 0;
    const sliceTax = Math.round((sliceIncome * b.ratePct) / 100);
    annualGrossIppCents += sliceTax;
    if (sliceIncome > 0) marginalRatePct = b.ratePct;
    return {
      id: b.id,
      ratePct: b.ratePct,
      fromCents: b.fromCents,
      upToCents: b.upToCents,
      sliceIncomeCents: sliceIncome,
      sliceTaxCents: sliceTax
    };
  });
  if (annualNetTaxableCents === 0) marginalRatePct = 0;

  // 6. Tax-free allowance credit (25% of Belastingvrije som + children supplement)
  const taxFreeSumCents = rules.taxFreeBaseCents + (CHILDREN_SUPPLEMENTS_CENTS[cfg.children] || 0);
  const taxFreeCreditCents = Math.round(taxFreeSumCents * 0.25);
  const ippAfterTaxFreeCents = Math.max(0, annualGrossIppCents - taxFreeCreditCents);

  // 7. Fiscal Werkbonus reduction (capped at annual limit & remaining IPP)
  const rawFiscalBonusAnnual = Math.min(
    rules.fiscaleBonusCapCents,
    Math.round(wb.fiscalBonusBaseMonthly * cfg.months)
  );
  const annualFiscalBonusCents = Math.min(ippAfterTaxFreeCents, rawFiscalBonusAnnual);
  const annualFederalIppCents = Math.max(0, ippAfterTaxFreeCents - annualFiscalBonusCents);

  // 8. Municipal surtax (Gemeentebelasting % of federal IPP)
  const annualMunicipalCents = Math.round((annualFederalIppCents * cfg.municipalPct) / 100);

  // 9. Special Social Security Contribution (BBSZ)
  const annualBbszCents = computeAnnualBbszCents(annualTaxableGrossCents);

  // 10. Exact integer-cent conservation on both annual and monthly figures
  const annualTotalTaxCents = annualFederalIppCents + annualMunicipalCents;
  const annualTotalDeductionsCents = annualNetRszCents + annualTotalTaxCents + annualBbszCents;
  const annualNetCents = Math.max(0, annualGrossCents - annualTotalDeductionsCents);

  const monthlyFederalIppCents = Math.round(annualFederalIppCents / cfg.months);
  const monthlyMunicipalCents = Math.round(annualMunicipalCents / cfg.months);
  const monthlyBbszCents = Math.round(annualBbszCents / cfg.months);
  const monthlyTotalTaxCents = monthlyFederalIppCents + monthlyMunicipalCents;
  const monthlyTotalDeductionsCents = netRszMonthlyCents + monthlyTotalTaxCents + monthlyBbszCents;
  const monthlyNetCents = monthlyGrossCents - monthlyTotalDeductionsCents;

  // Indicative employer RSZ (~25%)
  const monthlyEmployerRszCents = Math.round((monthlyGrossCents * EMPLOYER_RSZ_BPS) / 10000);
  const monthlyEmployerCostCents = monthlyGrossCents + monthlyEmployerRszCents;

  const takeHomePct = monthlyGrossCents > 0 ? (monthlyNetCents / monthlyGrossCents) * 100 : 0;
  const effectiveTaxPct = monthlyGrossCents > 0 ? ((monthlyTotalTaxCents + monthlyBbszCents) / monthlyGrossCents) * 100 : 0;

  return {
    config: cfg,
    taxYearLabel: rules.taxYearLabel,
    monthly: {
      grossCents: monthlyGrossCents,
      grossRszCents: grossRszMonthlyCents,
      socialWerkbonusCents: wb.socialBonus,
      netRszCents: netRszMonthlyCents,
      taxableGrossCents: monthlyTaxableGrossCents,
      federalIppCents: monthlyFederalIppCents,
      municipalCents: monthlyMunicipalCents,
      totalTaxCents: monthlyTotalTaxCents,
      bbszCents: monthlyBbszCents,
      totalDeductionsCents: monthlyTotalDeductionsCents,
      netCents: monthlyNetCents,
      employerRszCents: monthlyEmployerRszCents,
      employerCostCents: monthlyEmployerCostCents
    },
    annual: {
      grossCents: annualGrossCents,
      netRszCents: annualNetRszCents,
      taxableGrossCents: annualTaxableGrossCents,
      forfaitCents: annualForfaitCents,
      netTaxableCents: annualNetTaxableCents,
      grossIppCents: annualGrossIppCents,
      taxFreeSumCents,
      taxFreeCreditCents,
      fiscalWerkbonusCents: annualFiscalBonusCents,
      federalIppCents: annualFederalIppCents,
      municipalCents: annualMunicipalCents,
      totalTaxCents: annualTotalTaxCents,
      bbszCents: annualBbszCents,
      totalDeductionsCents: annualTotalDeductionsCents,
      netCents: annualNetCents
    },
    werkbonus: wb,
    bracketSlices,
    marginalRatePct,
    takeHomePct,
    effectiveTaxPct
  };
}

// Binary search inverse solver: find exact monthly gross cents matching target monthly net cents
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
