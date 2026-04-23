export function parseJsonParams(raw: unknown): Record<string, unknown> {
	if (!raw) return {}
	if (typeof raw !== "string") return {}
	try {
		const parsed = JSON.parse(raw)
		return parsed && typeof parsed === "object" && !Array.isArray(parsed)
			? (parsed as Record<string, unknown>)
			: {}
	} catch {
		throw Object.assign(new Error("--params must be valid JSON object"), { code: "VALIDATION" })
	}
}

export function mergeParams<T extends Record<string, unknown>>(
	opts: T,
	params: Record<string, unknown>,
): T {
	return { ...opts, ...params } as T
}
