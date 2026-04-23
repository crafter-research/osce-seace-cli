import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { Command } from "commander"
import { emit, reportError } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { mapError } from "../cli/foundation/error-map.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { color } from "../lib/ui/color.ts"

const here = dirname(fileURLToPath(import.meta.url))
const schemasDir = join(here, "..", "schemas")
const resources = [
	"procedimientos",
	"ordenes",
	"sanciones",
	"datos-abiertos",
	"audit-entry",
] as const

export function schemaCommand(): Command {
	return new Command("schema")
		.description("Print command input and output JSON schemas")
		.argument("<resource>", `Resource: ${resources.join(", ")}`)
		.action((resource: string, _, cmd) => {
			const flags = parseGlobalFlags(cmd.optsWithGlobals())
			try {
				if (!resources.includes(resource as (typeof resources)[number])) {
					throw Object.assign(new Error(`Unknown schema: ${resource}`), { code: "VALIDATION" })
				}
				const inputPath = join(schemasDir, `${resource}.input.json`)
				const outputPath = join(schemasDir, `${resource}.output.json`)
				const result = {
					ok: true,
					entity: resource,
					version: "0.1.0",
					inputSchemaPath: `schemas/${resource}.input.json`,
					outputSchemaPath: `schemas/${resource}.output.json`,
					trust: "read-only",
					input: JSON.parse(readFileSync(inputPath, "utf8")),
					output: JSON.parse(readFileSync(outputPath, "utf8")),
				}
				emit(result, flags, renderSchema)
				emitNextSteps(
					[
						{
							command: `osce-seace-cli ${resource === "sanciones" ? "sanciones search --ruc <ruc>" : "status"}`,
							description: "run a compatible command",
						},
					],
					flags,
				)
			} catch (err) {
				const mapped = mapError(err)
				reportError(mapped, flags)
				process.exitCode = mapped.exitCode
			}
		})
}

function renderSchema(value: unknown): void {
	const result = value as {
		entity: string
		inputSchemaPath: string
		outputSchemaPath: string
		trust: string
	}
	process.stdout.write(`${color.bold("Schema")}\n`)
	process.stdout.write(`  Entity: ${color.accent(result.entity)}\n`)
	process.stdout.write(`  Trust: ${color.success(result.trust)}\n`)
	process.stdout.write(`  Input: ${color.code(result.inputSchemaPath)}\n`)
	process.stdout.write(`  Output: ${color.code(result.outputSchemaPath)}\n`)
}
