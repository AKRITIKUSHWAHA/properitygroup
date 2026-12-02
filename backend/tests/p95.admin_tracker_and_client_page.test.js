import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('P95: Admin Stage Tracker & Full-Page Client File View', () => {
  it('AdminStageTracker displays Quote Requested, Proposal Issued, Terms Sent/Signed, Paid, Survey Booked, and Report Released', () => {
    const trackerSrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/components/crm/AdminStageTracker.jsx'),
      'utf8'
    );
    expect(trackerSrc).toContain('Quote Requested');
    expect(trackerSrc).toContain('Proposal Issued');
    expect(trackerSrc).toContain('Quote Accepted');
    expect(trackerSrc).toContain('Terms Sent');
    expect(trackerSrc).toContain('Terms Signed');
    expect(trackerSrc).toContain('Paid');
    expect(trackerSrc).toContain('Survey Booked');
    expect(trackerSrc).toContain('Report Released');
  });

  it('AdminClientFilePage & App.jsx expose /admin/client-file and ClientProfileModal redirects pop-ups to full page', () => {
    const appSrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/App.jsx'),
      'utf8'
    );
    expect(appSrc).toContain('AdminClientFilePage');
    expect(appSrc).toContain('/admin/client-file');

    const pageSrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/pages/admin/AdminClientFilePage.jsx'),
      'utf8'
    );
    expect(pageSrc).toContain('asPage');

    const modalSrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/components/crm/ClientProfileModal.jsx'),
      'utf8'
    );
    expect(modalSrc).toContain("navigate(`/admin/client-file");
    expect(modalSrc).toContain('AdminStageTracker');

    const jobFileSrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/pages/jobs/JobFilePage.jsx'),
      'utf8'
    );
    expect(jobFileSrc).toContain('<AdminStageTracker job={job}');
  });
});
