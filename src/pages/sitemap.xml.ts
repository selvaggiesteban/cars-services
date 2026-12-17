import type { APIRoute } from 'astro';
import { brand } from '../config/brand';
import { articles } from '../data/academy';

export const GET: APIRoute = async () => {
  const pages = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/servicios', priority: '0.9', changefreq: 'monthly' },
    { path: '/mantenimiento', priority: '0.9', changefreq: 'monthly' },
    { path: '/ventajas', priority: '0.8', changefreq: 'monthly' },
    { path: '/turnos', priority: '0.8', changefreq: 'monthly' },
    { path: '/cotizacion', priority: '0.9', changefreq: 'monthly' },
    { path: '/contacto', priority: '0.8', changefreq: 'monthly' },
    ...(brand.features.academy
      ? [
          { path: '/academy', priority: '0.7', changefreq: 'weekly' },
          ...articles.map((article) => ({ path: `/academy/${article.slug}`, priority: '0.7', changefreq: 'monthly' })),
        ]
      : []),
  ];

  const urls = pages.map((page) => `  <url>
    <loc>${new URL(page.path, brand.seo.site).toString()}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600' },
  });
};
