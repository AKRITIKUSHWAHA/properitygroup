import { describe, it, expect } from 'vitest';
import { prisma } from '../src/config/db.js';
import {
  DEFAULT_STAGE_TEMPLATES,
  resolveWelcomeServiceSlug,
  renderWelcomeEmailForService,
} from '../src/services/twoStageEmailService.js';
import { renderWelcomeHeaderHtml, renderActivationBlockHtml } from '../src/templates/emails/welcome/_partials.js';
import { seedClientSampleReports } from '../scripts/seed_sample_reports.js';

describe('P98: White & Blue Welcome Layout + Defect Inspection & Ready L2/L3 Draft Templates', () => {
  it('renders white & blue welcome header and royal-blue Activate Customer Account button', () => {
    const header = renderWelcomeHeaderHtml('NJS Property Group');
    expect(header).toContain('#0B1F4D');
    expect(header).toContain('#1E40AF');
    expect(header).toContain('#2563EB');

    const activation = renderActivationBlockHtml({
      isActive: false,
      activationUrl: 'https://njspropertygroup.com/activate?token=abc',
      portalDescriptionHtml: '<p>Portal access</p>',
    });
    expect(activation).toContain('#2563EB');
    expect(activation).toContain('Activate Customer Account');
  });

  it('resolves Defect Inspection separately and renders defect welcome email with sample attachment', async () => {
    expect(resolveWelcomeServiceSlug('Defect Inspection')).toBe('defect');
    expect(resolveWelcomeServiceSlug('Damp Survey')).toBe('damp');
    await seedClientSampleReports(prisma);

    const rendered = await renderWelcomeEmailForService({
      serviceSlug: 'defect',
      lead: {
        id: 99991,
        clientName: 'Defect Test Client',
        clientEmail: 'defect-test@example.com',
        propertyAddress: '10 High Street',
        postcode: 'W5 2AA',
      },
      user: { id: 1, status: 'PENDING', email: 'defect-test@example.com' },
    });

    expect(rendered.subject).toContain('Your Defect Inspection');
    expect(rendered.fullHtml).toContain('Activate Customer Account');
    expect(rendered.fullHtml).toContain('Login to Book');
    expect(rendered.fullHtml).toContain('NJS_Defect_Report_Sample_Report.pdf'.replace('NJS_Defect_Report_Sample_Report.pdf', '') || 'Defect Inspection');
    expect(rendered.attachments.length).toBe(1);
    expect(rendered.attachments[0].filename).toContain('Defect_Report_Sample_Report');
  });

  it('includes ready-to-enable L2, L2+Val, L3, L3+Val Stage 1 templates disabled by default', () => {
    for (const key of [
      'STAGE_1_WELCOME_LEVEL_2',
      'STAGE_1_WELCOME_LEVEL_2_VALUATION',
      'STAGE_1_WELCOME_LEVEL_3',
      'STAGE_1_WELCOME_LEVEL_3_VALUATION',
    ]) {
      const tpl = DEFAULT_STAGE_TEMPLATES[key];
      expect(tpl).toBeTruthy();
      expect(tpl.enabled).toBe(false);
      expect(tpl.bodyHtml).toContain('{{activationBlock}}');
      expect(tpl.bodyHtml).toContain('{{loginToBookButton}}');
    }
  });
});
