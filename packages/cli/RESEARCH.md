# Research Notes

## Confirmed Sources

### Public SEACE search page

URL:

```text
https://prod2.seace.gob.pe/seacebus-uiwd-pub/buscadorPublico/buscadorPublico.xhtml
```

Observed:

- HTTP 200
- `Content-Type: text/html;charset=UTF-8`
- Sets `JSESSIONID`
- Sets `X-Oracle-BMC-LBS-Route`
- Contains `javax.faces.ViewState`
- Contains reCAPTCHA v3 site key field
- Has tabs for procedures, orders, future contracting announcements, expressions of interest, requirements, and contracting conditions
- Footer showed `Informacion Actualizada al: 21 de abril del 2026` during dogfood

Impact:

- Safe for reachability and form introspection.
- Not safe for automated form submission until a browser recon captures the full user flow and legal posture.

### Gob.pe open-data service page

URL:

```text
https://www.gob.pe/14272-acceder-al-portal-de-datos-abiertos-del-osce
```

Observed:

- Official service page for OECE open data.
- Says data includes PAC, adjudicated procedures, awarded providers, complementary data, entities, orders, committee members, and processes with pronouncements.
- Says accumulated information is available from 2018.
- Says data updates monthly during the first five days of each month.
- Links to `bi.seace.gob.pe`.

### OSCE Confluence sanctions data

Current inhabilitacion CSV:

```text
https://osce-gob-pe.atlassian.net/wiki/download/attachments/106889269/sancionados.csv?version=327&modificationDate=1776494909173&cacheVersion=1&api=v2
```

Fine-based sanctions CSV:

```text
https://osce-gob-pe.atlassian.net/wiki/download/attachments/106889276/sancionados_multa.csv?version=282&modificationDate=1776494939813&cacheVersion=1&api=v2
```

Headers:

```text
FECHA_CORTE|RUC|NOMBRE_RAZONODENOMINACIONSOCIAL|FECHA_INICIO|FECHA_FIN|NUMERO_RESOLUCION|ID_MOTIVO_INFRACCION|DE_MOTIVO_INFRACCION
FECHA_CORTE|RUC|NOMBRE_RAZONODENOMINACIONSOCIAL|FECHA_INICIO|FECHA_FIN|NUMERO_RESOLUCION|ID_MOTIVO_INFRACCION|DE_MOTIVO_INFRACCION|MONTO
```

## Needs Recon

- Exact JSF postback parameters for procedures.
- Exact JSF postback parameters for orders.
- Whether reCAPTCHA permits non-interactive public search automation under portal terms.
- Stable direct URLs for contracts and orders open-data files.
- License text for the OSCE Confluence CSV attachments beyond the gob.pe references.

## v0.1.0 Implementation Bet

Use official Confluence-hosted sanctions CSVs as the verified data path. Keep procedure and order commands as validated portal-surface probes until JSF flow recon is complete.

