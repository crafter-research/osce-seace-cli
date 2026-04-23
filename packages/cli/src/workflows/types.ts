import type { SourceStrategy } from "../validation/input.ts"

export type Provenance = {
	source: "portal" | "open-data" | "manual" | "unknown"
	official: boolean
	sourceUrl: string | null
	dataset: string | null
	fetchedAt: string
	cached: boolean
	reconStatus: "verified" | "needs-recon" | "blocked"
}

export type Meta = {
	requestId: string
	durationMs: number
	count: number
	nextPage: string | number | null
	rateLimit: {
		policy: string
		remaining: number | null
		resetAt: string | null
	}
}

export type SearchQuery = {
	entidad: string | null
	entidadRuc: string | null
	text: string | null
	from: string | null
	to: string | null
	estado: string | null
	source: SourceStrategy
	limit: number
	page: number
}

export type Sanction = {
	id: string | null
	proveedor: { nombre: string | null; ruc: string | null }
	tipo: string | null
	estado: "vigente" | "historico" | string | null
	inicio: string | null
	fin: string | null
	resolucion: string | null
	motivo: string | null
	monto: number | null
	sourceDocumentUrl: string | null
	raw: Record<string, unknown>
}
