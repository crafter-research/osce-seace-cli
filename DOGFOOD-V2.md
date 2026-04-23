# DOGFOOD-V2 - osce-seace-cli

**Date**: 2026-04-23
**Tester**: codex crest-alpha
**DNI tested**: 71239256
**RUC tested**: 10712392567, fallback 10481234567
**Commands exercised**: 68

## Summary

- Commands working: 7/7 exposed command paths
- Help surfaces working: 14/14 after fixes
- Fixes applied: 2 commits
- Blockers documented: 6
- Recommendation: needs work before npm release

The CLI works as a narrow OSCE/SEACE tool. `status`, `schema`, `sanciones search`, and `datos abiertos sync --dataset sanciones` are usable. `procedimientos search` and `ordenes search` correctly stop at portal-surface recon because the live public portal exposes JSF state and reCAPTCHA v3.

The broader matrix mentions BCRP, JNE, SUNARP, SUNEDU, MTC, SUTRAN, `deuda`, and `vehiculo`. Those commands and schemas are not exposed by this repo. I did not invent endpoints or add unrelated CLI surfaces.

## Per-command results

### `osce-seace-cli --help`

- Status: works
- Exit code: 0
- Response time: 72 ms
- Output shape: human help, 2483 bytes, 55 lines
- Real output trimmed:

```text
USAGE
  osce-seace-cli [options] [command]

COMMANDS
  datos
  ordenes
  procedimientos
  sanciones
  schema
  status (whoami)
```

- Issues found: root help was good, nested help did not list global flags or examples
- Fixes applied: `a92273a`
- Blockers: none

### `osce-seace-cli --version`

- Status: works
- Exit code: 0
- Response time: 66 ms
- Output shape: text, 6 bytes
- Real output trimmed:

```text
0.1.0
```

- Issues found: none
- Fixes applied: none
- Blockers: none

### `osce-seace-cli schema <resource> --json`

- Status: works
- Resources tested: `procedimientos`, `ordenes`, `sanciones`, `datos-abiertos`, `audit-entry`
- Exit code: 0 for all canonical resources
- Response time: 65 to 69 ms
- Output shape: one JSON object on stdout, next-step JSON on stderr
- Real output trimmed:

```json
{"ok":true,"entity":"sanciones","version":"0.1.0","inputSchemaPath":"schemas/sanciones.input.json","outputSchemaPath":"schemas/sanciones.output.json","trust":"read-only"}
```

- Issues found: `schema sancion` failed before fix; error said only `Invalid input.`
- Fixes applied: `a92273a` added supported aliases for `sancion`, `procedimiento`, `orden`, `datos`, `opendata`, and `audit`; `0d09c32` preserved validation detail
- Blockers: schemas for `deuda` and `vehiculo` are not part of this CLI

### `osce-seace-cli status --json`

- Status: works
- Exit code: 0
- Response time: 1503 ms
- Output shape: JSON object, 1338 bytes
- Real output trimmed:

```json
{"ok":true,"auth":"public-no-auth","portal":{"ok":true,"status":200,"hasJsfViewState":true,"hasRecaptchaV3":true,"updatedAt":"21 de abril del 2026"},"openData":{"ok":true,"status":200},"gobPe":{"ok":true,"status":200}}
```

- Issues found: none
- Fixes applied: `0d09c32` prevents spinner control codes in redirected human output
- Blockers: portal search submission still needs recon due to reCAPTCHA v3

### `osce-seace-cli whoami --json`

- Status: works
- Exit code: 0
- Response time: 1326 ms
- Output shape: same JSON contract as `status`
- Real output trimmed:

```json
{"ok":true,"auth":"public-no-auth","portal":{"ok":true,"status":200,"hasJsfViewState":true,"hasRecaptchaV3":true}}
```

- Issues found: none
- Fixes applied: none
- Blockers: none

### `osce-seace-cli sanciones search`

- Status: works
- Commands executed:

```bash
osce-seace-cli sanciones search --ruc 10712392567 --json --limit 5
osce-seace-cli sanciones search --ruc 10481234567 --json --limit 5
osce-seace-cli sanciones search --proveedor CONSTRUCTORA --json --limit 3
osce-seace-cli sanciones search --ruc 10712392567 --dry-run --json
```

