import { existsSync } from "node:fs"
import { join } from "node:path"
import { getAppPaths } from "../foundation/xdg-paths.ts"

export function assertNotKilled(): void {
	const paths = getAppPaths("osce-seace-cli")
	if (existsSync(join(paths.state, "KILLSWITCH"))) {
		throw Object.assign(new Error("Local killswitch is active"), { code: "UNSUPPORTED" })
	}
}
