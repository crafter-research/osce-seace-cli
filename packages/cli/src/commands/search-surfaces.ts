import * as p from "@clack/prompts"
import { Command } from "commander"
import { emit, reportError } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { mergeParams, parseJsonParams } from "../cli/foundation/argv.ts"
import { mapError } from "../cli/foundation/error-map.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { detectMode } from "../cli/platform/detect.ts"
import { color } from "../lib/ui/color.ts"
import { selectFields } from "../utils/fields.ts"
import { inspectSearchSurface } from "../workflows/search.ts"

export function procedimientosCommand(): Command {
	return searchCommand("procedimientos", "Search public selection procedures")
}

export function ordenesCommand(): Command {
	return searchCommand("ordenes", "Search public purchase and service orders")
}

function searchCommand(kind: "procedimientos" | "ordenes", description: string): Command {
	const group = new Command(kind).description(description)
	group.addCommand(
		new Command("search")
			.description(`${description} by validated public filters`)
			.option("--entidad <name>", "entity name")
			.option("--entidad-ruc <ruc>", "entity RUC")
			.option("--query <text>", "keyword")
			.option("--from <date>", "start date YYYY-MM-DD")
			.option("--to <date>", "end date YYYY-MM-DD")
			.option("--estado <estado>", "status filter")
			.option("--params <json>", "canonical agent input JSON")
			.action(async (opts, command) => {
				const flags = parseGlobalFlags(command.optsWithGlobals())
				const params = parseJsonParams(opts.params)
				const input = mergeParams({ ...opts, ...flags }, params)
				const spin = p.spinner()
				try {
					if (
						process.stdout.isTTY &&
						detectMode(flags) === "human" &&
						!flags.quiet &&
						!flags.dryRun
					) {
						spin.start("Inspecting public SEACE search surface")
					}
					const result = await inspectSearchSurface(kind, input)
					if (
						process.stdout.isTTY &&
						detectMode(flags) === "human" &&
						!flags.quiet &&
						!flags.dryRun
					) {
						spin.stop("Search surface inspected")
					}
					emit(selectFields(result, flags.fields), flags, renderPortalSearch)
					emitNextSteps(
						[
							{
								command: "osce-seace-cli status",
								description: "check portal reachability",
							},
							{
								command: `osce-seace-cli schema ${kind}`,
								description: "inspect query contract",
								optional: true,
							},
						],
						flags,
					)
				} catch (err) {
					if (
						process.stdout.isTTY &&
						detectMode(flags) === "human" &&
						!flags.quiet &&
						!flags.dryRun
					)
						spin.stop("Inspection failed")
					const mapped = mapError(err)
					reportError(mapped, flags)
					process.exitCode = mapped.exitCode
				}
			}),
	)
	return group
}

function renderPortalSearch(value: unknown): void {
	const result = value as Awaited<ReturnType<typeof inspectSearchSurface>>
	process.stdout.write(`${color.bold("SEACE search surface")}\n`)
	process.stdout.write(`  Status: ${color.warn(result.status)}\n`)
	process.stdout.write(`  Source: ${color.muted(result.provenance.sourceUrl ?? "unknown")}\n`)
	if (result.portal) {
		process.stdout.write(
			`  JSF view state: ${result.portal.hasJsfViewState ? color.success("yes") : color.warn("no")}\n`,
		)
		process.stdout.write(
			`  reCAPTCHA v3: ${result.portal.hasRecaptchaV3 ? color.warn("yes") : color.success("no")}\n`,
		)
		process.stdout.write(`  Updated: ${result.portal.updatedAt ?? "unknown"}\n`)
	}
	process.stdout.write("  Result rows: 0\n")
	process.stdout.write(
		`${color.dim("  Search submission needs recon because the public page uses reCAPTCHA v3.")}\n`,
	)
}
