import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { getAppPaths } from "../cli/foundation/xdg-paths.ts"
import { httpGet } from "../lib/http.ts"
import { parsePipeCsv } from "../utils/csv.ts"
import { requestId } from "../utils/request-id.ts"
import {
	compactDate,
	validateDate,
	validateDateRange,
	validateRuc,
	validateText,
} from "../validation/input.ts"
import { DATASETS } from "./constants.ts"
import type { Meta, Provenance, Sanction } from "./types.ts"

export type SanctionInput = {
	ruc?: unknown
	proveedor?: unknown
	estado?: unknown
	from?: unknown
	to?: unknown
	limit?: unknown
	dryRun?: boolean
	cacheDir?: string
	force?: boolean
}

export async function searchSanctions(input: SanctionInput) {
	const started = Date.now()
	const id = requestId()
	const ruc = validateRuc(input.ruc)
	const proveedor = validateText(input.proveedor, "--proveedor")
	const estado = parseEstado(input.estado)
	const from = validateDate(input.from, "--from")
	const to = validateDate(input.to, "--to")
	validateDateRange(from, to)
	const limit = parseLimitValue(input.limit)
	if (!ruc && !proveedor)
		throw Object.assign(new Error("Provide --ruc or --proveedor"), { code: "VALIDATION" })
	if (input.dryRun) {
		return {
			ok: true,
			dryRun: true,
			status: "would-query",
			query: { ruc, proveedor, estado, from, to, source: "open-data" },
			risk: { hasSanctions: false, activeSanctions: 0, historicalSanctions: 0, level: "unknown" },
			sanctions: [],
			provenance: provenance("sanciones", false, "verified"),
			meta: meta(id, started, 0, "dry-run: no network"),
		}
	}
	const rows = await loadSanctionRows(input.cacheDir, Boolean(input.force))
	const needle = proveedor?.toUpperCase() ?? null
	const filtered = rows
		.filter((s) => {
			if (ruc && s.proveedor.ruc !== ruc) return false
			if (needle && !(s.proveedor.nombre ?? "").toUpperCase().includes(needle)) return false
			if (from && s.inicio && s.inicio < from) return false
			if (to && s.inicio && s.inicio > to) return false
			if (estado === "vigente" && s.estado !== "vigente") return false
			if (estado === "historico" && s.estado !== "historico") return false
			return true
		})
		.slice(0, limit)
	const activeSanctions = filtered.filter((s) => s.estado === "vigente").length
	const historicalSanctions = filtered.filter((s) => s.estado !== "vigente").length
	return {
		ok: true,
		dryRun: false,
		status: filtered.length ? "found" : "clear",
		query: { ruc, proveedor, estado, from, to, source: "open-data" },
		risk: {
			hasSanctions: filtered.length > 0,
			activeSanctions,
			historicalSanctions,
			level: activeSanctions > 0 ? "high" : historicalSanctions > 0 ? "medium" : "none",
		},
		sanctions: filtered,
		provenance: provenance("sanciones", true, "verified"),
		meta: meta(id, started, filtered.length, "open-data CSV via OSCE Confluence attachment"),
	}
}

export async function syncOpenData(input: {
	dataset?: unknown
	dryRun?: boolean
	cacheDir?: string
	force?: boolean
}) {
	const started = Date.now()
	const id = requestId()
	const dataset = String(input.dataset ?? "")
	const cacheDir = input.cacheDir ?? join(getAppPaths("osce-seace-cli").cache, "open-data")
	const known = dataset === "sanciones" ? DATASETS.sanciones : null
	if (!["procedimientos", "ordenes", "contratos", "sanciones"].includes(dataset)) {
		throw Object.assign(
			new Error("--dataset must be procedimientos, ordenes, contratos, or sanciones"),
			{
				code: "VALIDATION",
			},
		)
	}
	if (!known) {
		return {
			ok: true,
			dryRun: Boolean(input.dryRun),
			status: "needs-recon",
			dataset: {
				name: dataset,
				official: true,
				url: null,
				format: "unknown",
				reconStatus: "needs-recon",
			},
			cache: { dir: cacheDir, file: null, exists: false, ttl: "24h" },
			meta: meta(id, started, 0, "no network: dataset URL unverified"),
		}
	}
	const file = join(cacheDir, "sancionados.csv")
	if (input.dryRun) {
		return {
			ok: true,
			dryRun: true,
			status: "would-download",
			dataset: {
				name: "sanciones",
				official: true,
				url: known.downloadUrl,
				format: "csv",
				reconStatus: "verified",
			},
			cache: { dir: cacheDir, file, exists: existsSync(file), ttl: "24h" },
			meta: meta(id, started, 0, "dry-run: no network"),
		}
	}
	mkdirSync(cacheDir, { recursive: true })
	if (!existsSync(file) || input.force) {
		const response = await httpGet(known.downloadUrl)
		writeFileSync(file, response.body)
	}
	const rows = parsePipeCsv(new TextDecoder("iso-8859-1").decode(readFileSync(file)))
	return {
		ok: true,
		dryRun: false,
		status: "downloaded",
		dataset: {
			name: "sanciones",
			official: true,
			url: known.downloadUrl,
			format: "csv",
			reconStatus: "verified",
		},
		cache: { dir: cacheDir, file, exists: true, ttl: "24h" },
		meta: meta(id, started, rows.length, "open-data CSV cached locally"),
	}
}

