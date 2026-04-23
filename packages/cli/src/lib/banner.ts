import { gradientV } from "./output.ts"
import { color } from "./ui/color.ts"
import { SEACE } from "./ui/logo.ts"

const CYAN = "#2AE1EE"
const BLUE = "#4D58ED"

export function printBanner(version?: string): void {
	if (!process.stdout.isTTY || process.env.NO_COLOR) return
	process.stdout.write(`${gradientV(CYAN, BLUE)(SEACE)}\n`)
	const text = `${version ? `v${version} · ` : ""}OSCE/SEACE public procurement checks · agent-first`
	process.stdout.write(`\n  ${color.dim(text)}\n\n`)
}
