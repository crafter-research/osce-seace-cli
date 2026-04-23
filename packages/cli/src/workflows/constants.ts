export const PORTAL_URL =
	"https://prod2.seace.gob.pe/seacebus-uiwd-pub/buscadorPublico/buscadorPublico.xhtml"

export const GOB_OPEN_DATA_URL =
	"https://www.gob.pe/14272-acceder-al-portal-de-datos-abiertos-del-osce"

export const DATASETS = {
	sanciones: {
		name: "sanciones",
		official: true,
		format: "csv",
		pageUrl:
			"https://osce-gob-pe.atlassian.net/wiki/spaces/PNDA/pages/106889269/Proveedores+sancionados+con+inhabilitaci+n+vigente",
		apiUrl:
			"https://osce-gob-pe.atlassian.net/wiki/rest/api/content/att106892480?expand=version,metadata",
		downloadUrl:
			"https://osce-gob-pe.atlassian.net/wiki/download/attachments/106889269/sancionados.csv?version=327&modificationDate=1776494909173&cacheVersion=1&api=v2",
		reconStatus: "verified",
	},
	sancionesMulta: {
		name: "sanciones-multa",
		official: true,
		format: "csv",
		pageUrl:
			"https://osce-gob-pe.atlassian.net/wiki/spaces/PNDA/pages/106889276/Proveedores+sancionados+con+multa",
		apiUrl:
			"https://osce-gob-pe.atlassian.net/wiki/rest/api/content/att106892486?expand=version,metadata",
		downloadUrl:
			"https://osce-gob-pe.atlassian.net/wiki/download/attachments/106889276/sancionados_multa.csv?version=282&modificationDate=1776494939813&cacheVersion=1&api=v2",
		reconStatus: "verified",
	},
} as const
