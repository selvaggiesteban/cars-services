# Cars Services — Plataforma de gestión y mantenimiento de flotas

Sitio corporativo SSR con solicitud de turnos, cotización de flotas y panel administrativo. Demo white-label preparada inicialmente para **HRG Ingeniería**, desplegada en **Cloudflare Pages** y ejecutada en Workers.

- **Producción:** https://cars-services.pages.dev
- **Repositorio:** https://github.com/selvaggiesteban/cars-services
- **Stack:** Astro 5 + `@astrojs/cloudflare` 12 + TypeScript + Tailwind CSS 4 + D1 + KV

## Funcionalidades

- Home comercial, servicios, metodología TPM/Lean Service, ventajas y contacto.
- Planes preventivo, correctivo y predictivo con checklist representativo de **46 ítems**.
- **HRG Academy** con artículos técnicos propios sobre KPIs y gestión de flotas.
- Solicitud de turnos y cotizaciones persistidas en D1.
- Turnstile, honeypot, validación server-side, CSRF Origin y rate-limit por IP en KV.
- Notificación opcional por Gmail SMTP; degrada a log sin perder los registros.
- Panel `/admin` con login propio, sesiones revocables en D1, cambio de estados, notas internas, filtros y exportación CSV.
- SEO: canonical, Open Graph, JSON-LD `AutoRepair`, sitemap y robots.
- Edge cache de páginas públicas y headers de seguridad.
- Marca centralizada para rebrand completo sin modificar la lógica.

## Requisitos

- Node.js 22.12 o superior.
- Cuenta de Cloudflare con Pages, D1 y Workers KV.
- Wrangler 4 (instalado como devDependency).

> **Versiones intencionales:** se usa Astro 5 + adapter Cloudflare 12 porque Astro 6 / adapter 13 eliminaron el soporte de Cloudflare Pages. No actualizar esas dos dependencias de forma independiente sin revisar la migración a Workers.

## Desarrollo local

```bash
npm ci
cp .dev.vars.example .dev.vars   # en Windows: copy .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev                     # http://localhost:4321
```

Build y ejecución idéntica a producción:

```bash
npm run build
npx wrangler pages dev dist
```

Calidad:

```bash
npm run check       # diagnósticos Astro
npm run typecheck   # TypeScript estricto
npm test            # Vitest
npm run build
```

## Configuración de Cloudflare

### Recursos

- Proyecto Pages: `cars-services`
- Base D1: `cars-services-db` (binding `DB`)
- Namespace KV: binding `RATE_LIMIT`

Los IDs reales se cargan en `wrangler.jsonc` al crear los recursos:

```bash
npx wrangler d1 create cars-services-db
npx wrangler kv namespace create cars-services-rate-limit
```

### Migraciones

```bash
npm run db:migrate:local
npm run db:migrate:remote
```

**Importante:** Pages no aplica migraciones durante el build. Ejecutar `db:migrate:remote` **antes** del primer deploy y antes de publicar cualquier cambio que dependa de una tabla o columna nueva. También está disponible el workflow manual **Migrate D1**.

### Variables y secrets

Las variables públicas están en `wrangler.jsonc`. Los secrets se configuran en **Pages → Settings → Variables and Secrets**:

| Nombre | Obligatorio | Uso |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Sí para `/admin` | Contraseña única, mínimo 12 caracteres (recomendado 24+). |
| `TURNSTILE_SITE_KEY` | Con Turnstile | Widget de formularios y login. |
| `TURNSTILE_SECRET_KEY` | Con Turnstile | Verificación siteverify. |
| `GMAIL_USER` | Para emails | Cuenta Gmail remitente. |
| `GMAIL_APP_PASSWORD` | Para emails | App password de Gmail. |
| `LEADS_NOTIFY_EMAIL` | Para emails | Casilla real de notificación (durante la demo, la del desarrollador). |

`TURNSTILE_ENABLED=true` activa la protección. Sin claves configuradas, la verificación queda deliberadamente en modo degradado y registra una advertencia; en producción deben cargarse ambas claves.

## Deploy

### GitHub Actions (configurado)

