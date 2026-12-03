/**
 * SEO do servidor de produção: robots.txt, sitemap.xml, canonical e noindex.
 *
 * O site é uma SPA: o Express devolve o mesmo index.html para qualquer
 * caminho. Sem isto, /robots.txt e /sitemap.xml respondiam com a página
 * inicial (HTML), nenhuma página dizia ao Google qual é o seu endereço
 * oficial, e qualquer URL inventada virava uma cópia da home com status 200.
 *
 * O mesmo código roda no staging (eai.radiokactus.com), então tudo aqui
 * depende do host: só o domínio de produção é indexável.
 */

export const PRODUCTION_ORIGIN = 'https://eaijuridico.com.br';
const PRODUCTION_HOSTS = new Set(['eaijuridico.com.br', 'www.eaijuridico.com.br']);

/** Páginas públicas que devem aparecer na busca. */
export const PUBLIC_PATHS = ['/', '/termos', '/simular/1', '/simular/2', '/simular/3', '/simular/4', '/simular/5'];

/**
 * Host público da requisição. Atrás de um proxy (balanceador, Firebase
 * Hosting) o domínio original vem em X-Forwarded-Host; senão, em Host.
 */
export function requestHost(headers: Record<string, string | string[] | undefined>): string | undefined {
  const raw = headers['x-forwarded-host'] ?? headers['host'];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.split(',')[0].trim();
}

export function isProductionHost(host: string | undefined): boolean {
  if (!host) return false;
  return PRODUCTION_HOSTS.has(host.split(':')[0].toLowerCase());
}

/** Tira a barra final (menos na raiz) para comparar caminhos. */
export function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.replace(/\/+$/, '') || '/';
  return pathname;
}

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.includes(normalizePath(pathname));
}

export function robotsTxt(host: string | undefined): string {
  if (!isProductionHost(host)) {
    // Fora da produção (staging) o rastreio fica liberado de propósito: as
    // páginas respondem com noindex, e o Google só lê o noindex se puder
    // rastrear a página. Com "Disallow: /" um endereço já indexado ficava
    // na busca ("indexada, mas bloqueada pelo robots.txt").
    return 'User-agent: *\nAllow: /\n';
  }
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    'Disallow: /historico',
    'Disallow: /classico',
    '',
    `Sitemap: ${PRODUCTION_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

export function sitemapXml(): string {
  const urls = PUBLIC_PATHS.map(
    (p) => `  <url><loc>${PRODUCTION_ORIGIN}${p === '/' ? '/' : p}</loc></url>`,
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * Ajusta o index.html para o caminho pedido:
 * - página pública em produção: canonical apontando para o endereço oficial;
 * - qualquer outro caso (rota privada, URL inventada, staging): noindex.
 * Quem visita vê a mesma página de sempre; só muda o que o Google lê.
 */
export function renderIndexHtml(html: string, pathname: string, host: string | undefined): string {
  const indexable = isProductionHost(host) && isPublicPath(pathname);
  let tag: string;
  if (indexable) {
    const p = normalizePath(pathname);
    tag = `<link rel="canonical" href="${PRODUCTION_ORIGIN}${p}" />`;
  } else {
    html = html.replace(/<meta name="robots"[^>]*>\s*/i, '');
    tag = '<meta name="robots" content="noindex, follow" />';
  }
  return html.replace("</head>", `  ${tag}\n  </head>`);
}
