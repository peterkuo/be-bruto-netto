# BE Bruto-Netto Salary

A focused, 100% local and offline Belgian gross-to-net and net-to-gross salary calculator (`BE` region-locked, `v001 · Beta`, Dutch `nl` and English `en`).

## Key Features

- **Belgian Payroll Engine (`calc.js`)**: Exact integer-eurocent arithmetic covering **2025** and **2026** income years (`FOD Financiën` & `RSZ / ONSS`):
  - **RSZ / ONSS (13.07%)**: Uncapped employee social security contribution (100% white-collar / *bediende* or 108% blue-collar / *arbeider* base).
  - **Werkbonus (Luik A + Luik B)**: Two-tier low-wage RSZ reduction with part-time regime pro-rating, plus the compensating Fiscal Werkbonus tax credit (33.14% / 52.54%, capped at €765/year).
  - **Professional Expenses (*Beroepskosten*)**: 30% flat-rate deduction capped at €6,070 (2026) or €5,930 (2025).
  - **Progressive IPP Brackets**: 25%, 40%, 45%, and 50% federal brackets with indexed tax-free allowance (*belastingvrije som*: €11,550 in 2026 / €10,910 in 2025) and dependent-children supplements.
  - **Municipal Tax & BBSZ**: Editable municipal surcharge (*gemeentebelasting*, default 7%) and single/individual Special Social Security Contribution (*Bijzondere bijdrage sociale zekerheid*, capped at €731.28/year).
- **Bidirectional Solver**: Instant **Bruto → Netto** and binary-search **Netto → Bruto** conversion across monthly or annual (12 / 13.92 months) input.
- **Responsive & Printable**: Two-column desktop view (`1280×800`), two-tab mobile layout (`390×844`), and clean A4 payslip summary via `@media print`.
- **Offline & Private**: Zero external runtime CDNs, zero tracking beyond anonymous public page-view count on the hosted site, and a single-file `offline.html` download (`Ctrl+S` / `⌘S`).

> **Disclaimer**: Provided for local estimation only. Does not constitute official tax, legal, or payroll advice. Always verify against FOD Financiën, RSZ, or your Belgian payroll secretariat.

## Development & Verification

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
```

## Author & License

Created by **TaiOne** · [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
