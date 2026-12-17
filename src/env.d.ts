/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

/** Bindings y variables del Worker/Pages. Regenerar con `npx wrangler types` si se prefiere. */
interface Env {
  DB: D1Database;
  RATE_LIMIT: KVNamespace;

  BRAND_NAME: string;
  BRAND_PHONE: string;
  BRAND_EMAIL: string;
  BRAND_ADDRESS: string;
  SITE_URL: string;
  TURNSTILE_ENABLED: string;
  ADMIN_USER: string;

  ADMIN_PASSWORD?: string;
  GMAIL_USER?: string;
  GMAIL_APP_PASSWORD?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  LEADS_NOTIFY_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_SITE_KEY?: string;
}

type CloudflareRuntime = import('@astrojs/cloudflare').Runtime<Env>;

declare namespace App {
  interface Locals extends CloudflareRuntime {}
}
