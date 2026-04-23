import * as p from "@clack/prompts"
import { Command } from "commander"
import { emit, reportError } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { mergeParams, parseJsonParams } from "../cli/foundation/argv.ts"
import { mapError } from "../cli/foundation/error-map.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { detectMode } from "../cli/platform/detect.ts"
import { writeAudit } from "../cli/safety/audit-log.ts"
import { requireTrust } from "../cli/safety/trust-ladder.ts"
import { color } from "../lib/ui/color.ts"
import { selectFields } from "../utils/fields.ts"
import { searchSanctions } from "../workflows/sanciones.ts"

export function sancionesCommand(): Command {
	const cmd = new Command("sanciones").description("Search official OSCE sanctioned-provider data")
	cmd.addCommand(
		new Command("search")
			.description("Search current and fine-based sanctions by RUC or provider name")
			.option("--ruc <ruc>", "provider RUC, 11 digits")
			.option("--proveedor <name>", "provider name substring")
			.option("--estado <estado>", "vigente, historico, or all", "all")
			.option("--from <date>", "start date YYYY-MM-DD")
			.option("--to <date>", "end date YYYY-MM-DD")
			.option("--cache-dir <path>", "cache directory")
			.option("--force", "refresh cached CSV files")
			.option("--params <json>", "canonical agent input JSON")
			.action(async (opts, command) => {
				const flags = parseGlobalFlags(command.optsWithGlobals())
				const params = parseJsonParams(opts.params)
				const input = mergeParams({ ...opts, ...flags }, params)
				const spin = p.spinner()
				try {
					requireTrust("read-only")
					if (
						process.stdout.isTTY &&
						detectMode(flags) === "human" &&
						!flags.quiet &&
						!flags.dryRun
					) {
						spin.start("Reading official sanctions CSV")
					}
					const result = await searchSanctions(input)
					if (
						process.stdout.isTTY &&
						detectMode(flags) === "human" &&
						!flags.quiet &&
						!flags.dryRun
					) {
						spin.stop("Sanctions search complete")
					}
					writeAudit({
						at: new Date().toISOString(),
						command: "sanciones search",
						status: result.status,
						source: result.provenance.source,
						requestId: result.meta.requestId,
					})
					emit(selectFields(result, flags.fields), flags, renderSanctions)
					emitNextSteps(
						[
							{
								command: "osce-seace-cli schema sanciones",
								description: "inspect output contract",
							},
							{
								command: "osce-seace-cli datos abiertos sync --dataset sanciones",
								description: "refresh local cache",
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
						spin.stop("Search failed")
					const mapped = mapError(err)
					reportError(mapped, flags)
					process.exitCode = mapped.exitCode
				}
			}),
	)
	return cmd
}

function renderSanctions(value: unknown): void {
	const result = value as Awaited<ReturnType<typeof searchSanctions>>
	process.stdout.write(`${color.bold("Sanciones OSCE")}\n`)
	process.stdout.write(`  Estado: ${color.accent(result.status)}\n`)
	process.stdout.write(`  Riesgo: ${riskColor(result.risk.level)}\n`)
	process.stdout.write(`  Vigentes: ${color.info(result.risk.activeSanctions)}\n`)
	process.stdout.write(`  Historicas: ${color.info(result.risk.historicalSanctions)}\n`)
	process.stdout.write(`  Fuente: ${color.muted(result.provenance.sourceUrl ?? "unknown")}\n`)
	if (result.sanctions.length === 0) return
	process.stdout.write("\n")
	for (const item of result.sanctions.slice(0, 20)) {
		process.stdout.write(
			`${color.accent(item.proveedor.ruc ?? "sin-ruc")}  ${item.proveedor.nombre ?? ""}\n`,
		)
		process.stdout.write(
			`  ${item.estado ?? "unknown"}  ${item.tipo ?? "unknown"}  ${item.inicio ?? ""}  ${item.resolucion ?? ""}\n`,
		)
		if (item.motivo) process.stdout.write(`  ${color.muted(item.motivo)}\n`)
	}
}

function riskColor(level: string): string {
	if (level === "high") return color.error(level)
	if (level === "medium") return color.warn(level)
	if (level === "none") return color.success(level)
	return color.muted(level)
}
