export function selectFields<T>(value: T, fields?: string): T | Partial<T> {
	if (!fields || typeof value !== "object" || value === null || Array.isArray(value)) return value
	const wanted = new Set(
		fields
			.split(",")
			.map((f) => f.trim())
			.filter(Boolean),
	)
	const out: Partial<T> = {}
	for (const key of Object.keys(value as Record<string, unknown>)) {
		if (wanted.has(key)) out[key as keyof T] = value[key as keyof T]
	}
	return out
}
