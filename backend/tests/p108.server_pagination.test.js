import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import { prisma } from '../src/config/db.js';

describe('P108: Backwards-Compatible Server-Side Pagination for Leads & Survey Jobs', () => {
  const createdIds = { users: [], leads: [], jobs: [] };

  afterAll(async () => {
    if (createdIds.jobs.length) {
      await prisma.job.deleteMany({ where: { id: { in: createdIds.jobs } } });
    }
    if (createdIds.leads.length) {
      await prisma.lead.deleteMany({ where: { id: { in: createdIds.leads } } });
    }
    if (createdIds.users.length) {
      await prisma.user.deleteMany({ where: { id: { in: createdIds.users } } });
    }
  });

  it('paginates CRM leads and Survey jobs when page/limit are provided while staying backwards-compatible', async () => {
    const suffix = Date.now();
    const passwordHash = await bcrypt.hash('StrongPass123!', 10);
    const admin = await prisma.user.create({
      data: {
        name: 'P108 Admin',
        email: `p108-admin-${suffix}@test.local`,
        password: passwordHash,
        role: 'ADMIN',
        adminLevel: 'OWNER',
        status: 'ACTIVE',
      },
    });
    createdIds.users.push(admin.id);

    for (let i = 0; i < 3; i += 1) {
      const lead = await prisma.lead.create({
        data: {
          reference: `NJS-P108-L${i}-${suffix}`,
          clientName: `P108 Client ${i}`,
          clientEmail: `p108-c${i}-${suffix}@test.local`,
          propertyAddress: `${i + 1} Test St, London`,
          postcode: 'W5 1AA',
          serviceType: 'RICS Level 2 Home Survey',
          source: 'WEBSITE',
          status: i === 0 ? 'NEW' : 'QUOTE_SENT',
          estimatedValue: i === 0 ? null : 500,
        },
      });
      createdIds.leads.push(lead.id);

      const job = await prisma.job.create({
        data: {
          reference: `NJS-P108-J${i}-${suffix}`,
          stage: i === 0 ? 'ENQUIRY' : 'BOOKED',
          serviceType: 'RICS Level 2 Home Survey',
          propertyAddress: `${i + 1} Test St, London`,
          postcode: 'W5 1AA',
          clientName: `P108 Client ${i}`,
          clientEmail: `p108-c${i}-${suffix}@test.local`,
        },
      });
      createdIds.jobs.push(job.id);
    }

    const token = jwt.sign(
      { id: admin.id, role: 'ADMIN', tokenVersion: admin.tokenVersion, twoFactorVerified: true },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const leadsRes = await request(app)
      .get('/api/v1/crm-and-leads?page=1&limit=2&tab=All')
      .set('Authorization', `Bearer ${token}`);
    expect(leadsRes.status).toBe(200);
    expect(leadsRes.body.data.leads.length).toBeLessThanOrEqual(2);
    expect(leadsRes.body.data.total).toBeGreaterThanOrEqual(3);
    expect(leadsRes.body.data.totalPages).toBeGreaterThanOrEqual(2);
    expect(leadsRes.body.data.counts).toBeTruthy();
    expect(typeof leadsRes.body.data.totalQuotedValue).toBe('number');

    const jobsRes = await request(app)
      .get('/api/v1/survey-jobs?page=1&limit=2&tab=All')
      .set('Authorization', `Bearer ${token}`);
    expect(jobsRes.status).toBe(200);
    expect(jobsRes.body.data.jobs.length).toBeLessThanOrEqual(2);
    expect(jobsRes.body.data.total).toBeGreaterThanOrEqual(3);
    expect(jobsRes.body.data.totalPages).toBeGreaterThanOrEqual(2);
    expect(jobsRes.body.data.counts).toBeTruthy();
  });
});
