# Agent Context

The agent is not a trusted operator.

This CLI is read-only in v0.1.0. It queries public OSCE/SEACE surfaces, validates inputs locally, emits JSON for agents, and records minimal audit entries for command execution. It does not authenticate, submit bids, upload offers, mutate SEACE state, bypass captcha, or automate supplier/admin flows.

## Architecture

- Entry point: `bin/osce-seace.ts`
- CLI framework: Commander
- Human prompts and spinners: `@clack/prompts`
- Colors: `picocolors` through `src/lib/ui/color.ts`
- Agent output: `src/cli/agent/json-mode.ts`
- Next actions: `src/cli/agent/next-steps.ts`
- Errors: `src/cli/foundation/error-map.ts`
- HTTP: `src/lib/http.ts`, serial conservative requests with retries
- Cache: XDG paths through `src/cli/foundation/xdg-paths.ts`
- Data source: official OSCE Confluence attachments for sanctions CSVs

## Auth Flow

Auth pattern is `public-no-auth`.

Exact sequence for `sanciones search`:

1. Validate RUC or provider name.
2. Resolve cache directory.
3. Download `sancionados.csv` and `sancionados_multa.csv` from official OSCE Confluence attachments when missing or `--force` is set.
4. Decode as `iso-8859-1`.
5. Parse pipe-delimited rows.
6. Normalize sanctions with source URLs, raw fields, and risk counts.

No credentials, API keys, or session tokens are stored.

## Critical Gotchas

- The public SEACE search page is JSF and includes `javax.faces.ViewState`.
- The same page includes reCAPTCHA v3. The CLI does not submit protected search forms in v0.1.0.
- Portal search commands return `needs-recon` with live page metadata instead of fabricating result rows.
- Datos Abiertos on gob.pe points users to `bi.seace.gob.pe`, but direct Pentaho access returned HTTP 401 during dogfood.
- OSCE Confluence CSV attachments are accessible anonymously and redirect to temporary Atlassian media URLs.
- CSV files are pipe-delimited, not comma-delimited.
- CSV text is effectively Latin-1. Use `TextDecoder("iso-8859-1")`.
- The portal did not expose rate limit headers during dogfood.

## Failure Modes

- HTTP 418 from `datosabiertos.gob.pe` API can happen without browser-like headers.
- HTTP 401 from `bi.seace.gob.pe` means the Pentaho portal path is not a direct public API.
- reCAPTCHA on SEACE means portal search must stop and report `blocked`.
- Invalid RUC exits with code `2`.
- Upstream unavailable exits with code `5`.
- Unsupported or unreconned source paths exit with code `7` only when raised as errors. Current portal-surface commands return a successful `needs-recon` envelope for agent planning.