Cada push a `main` ejecuta CI y **Deploy Pages**: typecheck, tests, build y `wrangler pages deploy`. El proyecto usa Direct Upload, por lo que no depende de la integración Git del dashboard.

Secrets del repositorio ya requeridos:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

### Deploy manual

```bash
npm run deploy
```

También se puede ejecutar GitHub Actions → **Deploy Pages** → `workflow_dispatch`.

> Con Wrangler 4.175 se usa `--force` en `pages deploy` para publicar explícitamente en el proyecto Pages clásico (`cars-services.pages.dev`) y no delegar al nuevo servicio unificado de Workers. Revisar ese flag al actualizar Wrangler.

Si en el futuro se recrea el proyecto con **Connect to Git**, quitar el trigger `push` de `deploy-pages.yml` para evitar deploys duplicados.

## API

Respuestas JSON con envelope `{ ok, data, meta? }` o `{ ok: false, error }`.

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/api/health` | Público | Estado del servicio y D1. |
| POST | `/api/leads` | Público protegido | Alta de contacto/cotización. |
| POST | `/api/turnos` | Público protegido | Solicitud de turno. |
| GET | `/api/leads` | Admin | Listado paginado; `?format=csv` exporta. |
| GET | `/api/turnos` | Admin | Listado paginado; `?format=csv` exporta. |
| PATCH | `/api/admin/leads/:id` | Admin | Estado y/o notas internas. |
| PATCH | `/api/admin/turnos/:id` | Admin | Estado y/o notas internas. |
| POST | `/api/auth/login` | Público protegido | Login con rate-limit y Turnstile. |
| POST | `/api/auth/logout` | Sesión | Revoca sesión y limpia cookie. |
| GET | `/api/auth/check` | Público | Estado de sesión. |

## Runbook de rebrand

El producto es reutilizable para otra empresa de mantenimiento de flotas:

1. Editar **`src/config/brand.ts`**: nombre, tagline, contacto, SEO, features y garantías.
2. Reemplazar `public/brand/logo.svg`, `public/favicon.svg` y `public/images/og.svg`.
3. Ajustar los tokens de color en `src/styles/global.css`.
4. Actualizar `SITE_URL` y las variables públicas en `wrangler.jsonc`.
5. Cambiar `LEADS_NOTIFY_EMAIL` para no enviar consultas al cliente anterior.
6. Actualizar `astro.config.mjs` (`site`), `public/robots.txt` y el proyecto/subdominio Pages.
7. Revisar los textos de Academy y los datos estructurados; no contienen datos hardcodeados de la marca en componentes.
8. Ejecutar `npm run check && npm test && npm run build` y publicar.

Los servicios, checklist y artículos viven en `src/data/` y son reutilizables. Los flags de `brand.features` permiten ocultar grúa, puerta a puerta, Academy, WhatsApp y condiciones comerciales sin borrar código.

## Estructura

```text
src/
├── components/       # UI pública y administrativa
├── config/brand.ts   # única fuente de identidad de marca
├── data/             # servicios, metodología, checklist y Academy
├── layouts/          # layout público y administración
├── lib/              # D1, auth, SMTP, Turnstile, validación y rate-limit
├── pages/            # páginas SSR, admin y API
├── middleware.ts     # guardia admin, cache edge y headers
└── styles/global.css # Tailwind 4 y tokens visuales
migrations/           # schema D1 versionado
scripts/migrate.mjs   # runner local/remoto
.github/workflows/    # CI, deploy manual y migraciones manuales
```

## Seguridad y privacidad

- SQL parametrizado en todas las consultas.
- Sesiones aleatorias almacenadas como hash SHA-256, con expiración y logout revocable.
- Cookie `HttpOnly`, `Secure`, `SameSite=Lax`; respuestas admin `no-store`.
- Mutaciones validan `Origin`; formularios agregan Turnstile, honeypot y rate-limit.
- Sin secretos en el repositorio. `.dev.vars` está ignorado por Git.
- Los turnos son **solicitudes sujetas a confirmación**, no reservas automáticas.

## Licencia

MIT © 2026 Esteban Selvaggi.
