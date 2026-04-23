# DOGFOOD

## Blocks Used

| Block | Used for |
|---|---|
| `detect` | TTY, color, JSON mode, CI detection |
| `json-mode` | Human vs JSON output, NDJSON arrays, structured stderr |
| `next-steps` | Agent-readable follow-up commands |
| `global-flags` | Shared `--json`, `--dry-run`, `--fields`, `--source`, `--limit`, `--page` |
| `error-map` | Typed errors and exit codes |
| `argv` | `--params` JSON merge for agent input |
| `banner` | TTY-only SEACE ASCII header |
| `xdg-paths` | Cross-platform cache and audit paths |
| `open-url` | Cross-platform URL opener utility, included for future docs/source workflows |
| `trust-ladder` | Explicit read-only gate for v0.1.0 |
| `audit-log` | Local JSONL command audit records |
| `killswitch` | Local stop flag support for future command expansion |

## What Worked

- Commander help renders with the SEACE banner and canonical sections.
- `schema` emits valid JSON to stdout.
- `status` reaches the live SEACE public page, gob.pe service page, and OSCE Confluence API.
- `sanciones search` downloads and parses official OSCE CSV data.
- `datos abiertos sync --dataset sanciones` caches the verified CSV locally.
- Portal probes detect JSF view state and reCAPTCHA v3 without submitting protected forms.

## Issues Found

- `datosabiertos.gob.pe` API can return HTTP 418 without browser-like headers.
- `bi.seace.gob.pe` Pentaho path returned HTTP 401, so it is not treated as a direct API in v0.1.0.
- The public SEACE search page includes reCAPTCHA v3. The CLI stops before form submission.
- OSCE CSVs are pipe-delimited and Latin-1 compatible, so UTF-8 decoding produces replacement characters.
- No upstream rate limit headers were observed on SEACE or OSCE Confluence responses.

## Commands Tested

```bash
bun osce-seace-cli status --json
```

Sanitized output:

```json
{
	"ok": true,
	"auth": "public-no-auth",
	"portal": {
		"status": 200,
		"hasJsfViewState": true,
		"hasRecaptchaV3": true,
		"updatedAt": "21 de abril del 2026"
	}
}
```

```bash
bun osce-seace-cli sanciones search --ruc 20100994*** --json --limit 2
```

Sanitized output:

```json
{
	"ok": true,
	"status": "found",
	"risk": {
		"hasSanctions": true,
		"activeSanctions": 1,
		"historicalSanctions": 0,
		"level": "high"
	},
	"meta": {
		"count": 1
	}
}
```

```bash
bun osce-seace-cli datos abiertos sync --dataset sanciones --dry-run --json
```

Output:

```json
{
	"ok": true,
	"dryRun": true,
	"status": "would-download",
	"dataset": {
		"name": "sanciones",
		"format": "csv",
		"reconStatus": "verified"
	}
}
```

```bash
bun osce-seace-cli datos abiertos sync --dataset sanciones --json
```

Output:

```json
{
	"ok": true,
	"status": "downloaded",
	"meta": {
		"count": 9230
	}
}
```

```bash
bun osce-seace-cli procedimientos search --query limpieza --from 2026-04-01 --to 2026-04-23 --json
```

Output:

```json
{
	"ok": true,
	"status": "needs-recon",
	"procedures": [],
	"provenance": {
		"source": "portal",
		"reconStatus": "blocked"
	}
}
```

```bash
bun osce-seace-cli ordenes search --entidad-ruc 20131380*** --json
```

Output:

```json
{
	"ok": true,
	"status": "needs-recon",
	"orders": [],
	"provenance": {
		"source": "portal",
		"reconStatus": "blocked"
	}
}
```

## Performance

| Command | Approx latency |
|---|---:|
| `status --json` | 1.6s |
| `sanciones search --ruc ... --json --limit 2` | 0.1s with warm cache, 2.8s cold cache |
| `datos abiertos sync --dataset sanciones --dry-run --json` | 0.1s |
| `datos abiertos sync --dataset sanciones --json` | 0.1s with warm cache |
| `procedimientos search ... --json` | 1.0s |
| `ordenes search ... --json` | 0.9s |

## Rate Limits Observed

- SEACE public page did not send rate limit headers.
- OSCE Confluence attachment responses did not send rate limit headers.
- Atlassian media responses exposed `access-control-expose-headers`, `content-length`, `cache-control`, and trace IDs.
- The CLI still uses serial requests and retries for idempotent reads.

## Next Iteration

- Run browser recon for the JSF search pages and record HAR, view state, form IDs, and reCAPTCHA behavior.
- Identify stable contracts, procedures, and orders open-data CSV URLs.
- Add `contratos search` once a verified source exists.
- Add CSV field dictionaries to schemas after source dictionaries are downloaded.
- Add tests for CSV parsing, RUC validation, and JSON output shapes.

