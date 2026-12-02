import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import app from '../src/app.js';
import { prisma } from '../src/config/db.js';
import * as emailProvider from '../src/services/emailProvider.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('P92: Email OTP 2FA for Admin & Surveyor Accounts', () => {
  const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  const adminEmail = `p92.admin.${uniqueSuffix}@example.com`;
  const surveyorEmail = `p92.surveyor.${uniqueSuffix}@example.com`;
  const copyEmail = `p92.devcopy.${uniqueSuffix}@example.com`;
  const password = 'EmailOtp!Strong92';

  let adminUser;
  let surveyorUser;

  beforeAll(async () => {
    const hash = await bcrypt.hash(password, 10);
    adminUser = await prisma.user.create({
      data: {
        name: 'P92 Admin',
        email: adminEmail,
        password: hash,
        role: 'ADMIN',
        adminLevel: 'OWNER',
        status: 'ACTIVE',
        require2faSetup: true,
      },
    });
    surveyorUser = await prisma.user.create({
      data: {
        name: 'P92 Surveyor',
        email: surveyorEmail,
        password: hash,
        role: 'SURVEYOR',
        status: 'ACTIVE',
        require2faSetup: true,
      },
    });
  });

  afterAll(async () => {
    delete process.env.TWO_FA_OTP_COPY_EMAIL;
    const ids = [adminUser?.id, surveyorUser?.id].filter(Boolean);
    if (ids.length > 0) {
      await prisma.auditLog.deleteMany({ where: { userId: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
    }
  });

  it('allows Surveyor to set up Email OTP 2FA, sends copy to TWO_FA_OTP_COPY_EMAIL when configured, and enforces Email OTP on next login', async () => {
    process.env.TWO_FA_OTP_COPY_EMAIL = copyEmail;
    const sentPayloads = [];
    const spy = vi.spyOn(emailProvider, 'sendViaProvider').mockImplementation(async (payload) => {
      sentPayloads.push(payload);
      return { success: true, id: 'mock-otp-id' };
    });

    try {
      // 1. Surveyor logs in with require2faSetup: true
      const login1 = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: surveyorEmail, password, portalRole: 'SURVEYOR' });
      expect(login1.status).toBe(200);
      expect(login1.body.data.user.require2faSetup).toBe(true);
      const setupToken = login1.body.data.token;

      // 2. Request Email OTP
      const sendRes = await request(app)
        .post('/api/v1/auth/2fa/send-email-otp')
        .set('Authorization', `Bearer ${setupToken}`);
      expect(sendRes.status).toBe(200);
      expect(sendRes.body.data.sent).toBe(true);

      const firstMail = sentPayloads.find((p) => p.templateKey === 'TWO_FACTOR_EMAIL_OTP');
      expect(firstMail).toBeTruthy();
      expect(firstMail.to).toContain(surveyorEmail);
      expect(firstMail.to).toContain(copyEmail);
      const otpMatch1 = firstMail.subject.match(/(\d{6})/);
      expect(otpMatch1).toBeTruthy();
      const otp1 = otpMatch1[1];

      // 3. Verify Email 2FA Setup
      const verifySetupRes = await request(app)
        .post('/api/v1/auth/2fa/verify-email-setup')
        .set('Authorization', `Bearer ${setupToken}`)
        .send({ code: otp1 });
      expect(verifySetupRes.status).toBe(200);
      expect(verifySetupRes.body.data.twoFactorEnabled).toBe(true);
      expect(verifySetupRes.body.data.twoFactorMethod).toBe('EMAIL');
      expect(verifySetupRes.body.data.twoFactorVerified).toBe(true);
      expect(verifySetupRes.body.data.backupCodes.length).toBe(10);

      // 4. Subsequent login auto-dispatches Email OTP and returns 403 TWO_FACTOR_VERIFICATION_REQUIRED
      sentPayloads.length = 0;
      const login2 = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: surveyorEmail, password, portalRole: 'SURVEYOR' });
      expect(login2.status).toBe(403);
      expect(login2.body.code).toBe('TWO_FACTOR_VERIFICATION_REQUIRED');
      expect(login2.body.user.twoFactorMethod).toBe('EMAIL');
      const pendingToken = login2.body.pendingToken;

      const loginMail = sentPayloads.find((p) => p.templateKey === 'TWO_FACTOR_EMAIL_OTP');
      expect(loginMail).toBeTruthy();
      const otp2 = loginMail.subject.match(/(\d{6})/)[1];

      // 5. Verify session with emailOtp
      const verifySession = await request(app)
        .post('/api/v1/auth/2fa/verify-session')
        .set('Authorization', `Bearer ${pendingToken}`)
        .send({ emailOtp: otp2 });
      expect(verifySession.status).toBe(200);
      expect(verifySession.body.data.user.twoFactorVerified).toBe(true);
      expect(verifySession.body.data.user.twoFactorMethod).toBe('EMAIL');

      // 6. Single-use: replaying otp2 fails
      const replayRes = await request(app)
        .post('/api/v1/auth/2fa/verify-session')
        .set('Authorization', `Bearer ${pendingToken}`)
        .send({ emailOtp: otp2 });
      expect(replayRes.status).toBe(401);
    } finally {
      spy.mockRestore();
      delete process.env.TWO_FA_OTP_COPY_EMAIL;
    }
  });

  it('frontend 2FA setup & verify pages expose Email Code mode and authApi endpoints', () => {
    const authApiSrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/api/authApi.js'),
      'utf8'
    );
    expect(authApiSrc).toContain('/auth/2fa/send-email-otp');
    expect(authApiSrc).toContain('/auth/2fa/verify-email-setup');

    const setupSrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/pages/admin/Admin2faSetupPage.jsx'),
      'utf8'
    );
    expect(setupSrc).toContain('Email Code');
    expect(setupSrc).toContain('Send 6-Digit Code to Email');

    const verifySrc = fs.readFileSync(
      path.resolve(__dirname, '../../frontend/src/pages/admin/Admin2faVerifyPage.jsx'),
      'utf8'
    );
    expect(verifySrc).toContain('Email Code');
    expect(verifySrc).toContain('emailOtp');
  });
});
