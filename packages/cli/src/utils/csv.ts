export function parsePipeCsv(text: string): Record<string, string>[] {
	const lines = text
		.replace(/^\uFEFF/, "")
		.split(/\r?\n/)
		.filter((line) => line.trim().length > 0)
	const header =
		lines
			.shift()
			?.split("|")
			.map((h) => h.trim()) ?? []
	return lines.map((line) => {
		const cells = line.split("|")
		const row: Record<string, string> = {}
		for (let i = 0; i < header.length; i++) row[header[i] ?? `col_${i}`] = cells[i]?.trim() ?? ""
		return row
	})
}
