import { validationError } from "../cli/foundation/error-map.ts"

export type SourceStrategy = "auto" | "portal" | "open-data"

export function parseSource(value: unknown): SourceStrategy {
	const source = typeof value === "string" ? value : "auto"
	if (source === "auto" || source === "portal" || source === "open-data") return source
	throw validationError("--source must be auto, portal, or open-data")
}

export function parseLimit(value: unknown, fallback = 50): number {
	if (value === undefined || value === null || value === "") return fallback
	const n = typeof value === "number" ? value : Number(value)
	if (!Number.isInteger(n) || n < 1 || n > 500) {
		throw validationError("--limit must be an integer between 1 and 500")
	}
	return n
}

export function parsePage(value: unknown, fallback = 1): number {
	if (value === undefined || value === null || value === "") return fallback
	const n = typeof value === "number" ? value : Number(value)
	if (!Number.isInteger(n) || n < 1) throw validationError("--page must be a positive integer")
	return n
}

export function validateRuc(value: unknown, label = "RUC"): string | null {
	if (value === undefined || value === null || value === "") return null
	const ruc = String(value).trim()
	if (!/^\d{11}$/.test(ruc)) throw validationError(`${label} must be exactly 11 digits`)
	if (!/^(10|15|17|20)\d{9}$/.test(ruc)) throw validationError(`${label} has an unsupported prefix`)
	return ruc
}

export function validateText(value: unknown, label: string, max = 120): string | null {
	if (value === undefined || value === null || value === "") return null
	const text = String(value).trim()
	if (text.length === 0) return null
	if (text.length > max) throw validationError(`${label} must be ${max} characters or less`)
	for (const char of text) {
		const code = char.charCodeAt(0)
		if (code < 32 || code === 127) throw validationError(`${label} contains control characters`)
	}
	return text
}

export function validateDate(value: unknown, label: string): string | null {
	if (value === undefined || value === null || value === "") return null
	const date = String(value).trim()
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw validationError(`${label} must be YYYY-MM-DD`)
	const parsed = new Date(`${date}T00:00:00.000Z`)
	if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
		throw validationError(`${label} is not a valid calendar date`)
	}
	return date
}

export function validateDateRange(from: string | null, to: string | null): void {
	if (from && to && from > to) throw validationError("--from must be before or equal to --to")
}

export function validateAmount(value: unknown, label: string): number | null {
	if (value === undefined || value === null || value === "") return null
	const amount = Number(value)
	if (!Number.isFinite(amount) || amount < 0)
		throw validationError(`${label} must be a positive number`)
	return amount
}

export function compactDate(value: string): string | null {
	if (!/^\d{8}$/.test(value)) return null
	return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
}
