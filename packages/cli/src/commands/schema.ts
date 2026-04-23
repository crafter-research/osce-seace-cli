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
const aliases: Record<string, (typeof resources)[number]> = {
	procedimiento: "procedimientos",
	orden: "ordenes",
	sancion: "sanciones",
	sanciones: "sanciones",
	datos: "datos-abiertos",
	"datos-abiertos": "datos-abiertos",
	opendata: "datos-abiertos",
	audit: "audit-entry",
}

export function schemaCommand(): Command {
	return new Command("schema")
		.description("Print command input and output JSON schemas")
		.argument("<resource>", `Resource: ${resources.join(", ")}`)
		.action((resource: string, _, cmd) => {
			const flags = parseGlobalFlags(cmd.optsWithGlobals())
			try {
				const entity = resolveResource(resource)
				if (!entity) {
					throw Object.assign(new Error(`Unknown schema: ${resource}`), { code: "VALIDATION" })
				}
				const inputPath = join(schemasDir, `${entity}.input.json`)
				const outputPath = join(schemasDir, `${entity}.output.json`)
				const result = {
					ok: true,
					entity,
					aliasOf: entity === resource ? null : resource,
					version: "0.1.0",
					inputSchemaPath: `schemas/${entity}.input.json`,
					outputSchemaPath: `schemas/${entity}.output.json`,
					trust: "read-only",
					input: JSON.parse(readFileSync(inputPath, "utf8")),
					output: JSON.parse(readFileSync(outputPath, "utf8")),
				}
				emit(result, flags, renderSchema)
				emitNextSteps(
					[
						{
							command: `osce-seace-cli ${entity === "sanciones" ? "sanciones search --ruc <ruc>" : "status"}`,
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

function resolveResource(resource: string): (typeof resources)[number] | null {
	if (resources.includes(resource as (typeof resources)[number])) {
		return resource as (typeof resources)[number]
	}
	return aliases[resource] ?? null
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
