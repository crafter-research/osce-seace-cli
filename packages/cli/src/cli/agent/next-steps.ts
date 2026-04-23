import pc from "picocolors"
import { detectMode, type EmitOptions, shouldColor } from "./json-mode.ts"

export type NextStep = {
	command: string
	description: string
	optional?: boolean
}

export function emitNextSteps(steps: NextStep[], opts: EmitOptions = {}): void {
	if (steps.length === 0 || opts.quiet) return
	if (detectMode(opts) === "json") {
		for (const step of steps) {
			process.stderr.write(`${JSON.stringify({ type: "next-step", ...step })}\n`)
		}
		return
	}
	const header = shouldColor() ? pc.bold("Next steps:") : "Next steps:"
	process.stderr.write(`\n${header}\n`)
	for (const step of steps) {
		const marker = step.optional ? "o" : ">"
		const cmd = shouldColor() ? pc.cyan(step.command) : step.command
		const desc = shouldColor() ? pc.dim(step.description) : step.description
		process.stderr.write(`  ${marker} ${cmd}  ${desc}\n`)
	}
	process.stderr.write("\n")
}
