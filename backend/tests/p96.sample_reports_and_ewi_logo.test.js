import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { prisma } from '../src/config/db.js';
import { ATTACHMENT_CATEGORIES } from '../src/services/twoStageEmailService.js';
import { renderWelcomeFooterLogosHtml } from '../src/templates/emails/welcome/_partials.js';
import { seedClientSampleReports } from '../scripts/seed_sample_reports.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('P96: Real Client Sample Reports & Expert Witness Institute Footer Logo', () => {
  it('ewi-logo.jpg exists in frontend/public/images and is rendered in welcome email footer', () => {
    const logoPath = path.resolve(__dirname, '../../frontend/public/images/ewi-logo.jpg');
    expect(fs.existsSync(logoPath)).toBe(true);
    expect(fs.statSync(logoPath).size).toBeGreaterThan(1000);

    const prevUrl = process.env.NJS_LOGO_URL;
    process.env.NJS_LOGO_URL = 'https://njspropertygroup.com/images/njs-official-logo.png';
    try {
      const footerHtml = renderWelcomeFooterLogosHtml();
      expect(footerHtml).toContain('ciob-logo.png');
      expect(footerHtml).toContain('rics-regulated-logo.jpeg');
      expect(footerHtml).toContain('rpsa-logo.png');
      expect(footerHtml).toContain('ewi-logo.jpg');
      expect(footerHtml).toContain('Expert Witness Institute');
    } finally {
      if (prevUrl === undefined) delete process.env.NJS_LOGO_URL;
      else process.env.NJS_LOGO_URL = prevUrl;
    }
  });

  it('ATTACHMENT_CATEGORIES keeps damp and defect separate and seeds all 5 sample reports', async () => {
    const slugs = ATTACHMENT_CATEGORIES.map((c) => c.slug);
    expect(slugs).toContain('damp');
    expect(slugs).toContain('defect');

    const summary = await seedClientSampleReports(prisma);
    const bySlug = Object.fromEntries(summary.map((s) => [s.serviceSlug, s]));

    expect(bySlug['level-2'].status).toBe('ATTACHED');
    expect(bySlug['level-3'].status).toBe('ATTACHED');
    expect(bySlug.damp.status).toBe('ATTACHED');
    expect(bySlug.defect.status).toBe('ATTACHED');
    expect(bySlug.snagging.status).toBe('ATTACHED');
    expect(bySlug.valuation.status).toBe('MISSING_FILE');
  });
});
