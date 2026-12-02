import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/config/db.js';
import { notifyAdmins } from '../src/services/adminNotificationService.js';
import { getSentLog } from '../src/services/dashboardHistoryService.js';

describe('P93: Inbound Quote/Enquiry Email Full Details & Sent Log Exclusion', () => {
  const createdNotifIds = [];
  const createdEmailLogIds = [];

  afterAll(async () => {
    if (createdNotifIds.length > 0) {
      await prisma.notification.deleteMany({ where: { id: { in: createdNotifIds } } });
    }
    if (createdEmailLogIds.length > 0) {
      await prisma.emailLog.deleteMany({ where: { id: { in: createdEmailLogIds } } });
    }
  });

  it('renders NJS branded inbound enquiry email with full customer, property, service, and special request details', async () => {
    let captured = null;
    const res = await notifyAdmins(
      'QUOTE_REQUEST',
      {
        customerName: 'Natasha Test',
        customerEmail: 'natasha.test@example.com',
        customerPhone: '07933332483',
        serviceType: 'Building Survey — Level 3',
        propertyAddress: '52 Church Road',
        propertyPostcode: 'SL1 0EQ',
        propertyType: 'Detached',
        bedrooms: '5',
        timescale: 'flexible-month',
        notes: 'Please check loft conversion and damp near bay window.',
        source: '/request-quote',
        jobReference: 'NJS-2026-8532',
      },
      {
        sendEmailFn: async (mail) => {
          captured = mail;
          return { emailSent: true };
        },
      }
    );

    if (res.notificationId) createdNotifIds.push(res.notificationId);

    expect(res.notified).toBe(true);
    expect(res.emailSent).toBe(true);
    expect(captured).toBeTruthy();
    expect(captured.replyTo).toBe('natasha.test@example.com');
    expect(captured.html).toContain('NJS PROPERTY GROUP — NEW WEBSITE ENQUIRY');
    expect(captured.html).toContain('NJS-2026-8532');
    expect(captured.html).toContain('Natasha Test');
    expect(captured.html).toContain('natasha.test@example.com');
    expect(captured.html).toContain('07933332483');
    expect(captured.html).toContain('Building Survey — Level 3');
    expect(captured.html).toContain('52 Church Road, SL1 0EQ');
    expect(captured.html).toContain('Detached');
    expect(captured.html).toContain('flexible-month');
    expect(captured.html).toContain('Please check loft conversion and damp near bay window.');
    expect(captured.html).toContain('Reply directly to this email to respond to');
  });

  it('excludes ADMIN inbound notification rows from getSentLog while keeping CUSTOMER sent emails', async () => {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const adminLog = await prisma.emailLog.create({
      data: {
        recipientEmail: 'info@njspropertygroup.com',
        recipientRole: 'ADMIN',
        templateKey: 'ADMIN_ALERT',
        dedupeKey: `p93-admin-${suffix}`,
        status: 'SENT',
        subject: `P93 Admin Alert ${suffix}`,
      },
    });
    const customerLog = await prisma.emailLog.create({
      data: {
        recipientEmail: `cust-${suffix}@example.com`,
        recipientRole: 'CUSTOMER',
        templateKey: 'STAGE_1_WELCOME',
        dedupeKey: `p93-cust-${suffix}`,
        status: 'SENT',
        subject: `P93 Customer Welcome ${suffix}`,
      },
    });
    createdEmailLogIds.push(adminLog.id, customerLog.id);

    const sent = await getSentLog({ range: '30d', search: suffix, page: 1, pageSize: 50 });
    const subjects = (sent.items || []).map((r) => r.subject);
    expect(subjects).toContain(`P93 Customer Welcome ${suffix}`);
    expect(subjects).not.toContain(`P93 Admin Alert ${suffix}`);
  });

  it('public /api/v1/public/enquiry route accepts full enquiry payload cleanly', async () => {
    const res = await request(app)
      .post('/api/v1/public/enquiry')
      .send({
        customerName: 'P93 Enquiry Client',
        customerEmail: `p93.enq.${Date.now()}@example.com`,
        customerPhone: '07700900123',
        propertyPostcode: 'W5 2AA',
        propertyAddress: '10 Ealing High Street, W5 2AA',
        serviceName: 'RICS Red Book Valuation',
        propertyType: 'Semi-Detached',
        approxBedrooms: '3',
        timescale: 'within-2-weeks',
        additionalNotes: 'Need probate valuation urgently.',
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.referenceId).toBeTruthy();
  });
});
