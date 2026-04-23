#!/usr/bin/env bun
import { Command } from "commander"
import pkg from "../package.json" with { type: "json" }
import { datosCommand } from "../src/commands/datos-abiertos.ts"
import { sancionesCommand } from "../src/commands/sanciones.ts"
import { schemaCommand } from "../src/commands/schema.ts"
import { ordenesCommand, procedimientosCommand } from "../src/commands/search-surfaces.ts"
import { statusCommand } from "../src/commands/status.ts"
import { mountHelp } from "../src/lib/ui/help.ts"

const program = new Command()

program
	.name("osce-seace-cli")
	.description("Agent-first CLI for public OSCE/SEACE procurement checks")
	.version(pkg.version, "-V, --cli-version", "print the CLI version")
	.option("--json", "force machine-readable JSON output (auto when stdout is not a TTY)")
	.option("--dry-run", "validate without calling upstream")
	.option("--fields <csv>", "comma-separated whitelist of top-level keys")
	.option("--source <source>", "source strategy: auto, portal, open-data", "auto")
	.option("--limit <n>", "maximum rows returned", (value) => Number(value), 50)
	.option("--page <n>", "page number when supported", (value) => Number(value), 1)
	.option("--profile <name>", "config profile")
	.option("--no-input", "disable interactive prompts")
	.option("-q, --quiet", "suppress progress")
	.option("-v, --verbose", "debug logs to stderr")

mountHelp(program, pkg.version)

program.addCommand(statusCommand())
program.addCommand(schemaCommand())
program.addCommand(procedimientosCommand())
program.addCommand(ordenesCommand())
program.addCommand(sancionesCommand())
program.addCommand(datosCommand())

program.parseAsync(process.argv).catch((err) => {
	process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`)
	process.exitCode = 1
})
