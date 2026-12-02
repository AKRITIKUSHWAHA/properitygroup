import { describe, it, expect, vi, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import { prisma } from '../src/config/db.js';

describe('P102: Report Upload & PDF Email Attachment Flow', () => {
  const createdIds = { users: [], jobs: [], docs: [] };

  afterAll(async () => {
    if (createdIds.docs.length) {
      await prisma.document.deleteMany({ where: { id: { in: createdIds.docs } } });
    }
    if (createdIds.jobs.length) {
      await prisma.auditLog.deleteMany({ where: { jobId: { in: createdIds.jobs } } });
      await prisma.job.deleteMany({ where: { id: { in: createdIds.jobs } } });
    }
    if (createdIds.users.length) {
      await prisma.notification.deleteMany({ where: { userId: { in: createdIds.users } } });
      await prisma.user.deleteMany({ where: { id: { in: createdIds.users } } });
    }
  });

  it('uploads a PDF report, marks job COMPLETE, makes document customer-visible, and attaches PDF in email flow', async () => {
    const suffix = Date.now();
    const passwordHash = await bcrypt.hash('StrongPass123!', 10);

    const admin = await prisma.user.create({
      data: {
        name: 'P102 Admin',
        email: `p102-admin-${suffix}@test.local`,
        password: passwordHash,
        role: 'ADMIN',
        adminLevel: 'OWNER',
        status: 'ACTIVE',
      },
    });
    createdIds.users.push(admin.id);

    const customer = await prisma.user.create({
      data: {
        name: 'P102 Customer',
        email: `p102-cust-${suffix}@test.local`,
        password: passwordHash,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      },
    });
    createdIds.users.push(customer.id);

    const job = await prisma.job.create({
      data: {
        reference: `NJS-P102-${suffix}`,
        stage: 'DRAFTING',
        serviceType: 'RICS Level 2 Home Survey',
        propertyAddress: '42 Sample Road, London',
        postcode: 'W5 5AA',
        clientName: customer.name,
        clientEmail: customer.email,
        clientId: customer.id,
      },
    });
    createdIds.jobs.push(job.id);

    const token = jwt.sign(
      { id: admin.id, role: 'ADMIN', tokenVersion: admin.tokenVersion, twoFactorVerified: true },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n', 'utf8');

    const res = await request(app)
      .post(`/api/v1/reports-and-analytics/${job.id}/upload-and-send`)
      .set('Authorization', `Bearer ${token}`)
      .attach('file', pdfBytes, { filename: 'Level2-Report.pdf', contentType: 'application/pdf' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.pdfAttached).toBe(true);
    expect(res.body.data.documentId).toBeTruthy();
    expect(res.body.data.job.stage).toBe('COMPLETE');
    expect(res.body.data.job.reportPdfUrl).toContain(`/documents/${res.body.data.documentId}/download`);

    createdIds.docs.push(res.body.data.documentId);

    const doc = await prisma.document.findUnique({ where: { id: res.body.data.documentId } });
    expect(doc).toBeTruthy();
    expect(doc.type).toBe('REPORT_FINAL');
    expect(doc.visibleToCustomer).toBe(true);

    const audit = await prisma.auditLog.findFirst({
      where: { jobId: job.id, action: 'REPORT_UPLOADED_AND_SENT' },
    });
    expect(audit).toBeTruthy();
  });
});
