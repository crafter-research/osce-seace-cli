import { appendFileSync } from "node:fs"
import { join } from "node:path"
import { ensureHome, getAppPaths } from "../foundation/xdg-paths.ts"

export type AuditEntry = {
	at: string
	command: string
	status: string
	source: string
	requestId: string
}

export function writeAudit(entry: AuditEntry): void {
	const paths = getAppPaths("osce-seace-cli")
	ensureHome(paths)
	appendFileSync(join(paths.audit, "audit.jsonl"), `${JSON.stringify(entry)}\n`)
}
