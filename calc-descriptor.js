'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "be-bruto-netto",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BE",
    "jurisdiction": "BE-Federal-Municipal",
    "taxYear": "2025-2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "FOD Financiën / SPF Finances & RSZ (ONSS)",
    "officialUrl": "https://financien.belgium.be/nl/particulieren/belastingaangifte/tarieven-belastbaar-inkomen/tarieven",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Brussels",
    "sources": [
      "S1: FOD Financiën / SPF Finances — Tarieven Personenbelasting Inkomstenjaar 2026 (Aanslagjaar 2027: 25% €16,720 / 40% €29,510 / 45% €51,070 / 50%) & Belastingvrije Som €11,550",
      "S2: Rijksdienst voor Sociale Zekerheid (RSZ / ONSS) — Persoonlijke Werknemersbijdrage RSZ (13.07% op Brutoloon, 108% voor arbeiders) & Werkbonus Luik A/B"
    ],
    "exclusions": [
      "Does not include company car VAA/ATN, meal vouchers (maaltijdcheques), marital quotient (huwelijksquotiënt), or regional surcharges beyond municipal tax percentage"
    ],
    "assumptions": [
      "Single/individual standard Belgian tax regime; municipal surcharge default 7.0%; indicative private-sector employer RSZ ~25.00%"
    ]
  },
  "ruleSets": [
    {
      "id": "be-payroll-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "be2025"
    },
    {
      "id": "be-payroll-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "be2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": ".",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyGrossEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "3500,00",
      "decimal": ",",
      "group": ".",
      "allowGrouping": true,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "municipalPct",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "120",
      "default": "7,0",
      "decimal": ",",
      "group": ".",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "regimePct",
      "type": "enum",
      "options": [
        "100",
        "80",
        "50"
      ],
      "default": "100",
      "privacy": "private",
      "required": true
    },
    {
      "id": "children",
      "type": "enum",
      "options": [
        "0",
        "1",
        "2",
        "3",
        "4"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "workerType",
      "type": "enum",
      "options": [
        "bediende",
        "arbeider"
      ],
      "default": "bediende",
      "privacy": "private",
      "required": true
    },
    {
      "id": "months",
      "type": "enum",
      "options": [
        "12",
        "13.92"
      ],
      "default": "12",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "low-wage-2400",
      "kind": "synthetic",
      "values": {
        "monthlyGrossEur": "2400,00",
        "municipalPct": "7,0",
        "regimePct": "100",
        "children": "0",
        "workerType": "bediende",
        "months": "12"
      }
    },
    {
      "id": "median-3500",
      "kind": "synthetic",
      "values": {
        "monthlyGrossEur": "3500,00",
        "municipalPct": "7,0",
        "regimePct": "100",
        "children": "0",
        "workerType": "bediende",
        "months": "12"
      }
    },
    {
      "id": "high-8500",
      "kind": "synthetic",
      "values": {
        "monthlyGrossEur": "8500,00",
        "municipalPct": "7,0",
        "regimePct": "100",
        "children": "0",
        "workerType": "bediende",
        "months": "12"
      }
    }
  ],
  "params": {
    "be2026": {
      "taxYearLabel": "2026 (AJ 2027)",
      "rszRateBps": "1307",
      "employerRszBps": "2500",
      "blueCollarPct": "108",
      "maxSalaryCents": "100000000",
      "forfaitPct": "30",
      "forfaitCapCents": "607000",
      "taxFreeBaseCents": "1155000",
      "fiscaleBonusCapCents": "76500",
      "wbAThresh1": "277783",
      "wbAThresh2": "327148",
      "wbAMaxScaled": "120590000",
      "wbASlopeTiers": [
        {
          "upTo": "277783",
          "rateNum": "0"
        },
        {
          "upTo": "327148",
          "rateNum": "2443"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "wbBMaxScaled": "162620000",
      "wbBSlopeTiers": [
        {
          "upTo": "217525",
          "rateNum": "0"
        },
        {
          "upTo": "277783",
          "rateNum": "2699"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "wbFiscalARateBps": "3314",
      "wbFiscalBRateBps": "5254",
      "regimeMap": {
        "50": {
          "pct": "50"
        },
        "80": {
          "pct": "80"
        },
        "100": {
          "pct": "100"
        }
      },
      "monthsMap": {
        "12": {
          "cent": "1200"
        },
        "13.92": {
          "cent": "1392"
        }
      },
      "childSupplements": {
        "0": {
          "cents": "0"
        },
        "1": {
          "cents": "198000"
        },
        "2": {
          "cents": "511000"
        },
        "3": {
          "cents": "1144000"
        },
        "4": {
          "cents": "1850000"
        }
      },
      "ippTiers": [
        {
          "upTo": "1672000",
          "rateNum": "2500"
        },
        {
          "upTo": "2951000",
          "rateNum": "4000"
        },
        {
          "upTo": "5107000",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "5000"
        }
      ],
      "bbszTiers": [
        {
          "upTo": "1859202",
          "rateNum": "0"
        },
        {
          "upTo": "2107096",
          "rateNum": "900"
        },
        {
          "upTo": "6016185",
          "rateNum": "130"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ]
    },
    "be2025": {
      "taxYearLabel": "2025 (AJ 2026)",
      "rszRateBps": "1307",
      "employerRszBps": "2500",
      "blueCollarPct": "108",
      "maxSalaryCents": "100000000",
      "forfaitPct": "30",
      "forfaitCapCents": "593000",
      "taxFreeBaseCents": "1091000",
      "fiscaleBonusCapCents": "76500",
      "wbAThresh1": "277783",
      "wbAThresh2": "327148",
      "wbAMaxScaled": "120590000",
      "wbASlopeTiers": [
        {
          "upTo": "277783",
          "rateNum": "0"
        },
        {
          "upTo": "327148",
          "rateNum": "2443"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "wbBMaxScaled": "162620000",
      "wbBSlopeTiers": [
        {
          "upTo": "217525",
          "rateNum": "0"
        },
        {
          "upTo": "277783",
          "rateNum": "2699"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ],
      "wbFiscalARateBps": "3314",
      "wbFiscalBRateBps": "5254",
      "regimeMap": {
        "50": {
          "pct": "50"
        },
        "80": {
          "pct": "80"
        },
        "100": {
          "pct": "100"
        }
      },
      "monthsMap": {
        "12": {
          "cent": "1200"
        },
        "13.92": {
          "cent": "1392"
        }
      },
      "childSupplements": {
        "0": {
          "cents": "0"
        },
        "1": {
          "cents": "198000"
        },
        "2": {
          "cents": "511000"
        },
        "3": {
          "cents": "1144000"
        },
        "4": {
          "cents": "1850000"
        }
      },
      "ippTiers": [
        {
          "upTo": "1632000",
          "rateNum": "2500"
        },
        {
          "upTo": "2880000",
          "rateNum": "4000"
        },
        {
          "upTo": "4984000",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "5000"
        }
      ],
      "bbszTiers": [
        {
          "upTo": "1859202",
          "rateNum": "0"
        },
        {
          "upTo": "2107096",
          "rateNum": "900"
        },
        {
          "upTo": "6016185",
          "rateNum": "130"
        },
        {
          "upTo": null,
          "rateNum": "0"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "checkedGross",
      "op": "round.clamp",
      "args": [
        "$in.monthlyGrossEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSalaryCents",
      "errorField": "monthlyGrossEur"
    },
    {
      "id": "checkedMunTenths",
      "op": "round.clamp",
      "args": [
        "$in.municipalPct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "120"
      },
      "errorField": "municipalPct"
    },
    {
      "id": "regimePctNum",
      "op": "lookup.exact",
      "args": [
        "$p.regimeMap",
        "$in.regimePct"
      ],
      "field": "pct"
    },
    {
      "id": "monthsCent",
      "op": "lookup.exact",
      "args": [
        "$p.monthsMap",
        "$in.months"
      ],
      "field": "cent"
    },
    {
      "id": "childSuppCents",
      "op": "lookup.exact",
      "args": [
        "$p.childSupplements",
        "$in.children"
      ],
      "field": "cents"
    },
    {
      "id": "isArbeider",
      "op": "logic.eq",
      "args": [
        "$in.workerType",
        {
          "literal": "arbeider"
        }
      ]
    },
    {
      "id": "hasGross",
      "op": "logic.gt",
      "args": [
        "$n.checkedGross",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rszBaseArbeider",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedGross",
        "$p.blueCollarPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rszBaseMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.isArbeider",
        "$n.rszBaseArbeider",
        "$n.checkedGross"
      ]
    },
    {
      "id": "grossRszMonthlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.rszBaseMonthlyCents",
        "$p.rszRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "refS",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedGross",
        {
          "int": "100"
        },
        "$n.regimePctNum"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "refSArbeider",
      "op": "math.mulDivRound",
      "args": [
        "$n.refS",
        "$p.blueCollarPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "wbRefSalary",
      "op": "logic.if",
      "args": [
        "$n.isArbeider",
        "$n.refSArbeider",
        "$n.refS"
      ]
    },
    {
      "id": "luikADecScaled",
      "op": "tier.progressive",
      "args": [
        "$n.wbRefSalary",
        "$p.wbASlopeTiers"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "luikAScaled",
      "op": "math.sub",
      "args": [
        "$p.wbAMaxScaled",
        "$n.luikADecScaled"
      ]
    },
    {
      "id": "luikAFtRaw",
      "op": "math.divRound",
      "args": [
        "$n.luikAScaled",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "luikAFt",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.luikAFtRaw"
      ]
    },
    {
      "id": "luikBDecScaled",
      "op": "tier.progressive",
      "args": [
        "$n.wbRefSalary",
        "$p.wbBSlopeTiers"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "luikBScaled",
      "op": "math.sub",
      "args": [
        "$p.wbBMaxScaled",
        "$n.luikBDecScaled"
      ]
    },
    {
      "id": "luikBFtRaw",
      "op": "math.divRound",
      "args": [
        "$n.luikBScaled",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "luikBFt",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.luikBFtRaw"
      ]
    },
    {
      "id": "luikAScaledByRegime",
      "op": "math.mulDivRound",
      "args": [
        "$n.luikAFt",
        "$n.regimePctNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "luikBScaledByRegime",
      "op": "math.mulDivRound",
      "args": [
        "$n.luikBFt",
        "$n.regimePctNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossRszPos",
      "op": "logic.gt",
      "args": [
        "$n.grossRszMonthlyCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "wbEligible",
      "op": "logic.and",
      "args": [
        "$n.hasGross",
        "$n.grossRszPos"
      ]
    },
    {
      "id": "luikA",
      "op": "logic.if",
      "args": [
        "$n.wbEligible",
        "$n.luikAScaledByRegime",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "luikB",
      "op": "logic.if",
      "args": [
        "$n.wbEligible",
        "$n.luikBScaledByRegime",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawSocial",
      "op": "math.add",
      "args": [
        "$n.luikA",
        "$n.luikB"
      ]
    },
    {
      "id": "socialWerkbonusCents",
      "op": "math.min",
      "args": [
        "$n.grossRszMonthlyCents",
        "$n.rawSocial"
      ]
    },
    {
      "id": "netRszMonthlyCents",
      "op": "math.sub",
      "args": [
        "$n.grossRszMonthlyCents",
        "$n.socialWerkbonusCents"
      ]
    },
    {
      "id": "fiscAWeighted",
      "op": "math.mul",
      "args": [
        "$n.luikA",
        "$p.wbFiscalARateBps"
      ]
    },
    {
      "id": "fiscBWeighted",
      "op": "math.mul",
      "args": [
        "$n.luikB",
        "$p.wbFiscalBRateBps"
      ]
    },
    {
      "id": "fiscSumWeighted",
      "op": "math.add",
      "args": [
        "$n.fiscAWeighted",
        "$n.fiscBWeighted"
      ]
    },
    {
      "id": "fiscNumerator",
      "op": "math.mul",
      "args": [
        "$n.fiscSumWeighted",
        "$n.socialWerkbonusCents"
      ]
    },
    {
      "id": "rawSocialPos",
      "op": "logic.gt",
      "args": [
        "$n.rawSocial",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fiscDenRaw",
      "op": "math.mul",
      "args": [
        "$n.rawSocial",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "fiscDenSafe",
      "op": "logic.if",
      "args": [
        "$n.rawSocialPos",
        "$n.fiscDenRaw",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "fiscBaseCandidate",
      "op": "math.divRound",
      "args": [
        "$n.fiscNumerator",
        "$n.fiscDenSafe"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fiscalBonusBaseMonthly",
      "op": "logic.if",
      "args": [
        "$n.rawSocialPos",
        "$n.fiscBaseCandidate",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawFiscalBonusAnnualUnclamped",
      "op": "math.mulDivRound",
      "args": [
        "$n.fiscalBonusBaseMonthly",
        "$n.monthsCent",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawFiscalBonusAnnual",
      "op": "math.min",
      "args": [
        "$p.fiscaleBonusCapCents",
        "$n.rawFiscalBonusAnnualUnclamped"
      ]
    },
    {
      "id": "monthlyTaxableGrossCents",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.netRszMonthlyCents"
      ]
    },
    {
      "id": "annualGrossCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedGross",
        "$n.monthsCent",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualNetRszCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.netRszMonthlyCents",
        "$n.monthsCent",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualTaxableGrossRaw",
      "op": "math.sub",
      "args": [
        "$n.annualGrossCents",
        "$n.annualNetRszCents"
      ]
    },
    {
      "id": "annualTaxableGrossCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.annualTaxableGrossRaw"
      ]
    },
    {
      "id": "annualForfaitUncapped",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualTaxableGrossCents",
        "$p.forfaitPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualForfaitCents",
      "op": "math.min",
      "args": [
        "$p.forfaitCapCents",
        "$n.annualForfaitUncapped"
      ]
    },
    {
      "id": "annualNetTaxableCents",
      "op": "math.sub",
      "args": [
        "$n.annualTaxableGrossCents",
        "$n.annualForfaitCents"
      ]
    },
    {
      "id": "ippRes",
      "op": "tier.progressive",
      "args": [
        "$n.annualNetTaxableCents",
        "$p.ippTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "hasNetTaxable",
      "op": "logic.gt",
      "args": [
        "$n.annualNetTaxableCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "marginalRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasNetTaxable",
        "$n.ippRes.marginalRateNum",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "marginalRatePct",
      "op": "math.divRound",
      "args": [
        "$n.marginalRateBps",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "taxFreeSumCents",
      "op": "math.add",
      "args": [
        "$p.taxFreeBaseCents",
        "$n.childSuppCents"
      ]
    },
    {
      "id": "taxFreeCreditCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxFreeSumCents",
        {
          "int": "25"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cappedTaxFreeCredit",
      "op": "math.min",
      "args": [
        "$n.ippRes",
        "$n.taxFreeCreditCents"
      ]
    },
    {
      "id": "ippAfterTaxFreeCents",
      "op": "math.sub",
      "args": [
        "$n.ippRes",
        "$n.cappedTaxFreeCredit"
      ]
    },
    {
      "id": "annualFiscalBonusCents",
      "op": "math.min",
      "args": [
        "$n.ippAfterTaxFreeCents",
        "$n.rawFiscalBonusAnnual"
      ]
    },
    {
      "id": "annualFederalIppCents",
      "op": "math.sub",
      "args": [
        "$n.ippAfterTaxFreeCents",
        "$n.annualFiscalBonusCents"
      ]
    },
    {
      "id": "annualMunicipalCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualFederalIppCents",
        "$n.checkedMunTenths",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bbszRes",
      "op": "tier.progressive",
      "args": [
        "$n.annualTaxableGrossCents",
        "$p.bbszTiers"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "annualTotalTaxCents",
      "op": "math.add",
      "args": [
        "$n.annualFederalIppCents",
        "$n.annualMunicipalCents"
      ]
    },
    {
      "id": "annualTotalDedSubTax",
      "op": "math.add",
      "args": [
        "$n.annualNetRszCents",
        "$n.annualTotalTaxCents"
      ]
    },
    {
      "id": "annualTotalDeductionsCents",
      "op": "math.add",
      "args": [
        "$n.annualTotalDedSubTax",
        "$n.bbszRes"
      ]
    },
    {
      "id": "annualNetRaw",
      "op": "math.sub",
      "args": [
        "$n.annualGrossCents",
        "$n.annualTotalDeductionsCents"
      ]
    },
    {
      "id": "annualNetCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.annualNetRaw"
      ]
    },
    {
      "id": "monthlyFederalIppCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualFederalIppCents",
        {
          "int": "100"
        },
        "$n.monthsCent"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyMunicipalCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualMunicipalCents",
        {
          "int": "100"
        },
        "$n.monthsCent"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyBbszCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.bbszRes",
        {
          "int": "100"
        },
        "$n.monthsCent"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyTotalTaxCents",
      "op": "math.add",
      "args": [
        "$n.monthlyFederalIppCents",
        "$n.monthlyMunicipalCents"
      ]
    },
    {
      "id": "monthlyTotalDedSubTax",
      "op": "math.add",
      "args": [
        "$n.netRszMonthlyCents",
        "$n.monthlyTotalTaxCents"
      ]
    },
    {
      "id": "monthlyTotalDeductionsCents",
      "op": "math.add",
      "args": [
        "$n.monthlyTotalDedSubTax",
        "$n.monthlyBbszCents"
      ]
    },
    {
      "id": "monthlyNetCents",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.monthlyTotalDeductionsCents"
      ]
    },
    {
      "id": "monthlyEmployerRszCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedGross",
        "$p.employerRszBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyEmployerCostCents",
      "op": "math.add",
      "args": [
        "$n.checkedGross",
        "$n.monthlyEmployerRszCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedGross",
      "ref": "$n.checkedGross",
      "type": "money"
    },
    {
      "id": "grossRszMonthlyCents",
      "ref": "$n.grossRszMonthlyCents",
      "type": "money"
    },
    {
      "id": "luikACents",
      "ref": "$n.luikA",
      "type": "money"
    },
    {
      "id": "luikBCents",
      "ref": "$n.luikB",
      "type": "money"
    },
    {
      "id": "socialWerkbonusCents",
      "ref": "$n.socialWerkbonusCents",
      "type": "money"
    },
    {
      "id": "fiscalBonusBaseMonthlyCents",
      "ref": "$n.fiscalBonusBaseMonthly",
      "type": "money"
    },
    {
      "id": "netRszMonthlyCents",
      "ref": "$n.netRszMonthlyCents",
      "type": "money"
    },
    {
      "id": "monthlyTaxableGrossCents",
      "ref": "$n.monthlyTaxableGrossCents",
      "type": "money"
    },
    {
      "id": "annualGrossCents",
      "ref": "$n.annualGrossCents",
      "type": "money"
    },
    {
      "id": "annualNetRszCents",
      "ref": "$n.annualNetRszCents",
      "type": "money"
    },
    {
      "id": "annualTaxableGrossCents",
      "ref": "$n.annualTaxableGrossCents",
      "type": "money"
    },
    {
      "id": "annualForfaitCents",
      "ref": "$n.annualForfaitCents",
      "type": "money"
    },
    {
      "id": "annualNetTaxableCents",
      "ref": "$n.annualNetTaxableCents",
      "type": "money"
    },
    {
      "id": "annualGrossIppCents",
      "ref": "$n.ippRes",
      "type": "money"
    },
    {
      "id": "taxFreeSumCents",
      "ref": "$n.taxFreeSumCents",
      "type": "money"
    },
    {
      "id": "taxFreeCreditCents",
      "ref": "$n.taxFreeCreditCents",
      "type": "money"
    },
    {
      "id": "annualFiscalBonusCents",
      "ref": "$n.annualFiscalBonusCents",
      "type": "money"
    },
    {
      "id": "annualFederalIppCents",
      "ref": "$n.annualFederalIppCents",
      "type": "money"
    },
    {
      "id": "annualMunicipalCents",
      "ref": "$n.annualMunicipalCents",
      "type": "money"
    },
    {
      "id": "annualTotalTaxCents",
      "ref": "$n.annualTotalTaxCents",
      "type": "money"
    },
    {
      "id": "annualBbszCents",
      "ref": "$n.bbszRes",
      "type": "money"
    },
    {
      "id": "annualTotalDeductionsCents",
      "ref": "$n.annualTotalDeductionsCents",
      "type": "money"
    },
    {
      "id": "annualNetCents",
      "ref": "$n.annualNetCents",
      "type": "money"
    },
    {
      "id": "monthlyFederalIppCents",
      "ref": "$n.monthlyFederalIppCents",
      "type": "money"
    },
    {
      "id": "monthlyMunicipalCents",
      "ref": "$n.monthlyMunicipalCents",
      "type": "money"
    },
    {
      "id": "monthlyBbszCents",
      "ref": "$n.monthlyBbszCents",
      "type": "money"
    },
    {
      "id": "monthlyTotalTaxCents",
      "ref": "$n.monthlyTotalTaxCents",
      "type": "money"
    },
    {
      "id": "monthlyTotalDeductionsCents",
      "ref": "$n.monthlyTotalDeductionsCents",
      "type": "money"
    },
    {
      "id": "monthlyNetCents",
      "ref": "$n.monthlyNetCents",
      "type": "money"
    },
    {
      "id": "monthlyEmployerRszCents",
      "ref": "$n.monthlyEmployerRszCents",
      "type": "money"
    },
    {
      "id": "monthlyEmployerCostCents",
      "ref": "$n.monthlyEmployerCostCents",
      "type": "money"
    },
    {
      "id": "marginalRatePct",
      "ref": "$n.marginalRatePct",
      "type": "integer",
      "unit": "%"
    },
    {
      "id": "bracketSlices",
      "ref": "$n.ippRes.breakdown",
      "type": "breakdown"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "checkedGross",
          "netRszMonthlyCents",
          "monthlyTotalTaxCents",
          "monthlyBbszCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "calc",
      "breakdown"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "BE-LAW-RSZ-3000-2026",
      "BE-ZERO-SALARY-2026",
      "BE-LOW-WERKBONUS-2100-2026",
      "BE-MEDIAN-3500-2026",
      "BE-HIGH-8500-2026",
      "BE-YEAR-2025-3500",
      "BE-BLUE-COLLAR-108-2500",
      "BE-PARTTIME-80-2200",
      "BE-CHILDREN-2-4500",
      "BE-MONTHS-1392-3500",
      "BE-ZERO-MUNICIPAL-3500",
      "BE-BBSZ-EXACT-BOUNDARY"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
