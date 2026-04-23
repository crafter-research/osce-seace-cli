import { gradientV } from "./output.ts"
import { color } from "./ui/color.ts"
import { SEACE } from "./ui/logo.ts"

export const PRIMARY = "#CF000B"
export const ACCENT = "#F15A24"

export function printBanner(version?: string): void {
	if (!process.stdout.isTTY) return
	process.stdout.write(`${gradientV(PRIMARY, ACCENT)(SEACE)}\n`)
	const text = `${version ? `v${version}  ·  ` : ""}OSCE/SEACE public procurement checks  ·  agent-first`
	process.stdout.write(`\n  ${color.dim(text)}\n\n`)
}
