import { describe, it, expect } from 'vitest';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import app from '../src/app.js';
import { normalizeServiceName } from '../src/services/quoteEngineService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('P94: All 8+ Services Active & Damp / Defect Inspection Strictly Separate', () => {
  it('normalizes Damp Survey, Defect Inspection, Expert Witness, and L2/L3+Valuation distinctly', () => {
    expect(normalizeServiceName('damp-survey')).toBe('Damp Survey');
    expect(normalizeServiceName('Damp Survey')).toBe('Damp Survey');
    expect(normalizeServiceName('defect-inspection')).toBe('Defect Inspection');
    expect(normalizeServiceName('Defect Inspection')).toBe('Defect Inspection');
    expect(normalizeServiceName('expert-witness')).toBe('Expert Witness (CPR Part 35)');
    expect(normalizeServiceName('RICS Level 2 Home Survey (with Valuation)')).toBe(
      'RICS Level 2 Home Survey (with Valuation)'
    );
    expect(normalizeServiceName('RICS Level 3 Building Survey (with Valuation)')).toBe(
      'RICS Level 3 Building Survey (with Valuation)'
    );
  });

  it('public /api/v1/public/enquiry accepts Expert Witness and Defect Inspection enquiries', async () => {
    const resEw = await request(app)
      .post('/api/v1/public/enquiry')
      .send({
        customerName: 'P94 Expert Client',
        customerEmail: `p94.ew.${Date.now()}@example.com`,
        customerPhone: '07700900456',
        propertyPostcode: 'W5 2AA',
        propertyAddress: '20 Bond Street, W5 2AA',
        serviceName: 'Expert Witness (CPR Part 35)',
        enquiryCategory: 'SURVEY_QUOTE',
      });
    expect(resEw.status).toBe(201);

    const resDefect = await request(app)
      .post('/api/v1/public/enquiry')
      .send({
        customerName: 'P94 Defect Client',
        customerEmail: `p94.def.${Date.now()}@example.com`,
        customerPhone: '07700900457',
        propertyPostcode: 'W5 2AA',
        propertyAddress: '22 Bond Street, W5 2AA',
        serviceName: 'Defect Inspection',
        enquiryCategory: 'SURVEY_QUOTE',
      });
    expect(resDefect.status).toBe(201);
  });

  it('frontend quote forms & modals expose all separate services without Damp/Defect mixing', () => {
    const servicesSrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/config/services.js'),
      'utf8'
    );
    expect(servicesSrc).toContain('export const quoteServices = [');
    expect(servicesSrc).toContain("'Defect Inspection'");
    expect(servicesSrc).toContain("'Damp Survey'");
    expect(servicesSrc).toContain("'Expert Witness (CPR Part 35)'");

    for (const rel of [
      '../../frontend/src/components/forms/QuoteRequestForm.jsx',
      '../../frontend/src/components/crm/NewLeadModal.jsx',
      '../../frontend/src/components/crm/SendQuoteModal.jsx',
      '../../frontend/src/pages/admin/AdminQuotesPage.jsx',
    ]) {
      const src = fs.readFileSync(path.resolve(__dirname, rel), 'utf8');
      expect(src).not.toContain('Damp/Cracking');
      expect(src).not.toContain('Damp & Defect');
      expect(src).not.toContain('Damp &amp; Defect');
    }
  });
});
