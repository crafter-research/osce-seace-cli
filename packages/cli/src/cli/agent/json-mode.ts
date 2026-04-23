import pc from "picocolors"
import { detectMode, type EmitOptions, type OutputMode, shouldColor } from "../platform/detect.ts"

export { detectMode, type EmitOptions, type OutputMode as Mode, shouldColor }

export function emit<T>(value: T, opts: EmitOptions = {}, humanRender?: (value: T) => void): void {
	const mode = detectMode(opts)
	if (mode === "json") {
		if (Array.isArray(value)) {
			for (const item of value) process.stdout.write(`${JSON.stringify(item)}\n`)
		} else {
			process.stdout.write(`${JSON.stringify(value)}\n`)
		}
		return
	}
	if (humanRender) {
		humanRender(value)
		return
	}
	process.stdout.write(`${JSON.stringify(value, null, 2)}\n`)
}

export function note(message: string, opts: EmitOptions = {}): void {
	if (opts.quiet) return
	const mode = detectMode(opts)
	if (mode === "json") {
		process.stderr.write(`${JSON.stringify({ type: "note", msg: message })}\n`)
		return
	}
	process.stderr.write(`${shouldColor() ? pc.dim(message) : message}\n`)
}

export function reportError(error: unknown, opts: EmitOptions = {}): void {
	const payload =
		error && typeof error === "object" && "toJSON" in error
			? (error as { toJSON: () => unknown }).toJSON()
			: { ok: false, error: error instanceof Error ? error.message : String(error) }
	if (detectMode(opts) === "json") {
		const body = payload && typeof payload === "object" ? payload : { error: String(payload) }
		process.stderr.write(`${JSON.stringify({ type: "error", ...body })}\n`)
		return
	}
	const message =
		error && typeof error === "object" && "human" in error
			? String((error as { human: unknown }).human)
			: error instanceof Error
				? error.message
				: String(error)
	process.stderr.write(`${shouldColor() ? pc.red("Error") : "Error"} ${message}\n`)
	const hint =
		error && typeof error === "object" && "hint" in error
			? (error as { hint?: string }).hint
			: undefined
	if (hint) process.stderr.write(`${shouldColor() ? pc.dim(hint) : hint}\n`)
}
