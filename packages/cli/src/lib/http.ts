import { AppError } from "../cli/foundation/error-map.ts"

export type HttpResult = {
	url: string
	status: number
	ok: boolean
	headers: Record<string, string>
	body: Uint8Array
	durationMs: number
	finalUrl: string
}

const USER_AGENT =
	"@crafter/osce-seace-cli/0.1.0 (+https://github.com/crafter-station/osce-seace-cli)"

export async function httpGet(url: string, init: RequestInit = {}): Promise<HttpResult> {
	const started = Date.now()
	let attempt = 0
	let last: unknown
	while (attempt < 3) {
		try {
			const response = await fetch(url, {
				...init,
				headers: {
					"User-Agent": USER_AGENT,
					Accept: "*/*",
					...(init.headers ?? {}),
				},
			})
			const body = new Uint8Array(await response.arrayBuffer())
			const result = {
				url,
				status: response.status,
				ok: response.ok,
				headers: Object.fromEntries(response.headers.entries()),
				body,
				durationMs: Date.now() - started,
				finalUrl: response.url,
			}
			if (response.status === 429) {
				throw new AppError("RATE_LIMIT", {
					name: "RateLimitError",
					human: "Upstream rate limit reached.",
					exitCode: 4,
				})
			}
			if (response.status >= 500 && attempt < 2) {
				await sleep([2000, 5000, 12000][attempt] ?? 12000)
				attempt++
				continue
			}
			return result
		} catch (err) {
			last = err
			if (err instanceof AppError) throw err
			if (attempt >= 2) break
			await sleep([2000, 5000, 12000][attempt] ?? 12000)
			attempt++
		}
	}
	throw new AppError("SOURCE_UNAVAILABLE", {
		name: "SourceUnavailableError",
		human: last instanceof Error ? last.message : "Upstream source unavailable.",
		exitCode: 5,
	})
}

export function textFrom(result: HttpResult, encoding = "utf-8"): string {
	return new TextDecoder(encoding).decode(result.body)
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms))
}