- Exit code: 0 for valid inputs
- Response time: 71 to 96 ms with warm cache
- Output shape: JSON object on stdout, next-step JSON on stderr
- Real output trimmed:

```json
{"ok":true,"dryRun":false,"status":"clear","query":{"ruc":"10712392567","source":"open-data"},"risk":{"hasSanctions":false,"activeSanctions":0,"historicalSanctions":0,"level":"none"},"sanctions":[]}
```

```json
{"ok":true,"status":"found","query":{"proveedor":"CONSTRUCTORA"},"risk":{"hasSanctions":true,"activeSanctions":3,"level":"high"},"meta":{"count":3}}
```

- Issues found: invalid `--estado` returned generic `Invalid input.` before fix; `--output ndjson` and `--output table` were not accepted before fix
- Fixes applied: `0d09c32`
- Blockers: no RUC check-digit validation yet; current validation only checks length and supported prefix

### `osce-seace-cli procedimientos search`

- Status: partial
- Commands executed:

```bash
osce-seace-cli procedimientos search --query limpieza --from 2026-04-01 --to 2026-04-23 --json --limit 5
osce-seace-cli procedimientos search --entidad-ruc 20131380951 --query obra --json --limit 2
osce-seace-cli procedimientos search --query limpieza --from 2026-04-01 --to 2026-04-23 --dry-run --json
```

- Exit code: 0 for valid inputs
- Response time: 66 ms dry run, 862 to 982 ms live portal probe
- Output shape: JSON object with empty `procedures`, portal metadata, and `needs-recon`
- Real output trimmed:

```json
{"ok":true,"dryRun":false,"status":"needs-recon","query":{"text":"limpieza","from":"2026-04-01","to":"2026-04-23","source":"auto","limit":5,"page":1},"procedures":[],"provenance":{"source":"portal","reconStatus":"blocked"}}
```

- Issues found: expected partial behavior, but help did not clearly show global flags and examples before fix
- Fixes applied: `a92273a`
- Blockers: full result scraping needs JSF postback recon and a reCAPTCHA policy decision

### `osce-seace-cli ordenes search`

- Status: partial
- Commands executed:

```bash
osce-seace-cli ordenes search --entidad-ruc 20131380951 --json --limit 5
osce-seace-cli ordenes search --query computadoras --from 2026-01-01 --to 2026-04-23 --json --limit 2
osce-seace-cli ordenes search --entidad-ruc 20131380951 --dry-run --json
```

- Exit code: 0 for valid inputs
- Response time: 68 ms dry run, 991 to 1236 ms live portal probe
- Output shape: JSON object with empty `orders`, portal metadata, and `needs-recon`
- Real output trimmed:

```json
{"ok":true,"dryRun":false,"status":"needs-recon","query":{"entidadRuc":"20131380951","source":"auto","limit":5,"page":1},"orders":[],"provenance":{"source":"portal","reconStatus":"blocked"}}
```

- Issues found: same help discoverability issue as `procedimientos`
- Fixes applied: `a92273a`
- Blockers: full result scraping needs JSF postback recon and a reCAPTCHA policy decision

### `osce-seace-cli datos abiertos sync`

- Status: works for `sanciones`, partial for unreconned datasets
- Commands executed:

```bash
osce-seace-cli datos abiertos sync --dataset sanciones --dry-run --json
osce-seace-cli datos abiertos sync --dataset sanciones --json
osce-seace-cli datos abiertos sync --dataset procedimientos --json
osce-seace-cli datos abiertos sync --dataset ordenes --json
osce-seace-cli datos abiertos sync --dataset contratos --json
```

- Exit code: 0 for supported dataset names
- Response time: 67 to 80 ms with warm cache
- Output shape: JSON object on stdout, next-step JSON on stderr
- Real output trimmed:

```json
{"ok":true,"dryRun":false,"status":"downloaded","dataset":{"name":"sanciones","official":true,"format":"csv","reconStatus":"verified"},"meta":{"count":9230}}
```

```json
{"ok":true,"status":"needs-recon","dataset":{"name":"procedimientos","url":null,"format":"unknown","reconStatus":"needs-recon"}}
```

