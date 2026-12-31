# LAW-SPEC: Belgium 2026 Personal Income Tax Brackets & Employee RSZ (`be-bruto-netto`)

## 1. Metadata & Effective Window
- **App Slug**: `be-bruto-netto`
- **Jurisdiction**: Belgium (BE — FOD Financiën / SPF Finances & RSZ/ONSS)
- **Statute / Scheme**: WIB 92 (Income Year 2026 / Assessment Year 2027 — Progressive Brackets 25%–50%, €11,550 Tax-Free Allowance) & Private-Sector Employee RSZ (13.07%)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | FOD Financiën / SPF Finances (Belgium) | Tarieven Personenbelasting Inkomstenjaar 2026 (Aanslagjaar 2027: 25% €16.720 / 40% €29.510 / 45% €51.070 / 50%) & Belastingvrije Som €11.550 | https://financien.belgium.be/nl/particulieren/belastingaangifte/tarieven-belastbaar-inkomen/tarieven |
| S2 | Rijksdienst voor Sociale Zekerheid (RSZ / ONSS) | Persoonlijke Werknemersbijdrage RSZ (13,07% op Brutoloon) | https://www.socialsecurity.be/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyGrossEur` | number | `>= 0` | `3000` | Monthly gross employee salary for 13.07% RSZ calculation. |
| `annualTaxableIncomeEur` | number | `>= 0` | `29510` | Annual net taxable professional income (*netto belastbaar inkomen*) after RSZ & professional expenses. |

### 3.2 Core Statutory Constants (Income Year 2026 / AY 2027, S1, S2)
1. **Employee RSZ**: **`13.07%`** of gross salary.
2. **2026 Federal Brackets**:
   - `€0 – €16,720`: **`25%`** (`€4,180.00`)
   - `€16,720 – €29,510`: **`40%`** (`€5,116.00`, cum `€9,296.00`)
   - `€29,510 – €51,070`: **`45%`** (`€9,702.00`, cum `€18,998.00`)
   - `> €51,070`: **`50%`**
3. **2026 Basic Tax-Free Allowance (*Belastingvrije Som*)**: **`€11,550`** -> credit `€11,550 × 25%` = **`€2,887.50`** subtracted from gross bracket tax.

### 3.3 Exact Calculation Algorithm
```text
monthlyRszEur = round2(monthlyGrossEur * 0.1307)
grossFedTax = progressiveBe2026(annualTaxableIncomeEur)
baseFedTaxEur = round2(max(0, grossFedTax - 2887.50))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Monthly gross €3,000 -> Employee RSZ 13.07% = €392.10)**: `monthlyGrossEur=3000, monthlyRszEur=392.1` (S2).
2. **Case 2 (Taxable €11,550 exact 2026 belastingvrije som -> €2,887.50 - €2,887.50 = €0.00)**: `annualTaxableIncomeEur=11550, baseFedTaxEur=0` (S1).
3. **Case 3 (Taxable €16,720 -> €4,180.00 - €2,887.50 = €1,292.50)**: `annualTaxableIncomeEur=16720, baseFedTaxEur=1292.5` (S1).
4. **Case 4 (Taxable €29,510 -> €9,296.00 - €2,887.50 = €6,408.50)**: `annualTaxableIncomeEur=29510, baseFedTaxEur=6408.5` (S1).
5. **Case 5 (Taxable €51,070 -> €18,998.00 - €2,887.50 = €16,110.50)**: `annualTaxableIncomeEur=51070, baseFedTaxEur=16110.5` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Belgium Income Year 2026 (AY 2027) tax brackets (€16,720/€29,510/€51,070), €11,550 tax-free allowance, and 13.07% RSZ across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js and app.js default to 2026 brackets, €11,550 allowance, and 13.07% RSZ); upgraded to R0-VERIFIED. | S1, S2 |
