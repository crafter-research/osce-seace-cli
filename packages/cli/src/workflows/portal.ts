import { httpGet, textFrom } from "../lib/http.ts"
import { stripHtml } from "../lib/output.ts"
import { PORTAL_URL } from "./constants.ts"

export type PortalSurface = {
	ok: boolean
	status: number
	sourceUrl: string
	finalUrl: string
	durationMs: number
	contentType: string | null
	hasJsfViewState: boolean
	hasRecaptchaV3: boolean
	tabs: string[]
	updatedAt: string | null
	rateLimit: { remaining: number | null; resetAt: string | null }
}

export async function inspectPortal(): Promise<PortalSurface> {
	const response = await httpGet(PORTAL_URL, {
		headers: {
			Accept: "text/html,application/xhtml+xml",
		},
	})
	const html = textFrom(response)
	const tabs = [...html.matchAll(/<a href="#tbBuscador:[^"]+">([^<]+)<\/a>/g)].map((m) =>
		stripHtml(m[1] ?? ""),
	)
	const updatedAt = /Información Actualizada al:\s*([^<]+)/i.exec(html)?.[1]?.trim() ?? null
	return {
		ok: response.ok,
		status: response.status,
		sourceUrl: PORTAL_URL,
		finalUrl: response.finalUrl,
		durationMs: response.durationMs,
		contentType: response.headers["content-type"] ?? null,
		hasJsfViewState: html.includes("javax.faces.ViewState"),
		hasRecaptchaV3: html.includes("recaptcha/api.js") || html.includes("claveRecaptchav3SitioWeb"),
		tabs,
		updatedAt,
		rateLimit: {
			remaining: headerNumber(response.headers["x-ratelimit-remaining"]),
			resetAt: response.headers["x-ratelimit-reset"] ?? null,
		},
	}
}

function headerNumber(value: string | undefined): number | null {
	if (!value) return null
	const n = Number(value)
	return Number.isFinite(n) ? n : null
}
