import { shouldColor } from "../cli/platform/detect.ts"

export function gradientV(from: string, to: string) {
	return (block: string): string => {
		const a = parseHex(from)
		const b = parseHex(to)
		if (!shouldColor() || !a || !b) return block
		const lines = block.split("\n")
		const n = lines.length
		return lines
			.map((line, i) => {
				const t = n === 1 ? 0 : i / (n - 1)
				const rgb: [number, number, number] = [
					Math.round(a[0] + (b[0] - a[0]) * t),
					Math.round(a[1] + (b[1] - a[1]) * t),
					Math.round(a[2] + (b[2] - a[2]) * t),
				]
				return `\x1b[38;2;${rgb[0]};${rgb[1]};${rgb[2]}m${line}\x1b[0m`
			})
			.join("\n")
	}
}

export function stripHtml(input: string): string {
	return input
		.replace(/<script[\s\S]*?<\/script>/gi, " ")
		.replace(/<style[\s\S]*?<\/style>/gi, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/&nbsp;/g, " ")
		.replace(/&oacute;/g, "ó")
		.replace(/&eacute;/g, "é")
		.replace(/&iacute;/g, "í")
		.replace(/&aacute;/g, "á")
		.replace(/&uacute;/g, "ú")
		.replace(/&ntilde;/g, "ñ")
		.replace(/&amp;/g, "&")
		.replace(/\s+/g, " ")
		.trim()
}

function parseHex(hex: string): [number, number, number] | null {
	const m = /^#?([0-9a-fA-F]{6})$/.exec(hex)
	if (!m?.[1]) return null
	const raw = m[1]
	return [
		Number.parseInt(raw.slice(0, 2), 16),
		Number.parseInt(raw.slice(2, 4), 16),
		Number.parseInt(raw.slice(4, 6), 16),
	]
}
