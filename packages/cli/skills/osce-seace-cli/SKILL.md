---
name: osce-seace-cli
description: Query public OSCE/SEACE procurement and sanctions data through an agent-first CLI.
---

# osce-seace-cli

Use this skill when an agent needs public OSCE/SEACE procurement checks, source reachability, sanctions lookup, or schema introspection.

## Commands

```bash
osce-seace-cli status --json
osce-seace-cli sanciones search --ruc 20100994128 --json
osce-seace-cli sanciones search --proveedor "CONSTRUCTORA" --estado vigente --json
osce-seace-cli datos abiertos sync --dataset sanciones --dry-run --json
osce-seace-cli schema sanciones --json
```

## JSON Shapes

`sanciones search` returns:

```json
{
	"ok": true,
	"status": "found",
	"query": {},
	"risk": {
		"hasSanctions": true,
		"activeSanctions": 1,
		"historicalSanctions": 0,
		"level": "high"
	},
	"sanctions": [],
	"provenance": {},
	"meta": {}
}
```

`procedimientos search` and `ordenes search` validate input and inspect the live public portal. In v0.1.0, they return `needs-recon` because public JSF search submission is protected by reCAPTCHA v3.

