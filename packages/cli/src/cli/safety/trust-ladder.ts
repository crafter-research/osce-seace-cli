export type TrustLevel = "read-only" | "mutation" | "destructive"

export function requireTrust(level: TrustLevel): void {
	if (level === "read-only") return
	throw Object.assign(new Error("No OSCE/SEACE mutation commands ship in v0.1.0"), {
		code: "UNSUPPORTED",
	})
}
