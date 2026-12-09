import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

function stripHtmlWords(html: string): number {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const content = (bodyMatch ? bodyMatch[1] : html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return content ? content.split(' ').length : 0;
}

describe('Phase 2 & 6: Static Pre-Rendering, Canonicals, Sitemap & Editorial Depth', () => {
  const distDir = path.resolve(__dirname, '../../dist');

  it('generates dist/CNAME with the custom root domain', () => {
    const cnamePath = path.join(distDir, 'CNAME');
    expect(fs.existsSync(cnamePath)).toBe(true);
    const content = fs.readFileSync(cnamePath, 'utf-8').trim();
    expect(content).toBe('careerping.live');
    expect(content).not.toContain('github.io');
    expect(content).not.toContain('/');
  });

  it('pre-renders substantive homepage dist/index.html with canonical and WebSite/Organization schema', () => {
    const indexPath = path.join(distDir, 'index.html');
    expect(fs.existsSync(indexPath)).toBe(true);
    const html = fs.readFileSync(indexPath, 'utf-8');

    expect(html).toContain('<link rel="canonical" href="https://careerping.live/" />');
    expect(html).toContain('"@type":"WebSite"');
    expect(html).toContain('"@type":"Organization"');
    expect(stripHtmlWords(html)).toBeGreaterThan(500);
  });

  it('generates clean trailing-slash sitemap.xml without excluded or fake seed URLs', () => {
    const sitemapPath = path.join(distDir, 'sitemap.xml');
    expect(fs.existsSync(sitemapPath)).toBe(true);
    const xml = fs.readFileSync(sitemapPath, 'utf-8');

    expect(xml).toContain('<loc>https://careerping.live/</loc>');
    expect(xml).toContain('<loc>https://careerping.live/about/</loc>');
    expect(xml).toContain('<loc>https://careerping.live/guidance/</loc>');
    expect(xml).toContain('<loc>https://careerping.live/privacy-policy/</loc>');
    expect(xml).toContain('<loc>https://careerping.live/terms/</loc>');
    expect(xml).toContain('<loc>https://careerping.live/disclaimer/</loc>');
    expect(xml).toContain('<loc>https://careerping.live/guidance/soc-analyst-career-roadmap-india/</loc>');

    // Exclude thin/private/duplicate routes and deleted synthetic seeds
    expect(xml).not.toContain('/careerping/');
    expect(xml).not.toContain('.github.io');
    expect(xml).not.toContain('/contact/');
    expect(xml).not.toContain('/admin/');
    expect(xml).not.toContain('/anti-fraud/');
    expect(xml).not.toContain('/jobs/');
    expect(xml).not.toContain('resillion-soc-analyst');
    expect(xml).not.toContain('razorpay-senior-frontend');
  });

  it('generates robots.txt blocking admin and parameter search crawls', () => {
    const robotsPath = path.join(distDir, 'robots.txt');
    expect(fs.existsSync(robotsPath)).toBe(true);
    const txt = fs.readFileSync(robotsPath, 'utf-8');

    expect(txt).toContain('Disallow: /admin');
    expect(txt).toContain('Disallow: /latest-jobs?*');
    expect(txt).toContain('Sitemap: https://careerping.live/sitemap.xml');
  });

  it('does not emit duplicate dist/jobs directory', () => {
    const duplicateJobsDir = path.join(distDir, 'jobs');
    expect(fs.existsSync(duplicateJobsDir)).toBe(false);
  });

  it('pre-renders all 6 long-form career guides (>1,000 words) with Article and FAQPage schema', () => {
    const slugs = [
      'soc-analyst-career-roadmap-india',
      'ats-friendly-fresher-resume-blueprint',
      'off-campus-it-placement-strategy',
      'isro-drdo-nic-cs-exam-preparation',
      'how-to-verify-genuine-remote-jobs',
      'cybersecurity-grc-analyst-interview-guide'
    ];

    const hubHtml = fs.readFileSync(path.join(distDir, 'guidance', 'index.html'), 'utf-8');
    expect(hubHtml).toContain('<link rel="canonical" href="https://careerping.live/guidance/" />');
    expect(stripHtmlWords(hubHtml)).toBeGreaterThan(500);

    for (const slug of slugs) {
      const guidePath = path.join(distDir, 'guidance', slug, 'index.html');
      expect(fs.existsSync(guidePath)).toBe(true);
      const html = fs.readFileSync(guidePath, 'utf-8');
      expect(html).toContain(`<link rel="canonical" href="https://careerping.live/guidance/${slug}/" />`);
      expect(html).toContain('"@type":"Article"');
      expect(html).toContain('"@type":"FAQPage"');
      expect(stripHtmlWords(html)).toBeGreaterThan(1000);
    }
  });

  it('pre-renders substantial Trust & Legal pages (>550 words) with AdSense disclosures', () => {
    const legalPages = ['about', 'privacy-policy', 'terms', 'disclaimer'];
    for (const slug of legalPages) {
      const filePath = path.join(distDir, slug, 'index.html');
      expect(fs.existsSync(filePath)).toBe(true);
      const html = fs.readFileSync(filePath, 'utf-8');
      expect(html).toContain(`<link rel="canonical" href="https://careerping.live/${slug}/" />`);
      expect(stripHtmlWords(html)).toBeGreaterThan(550);
    }

    const privacyHtml = fs.readFileSync(path.join(distDir, 'privacy-policy', 'index.html'), 'utf-8');
    expect(privacyHtml).toContain('adssettings.google.com');
    expect(privacyHtml).toContain('aboutads.info/choices/');

    for (const page of ['index.html', 'about/index.html', 'privacy-policy/index.html', 'terms/index.html', 'disclaimer/index.html', 'contact/index.html']) {
      const content = fs.readFileSync(path.join(distDir, page), 'utf-8');
      expect(content).not.toContain('editorial@careerping.live');
      expect(content).not.toContain('verify@careerping.live');
      expect(content).not.toContain('mailto:');
    }
  });

  it('ensures every sitemap URL has >500 static HTML words and 404/admin/anti-fraud carry noindex', () => {
    const xml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf-8');
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(10);

    for (const loc of locs) {
      const rel = loc.replace('https://careerping.live/', '');
      const fp = rel ? path.join(distDir, rel, 'index.html') : path.join(distDir, 'index.html');
      expect(fs.existsSync(fp)).toBe(true);
      const html = fs.readFileSync(fp, 'utf-8');
      expect(stripHtmlWords(html)).toBeGreaterThan(500);
      expect(/noindex/i.test(html)).toBe(false);
    }

    for (const nonIndexPath of ['404.html', 'admin/index.html', 'anti-fraud/index.html']) {
      const fp = path.join(distDir, nonIndexPath);
      expect(fs.existsSync(fp)).toBe(true);
      const html = fs.readFileSync(fp, 'utf-8');
      expect(/noindex/i.test(html)).toBe(true);
    }
  });
});
