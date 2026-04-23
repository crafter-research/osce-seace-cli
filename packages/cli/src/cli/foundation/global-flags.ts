export type GlobalFlags = {
	json: boolean
	dryRun: boolean
	profile: string | undefined
	noInput: boolean
	quiet: boolean
	verbose: boolean
	fields: string | undefined
	output: string | undefined
	source: string | undefined
	limit: number | undefined
	page: number | undefined
}

export function parseGlobalFlags(raw: Record<string, unknown> = {}): GlobalFlags {
	return {
		json: Boolean(raw.json ?? process.env.CLI_JSON === "1"),
		dryRun: Boolean(raw.dryRun ?? raw["dry-run"] ?? false),
		profile: (raw.profile as string) ?? process.env.CLI_PROFILE ?? undefined,
		noInput: Boolean(raw.noInput ?? raw["no-input"] ?? process.env.CI === "true"),
		quiet: Boolean(raw.quiet ?? raw.q ?? false),
		verbose: Boolean(raw.verbose ?? raw.v ?? false),
		fields: typeof raw.fields === "string" ? raw.fields : undefined,
		output: typeof raw.output === "string" ? raw.output : undefined,
		source: typeof raw.source === "string" ? raw.source : undefined,
		limit: typeof raw.limit === "number" ? raw.limit : undefined,
		page: typeof raw.page === "number" ? raw.page : undefined,
	}
}

export function getGlobalFlagDefs() {
	return [
		{ flag: "--json", description: "Emit JSON output for agents" },
		{ flag: "--dry-run", description: "Validate without calling upstream" },
		{ flag: "--output <format>", description: "Output format: json, ndjson, table, pretty" },
		{ flag: "--fields <csv>", description: "Return only selected top-level fields" },
		{ flag: "--source <source>", description: "Source strategy: auto, portal, open-data" },
		{ flag: "--limit <n>", description: "Maximum rows to return" },
		{ flag: "--page <n>", description: "Page number when supported" },
		{ flag: "--profile <name>", description: "Config profile to use" },
		{ flag: "--no-input", description: "Never prompt, fail fast" },
		{ flag: "-q, --quiet", description: "Suppress non-essential output" },
		{ flag: "-v, --verbose", description: "Verbose logging to stderr" },
	] as const
}
