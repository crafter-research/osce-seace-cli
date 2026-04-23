import { color } from "./color.ts"

export const SEACE = `
 ███████╗███████╗ █████╗  ██████╗███████╗
 ██╔════╝██╔════╝██╔══██╗██╔════╝██╔════╝
 ███████╗█████╗  ███████║██║     █████╗
 ╚════██║██╔══╝  ██╔══██║██║     ██╔══╝
 ███████║███████╗██║  ██║╚██████╗███████╗
 ╚══════╝╚══════╝╚═╝  ╚═╝ ╚═════╝╚══════╝`

export function logo(): string {
	return SEACE
}

export function tagline(version?: string): string {
	const prefix = version ? `  v${version}  ·  ` : "  "
	return color.dim(`${prefix}OSCE/SEACE public procurement checks  ·  agent-first`)
}
