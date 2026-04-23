export type ErrorEntry = {
	name: string
	human: string
	hint?: string
	exitCode?: number
}

export type ErrorMap = Record<string, ErrorEntry>

export class AppError extends Error {
	code: string
	human: string
	hint?: string
	exitCode: number

	constructor(code: string, entry: ErrorEntry, cause?: unknown) {
		super(entry.human)
		this.name = entry.name
		this.code = code
		this.human = entry.human
		this.hint = entry.hint
		this.exitCode = entry.exitCode ?? 1
		if (cause) this.cause = cause
	}

	toJSON() {
		return {
			ok: false,
			code: this.code,
			name: this.name,
			error: this.human,
			hint: this.hint,
		}
	}
}

export const OSCE_ERRORS: ErrorMap = {
	VALIDATION: {
		name: "ValidationError",
		human: "Invalid input.",
		exitCode: 2,
	},
	RATE_LIMIT: {
		name: "RateLimitError",
		human: "Upstream rate limit reached.",
		hint: "Wait before retrying. The CLI uses conservative retries by default.",
		exitCode: 4,
	},
	SOURCE_UNAVAILABLE: {
		name: "SourceUnavailableError",
		human: "The requested source is unavailable.",
		exitCode: 5,
	},
	UNSUPPORTED: {
		name: "UnsupportedOperationError",
		human: "This operation is not supported in v0.1.0.",
		exitCode: 6,
	},
	NEEDS_RECON: {
		name: "NeedsReconError",
		human: "This endpoint needs more recon before automation.",
		exitCode: 7,
	},
}

export function mapError(err: unknown, errors: ErrorMap = OSCE_ERRORS): AppError {
	if (err instanceof AppError) return err
	const code = extractCode(err)
	const message = err instanceof Error ? err.message : String(err)
	if (code && errors[code]) {
		return new AppError(code, { ...errors[code], human: message || errors[code].human }, err)
	}
	return new AppError("UNKNOWN", { name: "UnknownError", human: message }, err)
}

export function validationError(message: string): AppError {
	return new AppError("VALIDATION", {
		name: "ValidationError",
		human: message,
		exitCode: 2,
	})
}

function extractCode(err: unknown): string | null {
	if (!err || typeof err !== "object") return null
	const obj = err as Record<string, unknown>
	const candidate = obj.code ?? obj.status ?? obj.statusCode
	if (candidate === undefined || candidate === null) return null
	return String(candidate)
}
