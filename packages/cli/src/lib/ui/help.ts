import type { Command, Help, HelpConfiguration, Option } from "commander"
import { getGlobalFlagDefs } from "../../cli/foundation/global-flags.ts"
import { ACCENT, PRIMARY } from "../banner.ts"
import { gradientV } from "../output.ts"
import { color } from "./color.ts"
import { logo, tagline } from "./logo.ts"

export function renderHeader(version?: string): string {
	return `${gradientV(PRIMARY, ACCENT)(logo())}\n${tagline(version)}\n`
}

export function mountHelp(program: Command, version?: string): void {
	const config = {
		sortSubcommands: true,
		subcommandTerm: (cmd: Command) =>
			cmd.name() + (cmd.aliases().length ? ` (${cmd.aliases().join(", ")})` : ""),
		formatHelp: (cmd: Command, helper: Help) => {
			const name = helper.commandUsage(cmd)
			const desc = cmd.description()
			const lines: string[] = []
			if (cmd === program) lines.push(renderHeader(version))
			lines.push(color.bold("USAGE"))
			lines.push(`  ${color.accent(name)}`)
			if (desc) {
				lines.push("")
				lines.push(color.bold("DESCRIPTION"))
				lines.push(`  ${desc}`)
			}
			const cmds = helper.visibleCommands(cmd)
			if (cmds.length) {
				const termWidth = cmds.reduce(
					(m: number, c: Command) => Math.max(m, helper.subcommandTerm(c).length),
					0,
				)
				lines.push("")
				lines.push(color.bold("COMMANDS"))
				for (const sub of cmds) {
					const term = helper.subcommandTerm(sub).padEnd(termWidth)
					lines.push(`  ${color.accent(term)}  ${color.muted(sub.description() || "")}`)
				}
			}
			const opts = helper.visibleOptions(cmd)
			if (opts.length) {
				const termWidth = opts.reduce(
					(m: number, o: Option) => Math.max(m, helper.optionTerm(o).length),
					0,
				)
				lines.push("")
				lines.push(color.bold("OPTIONS"))
				for (const opt of opts) {
					const term = helper.optionTerm(opt).padEnd(termWidth)
					lines.push(`  ${color.info(term)}  ${color.muted(helper.optionDescription(opt))}`)
				}
			}
			if (cmd !== program) addGlobalOptions(lines)
			if (cmd === program) {
				lines.push("")
				lines.push(color.bold("EXAMPLES"))
				example(lines, "Check source reachability", "status --json")
				example(
					lines,
					"Search current provider sanctions by RUC",
					"sanciones search --ruc 20100994128",
				)
				example(
					lines,
					"Inspect official sanctions dataset cache",
					"datos abiertos sync --dataset sanciones --dry-run",
				)
				example(
					lines,
					"Validate a SEACE procedure query",
					"procedimientos search --query limpieza --from 2026-04-01 --json",
				)
				example(lines, "Expose agent schema", "schema sanciones")
				lines.push(
					color.dim("webctl IR: pending. No webctl source file is available for this portal."),
				)
			}
			const examples = examplesFor(cmd)
			if (cmd !== program && examples.length) {
				lines.push("")
				lines.push(color.bold("EXAMPLES"))
				for (const item of examples) example(lines, item.comment, item.command)
			}
			return `${lines.join("\n")}\n`
		},
	}
	configureHelpTree(program, config)
}

function configureHelpTree(command: Command, config: HelpConfiguration): void {
	command.configureHelp(config)
	for (const child of command.commands) configureHelpTree(child, config)
}

function addGlobalOptions(lines: string[]): void {
	const defs = getGlobalFlagDefs()
	const termWidth = defs.reduce((m, option) => Math.max(m, option.flag.length), 0)
	lines.push("")
	lines.push(color.bold("GLOBAL OPTIONS"))
	for (const option of defs) {
		lines.push(`  ${color.info(option.flag.padEnd(termWidth))}  ${color.muted(option.description)}`)
	}
}

function examplesFor(cmd: Command): Array<{ comment: string; command: string }> {
	const parent = cmd.parent?.name()
	const name = cmd.name()
	if (name === "status") {
		return [
			{ comment: "Check all public sources as JSON", command: "status --json" },
			{ comment: "Use the auth-posture alias", command: "whoami --json" },
		]
	}
	if (name === "schema") {
		return [
			{ comment: "Inspect sanctions schemas", command: "schema sanciones --json" },
			{ comment: "Use a supported friendly alias", command: "schema sancion --json" },
			{ comment: "Inspect open-data sync schemas", command: "schema datos --json" },
		]
	}
	if (parent === "sanciones" && name === "search") {
		return [
			{ comment: "Search by RUC", command: "sanciones search --ruc 10712392567 --json" },
			{
				comment: "Search by provider name",
				command: "sanciones search --proveedor CONSTRUCTORA --limit 3",
			},
			{
				comment: "Validate without network",
				command: "sanciones search --ruc 10712392567 --dry-run --json",
			},
		]
	}
	if ((parent === "procedimientos" || parent === "ordenes") && name === "search") {
		return [
			{
				comment: "Inspect portal surface",
				command: `${parent} search --query limpieza --from 2026-04-01 --json`,
			},
			{
				comment: "Validate an entity RUC query",
				command: `${parent} search --entidad-ruc 20131380951 --dry-run --json`,
			},
		]
	}
	if (parent === "abiertos" && name === "sync") {
		return [
			{
				comment: "Inspect verified sanctions dataset",
				command: "datos abiertos sync --dataset sanciones --dry-run --json",
			},
			{
				comment: "Cache sanctions data",
				command: "datos abiertos sync --dataset sanciones --json",
			},
			{
				comment: "Check unreconned datasets",
				command: "datos abiertos sync --dataset procedimientos --json",
			},
		]
	}
	return []
}

function example(lines: string[], comment: string, command: string): void {
	lines.push(`  ${color.muted("#")} ${color.dim(comment)}`)
	lines.push(`  ${color.accent("osce-seace-cli")} ${color.info(command)}`)
	lines.push("")
}
