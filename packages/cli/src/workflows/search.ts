import { requestId } from "../utils/request-id.ts"
import {
	parseLimit,
	parsePage,
	parseSource,
	validateDate,
	validateDateRange,
	validateRuc,
	validateText,
} from "../validation/input.ts"
import { PORTAL_URL } from "./constants.ts"
import { inspectPortal } from "./portal.ts"
import type { Meta, Provenance, SearchQuery } from "./types.ts"

export async function inspectSearchSurface(
	kind: "procedimientos" | "ordenes",
	input: Record<string, unknown>,
) {
	const started = Date.now()
	const id = requestId()
	const query = buildQuery(input)
	if (input.dryRun) return response(kind, true, "would-query", query, null, id, started)
	const portal = await inspectPortal()
	return response(kind, false, "needs-recon", query, portal, id, started)
}

function buildQuery(input: Record<string, unknown>): SearchQuery {
	const from = validateDate(input.from, "--from")
	const to = validateDate(input.to, "--to")
	validateDateRange(from, to)
	return {
		entidad: validateText(input.entidad, "--entidad"),
		entidadRuc: validateRuc(input.entidadRuc, "--entidad-ruc"),
		text: validateText(input.query ?? input.text, "--query"),
		from,
		to,
		estado: validateText(input.estado, "--estado"),
		source: parseSource(input.source),
		limit: parseLimit(input.limit),
		page: parsePage(input.page),
	}
}

function response(
	kind: "procedimientos" | "ordenes",
	dryRun: boolean,
	status: "would-query" | "needs-recon",
	query: SearchQuery,
	portal: Awaited<ReturnType<typeof inspectPortal>> | null,
	id: string,
	started: number,
) {
	const key = kind === "procedimientos" ? "procedures" : "orders"
	return {
		ok: true,
		dryRun,
		status,
		query,
		[key]: [],
		portal: portal
			? {
					sourceUrl: portal.sourceUrl,
					status: portal.status,
					hasJsfViewState: portal.hasJsfViewState,
					hasRecaptchaV3: portal.hasRecaptchaV3,
					tabs: portal.tabs,
					updatedAt: portal.updatedAt,
				}
			: null,
		provenance: provenance(portal),
		meta: meta(id, started, portal),
	}
}

function provenance(portal: Awaited<ReturnType<typeof inspectPortal>> | null): Provenance {
	return {
		source: "portal",
		official: true,
		sourceUrl: PORTAL_URL,
		dataset: null,
		fetchedAt: new Date().toISOString(),
		cached: false,
		reconStatus: portal?.hasRecaptchaV3 ? "blocked" : "needs-recon",
	}
}

function meta(
	id: string,
	started: number,
	portal: Awaited<ReturnType<typeof inspectPortal>> | null,
): Meta {
	return {
		requestId: id,
		durationMs: Date.now() - started,
		count: 0,
		nextPage: null,
		rateLimit: {
			policy: portal
				? "portal GET only; JSF search submission blocked by reCAPTCHA v3"
				: "dry-run: no network",
			remaining: portal?.rateLimit.remaining ?? null,
			resetAt: portal?.rateLimit.resetAt ?? null,
		},
	}
}
