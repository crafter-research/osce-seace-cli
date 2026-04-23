import * as p from "@clack/prompts"
import { Command } from "commander"
import { emit, reportError } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { mapError } from "../cli/foundation/error-map.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { detectMode } from "../cli/platform/detect.ts"
import { color } from "../lib/ui/color.ts"
import { selectFields } from "../utils/fields.ts"
import { checkStatus } from "../workflows/status.ts"

export function statusCommand(): Command {
	return new Command("status")
		.alias("whoami")
		.description("Check public OSCE/SEACE connectivity and auth posture")
		.action(async (_, cmd) => {
			const flags = parseGlobalFlags(cmd.optsWithGlobals())
			const spin = p.spinner()
			try {
				if (process.stdout.isTTY && detectMode(flags) === "human" && !flags.quiet)
					spin.start("Checking public sources")
				const result = await checkStatus()
				if (process.stdout.isTTY && detectMode(flags) === "human" && !flags.quiet)
					spin.stop("Sources checked")
				const output = selectFields(result, flags.fields)
				emit(output, flags, renderStatus)
				emitNextSteps(
					[
						{
							command: "osce-seace-cli sanciones search --ruc <ruc>",
							description: "check provider sanctions",
						},
						{
							command: "osce-seace-cli datos abiertos sync --dataset sanciones --dry-run",
							description: "inspect official dataset",
							optional: true,
						},
					],
					flags,
				)
			} catch (err) {
				if (process.stdout.isTTY && detectMode(flags) === "human" && !flags.quiet)
					spin.stop("Check failed")
				const mapped = mapError(err)
				reportError(mapped, flags)
				process.exitCode = mapped.exitCode
			}
		})
}

function renderStatus(value: unknown): void {
	const result = value as Awaited<ReturnType<typeof checkStatus>>
	process.stdout.write(`${color.bold("OSCE/SEACE status")}\n`)
	process.stdout.write(`  Auth: ${color.accent(result.auth)}\n`)
	process.stdout.write(
		`  SEACE portal: ${result.portal.ok ? color.success("reachable") : color.error("failed")} HTTP ${result.portal.status}\n`,
	)
	process.stdout.write(
		`  Portal form: JSF ${result.portal.hasJsfViewState ? color.success("yes") : color.warn("no")}, reCAPTCHA v3 ${result.portal.hasRecaptchaV3 ? color.warn("yes") : color.success("no")}\n`,
	)
	process.stdout.write(
		`  Sanctions data: ${result.openData.ok ? color.success("reachable") : color.error("failed")} HTTP ${result.openData.status}\n`,
	)
	process.stdout.write(`  Updated: ${result.portal.updatedAt ?? "unknown"}\n`)
	process.stdout.write(`  Duration: ${color.info(`${result.meta.durationMs}ms`)}\n`)
}
