import { httpGet } from "../lib/http.ts"
import { requestId } from "../utils/request-id.ts"
import { DATASETS, GOB_OPEN_DATA_URL } from "./constants.ts"
import { inspectPortal } from "./portal.ts"

export async function checkStatus() {
	const started = Date.now()
	const id = requestId()
	const portal = await inspectPortal()
	const openData = await httpGet(DATASETS.sanciones.apiUrl, {
		headers: { Accept: "application/json" },
	})
	const gob = await httpGet(GOB_OPEN_DATA_URL, {
		headers: { Accept: "text/html" },
	})
	return {
		ok: portal.ok && openData.ok && gob.ok,
		auth: "public-no-auth",
		portal,
		openData: {
			ok: openData.ok,
			status: openData.status,
			sourceUrl: DATASETS.sanciones.apiUrl,
			durationMs: openData.durationMs,
			contentType: openData.headers["content-type"] ?? null,
			rateLimit: {
				remaining: null,
				resetAt: null,
			},
		},
		gobPe: {
			ok: gob.ok,
			status: gob.status,
			sourceUrl: GOB_OPEN_DATA_URL,
			durationMs: gob.durationMs,
			contentType: gob.headers["content-type"] ?? null,
		},
		meta: {
			requestId: id,
			durationMs: Date.now() - started,
			count: 3,
			nextPage: null,
			rateLimit: {
				policy: "local: serial requests, 3 retries on idempotent reads",
				remaining: null,
				resetAt: null,
			},
		},
	}
}
