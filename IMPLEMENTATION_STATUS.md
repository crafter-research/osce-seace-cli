# Implementation Status

## Commands Implemented

- [x] `osce-seace-cli status`
- [x] `osce-seace-cli whoami` alias
- [x] `osce-seace-cli schema <resource>`
- [x] `osce-seace-cli sanciones search`
- [x] `osce-seace-cli datos abiertos sync --dataset sanciones`
- [x] `osce-seace-cli procedimientos search` as validated live portal-surface probe
- [x] `osce-seace-cli ordenes search` as validated live portal-surface probe

## Commands Planned But Skipped

- `contratos search`: skipped because no verified contracts endpoint or open-data file URL was confirmed.
- Full `procedimientos search` result scraping: skipped because live public form submission uses reCAPTCHA v3 and needs browser recon plus terms review.
- Full `ordenes search` result scraping: skipped for the same JSF and reCAPTCHA reason.
- Excel export download: skipped because export postback and generated file flow are unverified.

## Dogfood

- [x] `status --json`: pass
- [x] `schema sanciones --json`: pass
- [x] `sanciones search --ruc ... --json`: pass, real official CSV data
- [x] `datos abiertos sync --dataset sanciones --dry-run --json`: pass
- [x] `datos abiertos sync --dataset sanciones --json`: pass
- [x] `procedimientos search ... --json`: pass with `needs-recon`
- [x] `ordenes search ... --json`: pass with `needs-recon`

## cligentic Blocks Installed

- [x] `detect`
- [x] `json-mode`
- [x] `next-steps`
- [x] `global-flags`
- [x] `error-map`
- [x] `argv`
- [x] `banner`
- [x] `xdg-paths`
- [x] `open-url`
- [x] `trust-ladder`
- [x] `audit-log`
- [x] `killswitch`

## Blockers And Open Questions

- SEACE public searches need JSF postback recon and reCAPTCHA handling policy.
- Direct `bi.seace.gob.pe` open-data API access returned HTTP 401.
- `datosabiertos.gob.pe` API can return HTTP 418 without browser-like headers.
- Contracts, procedures, and orders CSV URLs remain unverified.
- Portal terms and open-data license details need final review before defaulting to any non-cache bulk behavior.

## Estimated Effort To v0.2.0

2 to 4 days:

- 1 day for browser recon and legal terms review.
- 1 day for verified contracts and orders open-data adapters.
- 1 day for tests, schema hardening, and field dictionaries.
- 1 day buffer for JSF export behavior or captcha-related blockers.

## Recommendation

Keep iterating before npm publish. The sanctions and source-status commands are shippable as a narrow v0.1.0, but the procurement monitoring story needs verified contracts, orders, and procedures datasets for a public release.

