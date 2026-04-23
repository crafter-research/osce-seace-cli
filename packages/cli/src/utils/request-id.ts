export function requestId(): string {
	const stamp = Date.now().toString(36)
	const rand = Math.random().toString(36).slice(2, 12)
	return `seace_${stamp}_${rand}`
}
