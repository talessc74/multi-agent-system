import { describe, it, expect } from 'vitest';
import {
  robotsTxt,
  sitemapXml,
  renderIndexHtml,
  isProductionHost,
  isPublicPath,
  requestHost,
} from '../seo';

const HTML = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta name="robots" content="index, follow" />
  </head>
  <body><div id="root"></div></body>
</html>`;

describe('seo', () => {
  it('reconhece só o domínio de produção', () => {
    expect(isProductionHost('eaijuridico.com.br')).toBe(true);
    expect(isProductionHost('www.eaijuridico.com.br')).toBe(true);
    expect(isProductionHost('EAIJURIDICO.COM.BR:443')).toBe(true);
    expect(isProductionHost('eai.radiokactus.com')).toBe(false);
    expect(isProductionHost('eai-producao-xyz.a.run.app')).toBe(false);
    expect(isProductionHost(undefined)).toBe(false);
  });

  it('lê o host de X-Forwarded-Host antes de Host', () => {
    expect(requestHost({ host: 'x.run.app', 'x-forwarded-host': 'eaijuridico.com.br' })).toBe('eaijuridico.com.br');
    expect(requestHost({ host: 'eaijuridico.com.br' })).toBe('eaijuridico.com.br');
    expect(requestHost({ 'x-forwarded-host': 'a.com, b.com' })).toBe('a.com');
  });

  it('robots.txt libera produção e deixa o staging rastrear o noindex', () => {
    const prod = robotsTxt('eaijuridico.com.br');
    expect(prod).toContain('Allow: /');
    expect(prod).toContain('Disallow: /api/');
    expect(prod).toContain('Sitemap: https://eaijuridico.com.br/sitemap.xml');
    expect(robotsTxt('eai.radiokactus.com')).toBe('User-agent: *\nAllow: /\n');
  });

  it('sitemap lista as páginas públicas', () => {
    const xml = sitemapXml();
    expect(xml.startsWith('<?xml')).toBe(true);
    expect(xml).toContain('<loc>https://eaijuridico.com.br/</loc>');
    expect(xml).toContain('<loc>https://eaijuridico.com.br/termos</loc>');
    expect(xml).toContain('<loc>https://eaijuridico.com.br/simular/5</loc>');
    expect(xml).not.toContain('/admin');
  });

  it('páginas públicas ganham canonical em produção', () => {
    expect(isPublicPath('/simular/1/')).toBe(true);
    const out = renderIndexHtml(HTML, '/termos', 'eaijuridico.com.br');
    expect(out).toContain('<link rel="canonical" href="https://eaijuridico.com.br/termos" />');
    expect(out).toContain('content="index, follow"');
    expect(out).not.toContain('noindex');
  });

  it('rotas privadas, URLs inventadas e staging ganham noindex', () => {
    for (const [p, host] of [
      ['/admin', 'eaijuridico.com.br'],
      ['/simular/1/resultado', 'eaijuridico.com.br'],
      ['/qualquer-coisa', 'eaijuridico.com.br'],
      ['/', 'eai.radiokactus.com'],
    ]) {
      const out = renderIndexHtml(HTML, p, host);
      expect(out).toContain('<meta name="robots" content="noindex, follow" />');
      expect(out).not.toContain('index, follow" />\n    <meta');
      expect(out).not.toContain('rel="canonical"');
      expect(out.match(/name="robots"/g)?.length).toBe(1);
    }
  });
});
