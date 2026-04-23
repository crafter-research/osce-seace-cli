#!/usr/bin/env bun
import { Command, CommanderError, Option } from "commander"
import pkg from "../package.json" with { type: "json" }
import { reportError } from "../src/cli/agent/json-mode.ts"
import { AppError, mapError, validationError } from "../src/cli/foundation/error-map.ts"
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
	.version(pkg.version, "-V, --version", "print the CLI version")
	.option("--json", "force machine-readable JSON output (auto when stdout is not a TTY)")
	.option("--dry-run", "validate without calling upstream")
	.addOption(
		new Option("--output <format>", "output format: json, ndjson, table, pretty").choices([
			"json",
			"ndjson",
			"table",
			"pretty",
		]),
	)
	.option("--fields <csv>", "comma-separated whitelist of top-level keys")
	.option("--source <source>", "source strategy: auto, portal, open-data", "auto")
	.option("--limit <n>", "maximum rows returned", (value) => Number(value), 50)
	.option("--page <n>", "page number when supported", (value) => Number(value), 1)
	.option("--profile <name>", "config profile")
	.option("--no-input", "disable interactive prompts")
	.option("-q, --quiet", "suppress progress")
	.option("-v, --verbose", "debug logs to stderr")

program.addCommand(statusCommand())
program.addCommand(schemaCommand())
program.addCommand(procedimientosCommand())
program.addCommand(ordenesCommand())
program.addCommand(sancionesCommand())
program.addCommand(datosCommand())

mountHelp(program, pkg.version)
configureErrors(program)

program.parseAsync(process.argv).catch((err) => {
	const flags = {
		json:
			process.argv.includes("--json") ||
			process.argv.includes("--output=json") ||
			process.argv.includes("--output=ndjson"),
		output: outputArg(process.argv),
	}
	if (err instanceof CommanderError) {
		if (err.code === "commander.helpDisplayed") {
			process.exitCode = 0
			return
		}
		const mapped = validationError(cleanCommanderMessage(err.message))
		reportError(mapped, flags)
		process.exitCode = 2
		return
	}
	const mapped = err instanceof AppError ? err : mapError(err)
	reportError(mapped, flags)
	process.exitCode = mapped.exitCode
})

function outputArg(argv: string[]): string | undefined {
	const inline = argv.find((arg) => arg.startsWith("--output="))
	if (inline) return inline.slice("--output=".length)
	const index = argv.indexOf("--output")
	return index >= 0 ? argv[index + 1] : undefined
}

function cleanCommanderMessage(message: string): string {
	return message.replace(/^error: /, "")
}

function configureErrors(command: Command): void {
	command.exitOverride()
	command.configureOutput({ writeErr: () => {} })
	for (const child of command.commands) configureErrors(child)
}