async function loadSanctionRows(cacheDir?: string, force = false): Promise<Sanction[]> {
	const paths = getAppPaths("osce-seace-cli")
	const dir = cacheDir ?? join(paths.cache, "open-data")
	mkdirSync(dir, { recursive: true })
	const activeFile = join(dir, "sancionados.csv")
	const fineFile = join(dir, "sancionados_multa.csv")
	if (!existsSync(activeFile) || force) {
		const response = await httpGet(DATASETS.sanciones.downloadUrl)
		writeFileSync(activeFile, response.body)
	}
	if (!existsSync(fineFile) || force) {
		const response = await httpGet(DATASETS.sancionesMulta.downloadUrl)
		writeFileSync(fineFile, response.body)
	}
	const activeRows = parsePipeCsv(new TextDecoder("iso-8859-1").decode(readFileSync(activeFile)))
	const fineRows = parsePipeCsv(new TextDecoder("iso-8859-1").decode(readFileSync(fineFile)))
	return [
		...activeRows.map((row, index) => normalizeSanction(row, index, "inhabilitacion")),
		...fineRows.map((row, index) => normalizeSanction(row, index, "multa")),
	]
}

function normalizeSanction(
	row: Record<string, string>,
	index: number,
	tipo: "inhabilitacion" | "multa",
): Sanction {
	const inicio = compactDate(row.FECHA_INICIO ?? "")
	const fin = compactDate(row.FECHA_FIN ?? "")
	const active = !fin || fin >= new Date().toISOString().slice(0, 10)
	return {
		id: `${tipo}-${row.RUC ?? "sin-ruc"}-${row.NUMERO_RESOLUCION ?? index}`,
		proveedor: {
			nombre: row.NOMBRE_RAZONODENOMINACIONSOCIAL || null,
			ruc: row.RUC || null,
		},
		tipo,
		estado: active ? "vigente" : "historico",
		inicio,
		fin,
		resolucion: row.NUMERO_RESOLUCION || null,
		motivo: row.DE_MOTIVO_INFRACCION || null,
		monto: row.MONTO ? Number(row.MONTO) : null,
		sourceDocumentUrl:
			tipo === "multa" ? DATASETS.sancionesMulta.downloadUrl : DATASETS.sanciones.downloadUrl,
		raw: row,
	}
}

function parseEstado(value: unknown): "vigente" | "historico" | "all" {
	const estado = typeof value === "string" ? value : "all"
	if (estado === "vigente" || estado === "historico" || estado === "all") return estado
	throw Object.assign(new Error("--estado must be vigente, historico, or all"), {
		code: "VALIDATION",
	})
}

function parseLimitValue(value: unknown): number {
	if (value === undefined || value === null || value === "") return 50
	const limit = Number(value)
	if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
		throw Object.assign(new Error("--limit must be an integer between 1 and 500"), {
			code: "VALIDATION",
		})
	}
	return limit
}

function provenance(
	dataset: string,
	cached: boolean,
	reconStatus: Provenance["reconStatus"],
): Provenance {
	return {
		source: "open-data",
		official: true,
		sourceUrl: DATASETS.sanciones.downloadUrl,
		dataset,
		fetchedAt: new Date().toISOString(),
		cached,
		reconStatus,
	}
}

function meta(id: string, started: number, count: number, policy: string): Meta {
	return {
		requestId: id,
		durationMs: Date.now() - started,
		count,
		nextPage: null,
		rateLimit: {
			policy,
			remaining: null,
			resetAt: null,
		},
	}
}