- Issues found: missing `--dataset` and bad `--dataset` emitted plain or generic errors before fix
- Fixes applied: `0d09c32`, `a92273a`
- Blockers: verified direct open-data URLs are still missing for procedures, orders, and contracts

## Edge cases and error handling

| Command | Expected | Observed after fix |
|---|---:|---|
| `sanciones search --ruc "" --json` | exit 2 | JSON validation error, `Provide --ruc or --proveedor` |
| `sanciones search --ruc 123 --json` | exit 2 | JSON validation error, `RUC must be exactly 11 digits` |
| `sanciones search --ruc abc --json` | exit 2 | JSON validation error, `RUC must be exactly 11 digits` |
| `sanciones search --ruc 712392561234 --json` | exit 2 | JSON validation error, `RUC must be exactly 11 digits` |
| `procedimientos search --entidad-ruc 12345 --json` | exit 2 | JSON validation error, `--entidad-ruc must be exactly 11 digits` |
| `procedimientos search --source marciano --json` | exit 2 | JSON validation error, `--source must be auto, portal, or open-data` |
| `datos abiertos sync --json` | exit 2 | JSON validation error, no plain Commander text |
| `sanciones search --bogus --json` | exit 2 | JSON validation error, no plain Commander text |
| `schema marciano --json` | exit 2 | JSON validation error, `Unknown schema: marciano` |

## Output format consistency

Commands tested:

```bash
osce-seace-cli sanciones search --ruc 10712392567 --limit 1
osce-seace-cli sanciones search --ruc 10712392567 --limit 1 --json
osce-seace-cli sanciones search --ruc 10712392567 --limit 1 --output ndjson
osce-seace-cli sanciones search --ruc 10712392567 --limit 1 --output table
```

- `--json` and `--output ndjson` emit one JSON object for object results.
- `--output table` emits human output and no spinner escape sequences after `0d09c32`.
- Piped mode without `--json` auto-emits JSON.
- Stderr carries next-step messages and does not contaminate stdout.
- Current NDJSON behavior is only meaningful for array outputs. Object outputs remain one JSON line.

## Agent-first checks

```bash
osce-seace-cli sanciones search --ruc 10712392567 > /tmp/out.ndjson 2> /tmp/err.log
python3 -m json.tool /tmp/out.ndjson
```

- Status: works
- Stdout: valid JSON
- Stderr: next-step JSON records only
- Issue: file extension `ndjson` is misleading for object output, but the line is valid JSON

## Fixes applied this session

| Commit | Area | Change |
|---|---|---|
| `0d09c32` | cli | Added `--output`, JSON Commander errors, validation detail preservation, and TTY-gated spinners |
| `a92273a` | help/schema | Added supported schema aliases, nested global options, and command examples |

## Blockers for Hunter's review

| Severity | Area | Description | Suggested fix |
|---|---|---|---|
| high | portal | `procedimientos search` and `ordenes search` cannot submit live searches because the public portal uses JSF state and reCAPTCHA v3 | Browser recon with HAR capture, legal review, and explicit policy before automation |
| high | open data | Procedures, orders, and contracts do not have verified direct dataset URLs | Locate stable official CSV, XLSX, API, or export URLs and add adapters only after verification |
| medium | scope | The requested matrix includes BCRP, JNE, SUNARP, SUNEDU, MTC, SUTRAN, `deuda`, and `vehiculo`, but this repo exposes only OSCE/SEACE commands | Decide whether this CLI should stay OSCE-only or split the broader Peru public-data matrix into separate CLIs |
| medium | validation | RUC validation does not enforce check digit | Add Peru RUC check-digit validation with tests |
| medium | output | `--output ndjson` for object results emits one JSON object line, not event or row NDJSON | Either document object-line semantics or emit selected arrays as line-delimited records |
| low | help | Group-level help now has global options, but only leaf commands have tailored examples | Add examples for `datos`, `datos abiertos`, `procedimientos`, `ordenes`, and `sanciones` groups if users ask for group-level guidance |

## Recommendations

- Ship to npm: needs work
- Next user-visible improvement: add verified open-data adapters for procedures, orders, and contracts, or clearly label this release as sanctions/status only
- First new-user trip point: expecting `procedimientos search` and `ordenes search` to return rows, when they currently return `needs-recon`
- Keep current read-only posture until portal automation policy is resolved
