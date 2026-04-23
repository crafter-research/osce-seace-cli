import * as p from "@clack/prompts"
import { Command } from "commander"
import { emit, reportError } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { mapError } from "../cli/foundation/error-map.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { detectMode } from "../cli/platform/detect.ts"
import { writeAudit } from "../cli/safety/audit-log.ts"
import { color } from "../lib/ui/color.ts"
import { selectFields } from "../utils/fields.ts"
import { syncOpenData } from "../workflows/sanciones.ts"

export function datosCommand(): Command {
	const datos = new Command("datos").description("Official open-data operations")
	const abiertos = new Command("abiertos").description("Inspect and cache official OSCE open data")
	abiertos.addCommand(
		new Command("sync")
			.description("Inspect or download an official open-data dataset")
			.requiredOption("--dataset <name>", "procedimientos, ordenes, contratos, or sanciones")
			.option("--cache-dir <path>", "cache directory")
			.option("--force", "refresh cached file")
			.action(async (opts, command) => {
				const flags = parseGlobalFlags(command.optsWithGlobals())
				const spin = p.spinner()
				try {
					if (
						process.stdout.isTTY &&
						detectMode(flags) === "human" &&
						!flags.quiet &&
						!flags.dryRun
					) {
						spin.start("Syncing open-data dataset")
					}
					const result = await syncOpenData({ ...opts, dryRun: flags.dryRun })
					if (
						process.stdout.isTTY &&
						detectMode(flags) === "human" &&
						!flags.quiet &&
						!flags.dryRun
					) {
						spin.stop("Open-data sync complete")
					}
					writeAudit({
						at: new Date().toISOString(),
						command: "datos abiertos sync",
						status: result.status,
						source: "open-data",
						requestId: result.meta.requestId,
					})
					emit(selectFields(result, flags.fields), flags, renderSync)
					emitNextSteps(
						[
							{
								command: "osce-seace-cli sanciones search --ruc <ruc>",
								description: "query cached sanctions data",
							},
							{
								command: "osce-seace-cli schema datos-abiertos",
								description: "inspect output contract",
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
						spin.stop("Sync failed")
					const mapped = mapError(err)
					reportError(mapped, flags)
					process.exitCode = mapped.exitCode
				}
			}),
	)
	datos.addCommand(abiertos)
	return datos
}

function renderSync(value: unknown): void {
	const result = value as Awaited<ReturnType<typeof syncOpenData>>
	process.stdout.write(`${color.bold("Datos abiertos")}\n`)
	process.stdout.write(`  Dataset: ${color.accent(result.dataset.name)}\n`)
	process.stdout.write(`  Status: ${color.info(result.status)}\n`)
	process.stdout.write(`  Recon: ${color.warn(result.dataset.reconStatus)}\n`)
	process.stdout.write(`  Cache: ${color.code(result.cache.file ?? result.cache.dir)}\n`)
	process.stdout.write(`  Rows: ${color.info(result.meta.count)}\n`)
	if (result.dataset.url) process.stdout.write(`  URL: ${color.muted(result.dataset.url)}\n`)
}
