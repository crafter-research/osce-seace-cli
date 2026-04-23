import type { Command } from "commander"
import { PRIMARY, ACCENT } from "../banner.ts"
import { gradientV } from "../output.ts"
import { color } from "./color.ts"
import { logo, tagline } from "./logo.ts"

export function renderHeader(version?: string): string {
	return `${gradientV(PRIMARY, ACCENT)(logo())}\n${tagline(version)}\n`
}

export function mountHelp(program: Command, version?: string): void {
	program.configureHelp({
		sortSubcommands: true,
		subcommandTerm: (cmd) =>
			cmd.name() + (cmd.aliases().length ? ` (${cmd.aliases().join(", ")})` : ""),
		formatHelp: (cmd, helper) => {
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
				const termWidth = cmds.reduce((m, c) => Math.max(m, helper.subcommandTerm(c).length), 0)
				lines.push("")
				lines.push(color.bold("COMMANDS"))
				for (const sub of cmds) {
					const term = helper.subcommandTerm(sub).padEnd(termWidth)
					lines.push(`  ${color.accent(term)}  ${color.muted(sub.description() || "")}`)
				}
			}
			const opts = helper.visibleOptions(cmd)
			if (opts.length) {
				const termWidth = opts.reduce((m, o) => Math.max(m, helper.optionTerm(o).length), 0)
				lines.push("")
				lines.push(color.bold("OPTIONS"))
				for (const opt of opts) {
					const term = helper.optionTerm(opt).padEnd(termWidth)
					lines.push(`  ${color.info(term)}  ${color.muted(helper.optionDescription(opt))}`)
				}
			}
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
			return `${lines.join("\n")}\n`
		},
	})
}

function example(lines: string[], comment: string, command: string): void {
	lines.push(`  ${color.muted("#")} ${color.dim(comment)}`)
	lines.push(`  ${color.accent("osce-seace-cli")} ${color.info(command)}`)
	lines.push("")
}
