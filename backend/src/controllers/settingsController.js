import { prisma } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { validateTrustpilotUrl } from '../services/trustpilotService.js';
import { getCompanyConfig } from '../config/companyConfig.js';
import { getActiveEmailProvider, isEmailProviderConfigured, sendViaProvider } from '../services/emailProvider.js';
import { buildEmailHeader, buildEmailFooter } from '../services/emailService.js';
import { getLogoReachabilityStatus } from '../utils/emailLogo.js';

const FORBIDDEN_DB_SECRET_KEYS = new Set([
  'resend_api_key',
  'smtp_password',
  'email_status',
  'email_last_verified',
  'smtp_status',
  'smtp_last_verified',
]);

const DEFAULT_PRACTICE_SETTINGS = [
  { key: 'company_legal_name', value: 'NJS Property Group Ltd', category: 'COMPANY' },
  { key: 'company_number', value: '14367377', category: 'COMPANY' },
  { key: 'registered_office_address', value: '203 West Street, Fareham, PO16 0EN (England)', category: 'COMPANY' },
  { key: 'trading_address', value: 'Belmont House, Uxbridge, UB8 1QS', category: 'COMPANY' },
  { key: 'phone_main', value: '0333 305 2777', category: 'COMPANY' },
  { key: 'phone_mobile', value: '07444 918809', category: 'COMPANY' },
  { key: 'email_info', value: 'info@njspropertygroup.com', category: 'COMPANY' },
  { key: 'rics_firm_number', value: '', category: 'RICS' },
  { key: 'vat_status', value: '', category: 'FINANCIAL' },
  { key: 'vat_number', value: '', category: 'FINANCIAL' },
  { key: 'opening_hours', value: 'Monday-Friday 08:30-18:00, Saturday by appointment', category: 'COMPANY' },
  { key: 'default_turnaround_days', value: '5', category: 'GENERAL' },
  { key: 'data_retention_months', value: '72', category: 'DATA_PROTECTION' },
  { key: 'email_notifications_active', value: 'true', category: 'NOTIFICATION' },
  { key: 'sms_reminders_active', value: 'true', category: 'NOTIFICATION' },
];

const COMPANY_AUDIT_KEYS = new Set([
  'company_legal_name',
  'company_number',
  'registered_office_address',
  'trading_address',
  'phone_main',
  'phone_mobile',
  'email_info',
  'rics_firm_number',
  'vat_status',
  'vat_number',
  'opening_hours',
]);

/**
 * Superadmin Menu 11: Settings (Practice Config, UK VAT Status, RICS Credentials)
 */
export const getSettings = async (req, res, next) => {
  try {
    let settings = await prisma.systemSetting.findMany();
    const existingKeys = new Set(settings.map((s) => s.key));
    const missingDefaults = DEFAULT_PRACTICE_SETTINGS.filter((d) => !existingKeys.has(d.key));

    if (missingDefaults.length > 0) {
      await prisma.systemSetting.createMany({
        data: missingDefaults,
        skipDuplicates: true,
      });
      settings = await prisma.systemSetting.findMany();
    }

    const settingsObject = {};
    for (const s of settings) {
      if (FORBIDDEN_DB_SECRET_KEYS.has(s.key)) continue;
      settingsObject[s.key] = s.value;
    }

    return ApiResponse.success(res, { settings: settingsObject, raw: settings.filter((s) => !FORBIDDEN_DB_SECRET_KEYS.has(s.key)) });
  } catch (error) {
    next(error);
  }
};

/**
 * Public read-only endpoint returning non-sensitive company, RICS, and VAT settings.
 */
export const getPublicCompanySettings = async (_req, res, next) => {
  try {
    const config = await getCompanyConfig();
    return ApiResponse.success(res, {
      companyLegalName: config.companyLegalName,
      companyName: config.companyName,
      companyNumber: config.companyNumber,
      registeredOfficeAddress: config.registeredOfficeAddress,
      tradingAddress: config.tradingAddress,
      displayAddress: config.displayAddress,
      phoneMain: config.phoneMain,
      phoneMainTel: config.phoneMainTel,
      phoneMobile: config.phoneMobile,
      emailInfo: config.emailInfo,
      openingHours: config.openingHours,
      ricsFirmNumber: config.ricsFirmNumber,
      vatStatus: config.vatStatus,
      vatNumber: config.vatNumber,
      vatRate: config.vatRate,
      vatConfirmed: config.vatConfirmed,
      vatLabel: config.vatLabel,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const updates = { ...(req.body || {}) };

    if (
      (updates.resend_api_key !== undefined && String(updates.resend_api_key || '').trim() !== '') ||
      (updates.smtp_password !== undefined && String(updates.smtp_password || '').trim() !== '')
    ) {
      throw ApiError.badRequest('Email provider API keys and passwords must be configured via environment variables, not stored in the database.');
    }
    for (const forbiddenKey of FORBIDDEN_DB_SECRET_KEYS) {
      delete updates[forbiddenKey];
    }

    if (updates.trustpilot_review_url !== undefined) {
      updates.trustpilot_review_url = validateTrustpilotUrl(updates.trustpilot_review_url);
    }

    if (updates.vat_status !== undefined) {
      const normalizedVatStatus = String(updates.vat_status || '').trim().toUpperCase();
      if (!['', 'REGISTERED', 'NOT_REGISTERED'].includes(normalizedVatStatus)) {
        throw ApiError.badRequest('vat_status must be "", "REGISTERED", or "NOT_REGISTERED".');
      }
      updates.vat_status = normalizedVatStatus;

      if (normalizedVatStatus === 'REGISTERED') {
        let candidateVatNum = updates.vat_number !== undefined ? String(updates.vat_number || '').trim() : null;
        if (candidateVatNum === null) {
          const existing = await prisma.systemSetting.findUnique({ where: { key: 'vat_number' } });
          candidateVatNum = String(existing?.value || '').trim();
        }
        if (!candidateVatNum) {
          throw ApiError.badRequest('vat_number is required when vat_status is REGISTERED.');
        }
      }
    }

    const operations = Object.entries(updates).map(([key, value]) =>
      prisma.systemSetting.upsert({
        where: { key },
        update: { value: String(value ?? '') },
        create: {
          key,
          value: String(value ?? ''),
          category: COMPANY_AUDIT_KEYS.has(key) ? 'COMPANY' : 'GENERAL',
        },
      })
    );

    await Promise.all(operations);

    const touchedCompanyKeys = Object.keys(updates).filter((k) => COMPANY_AUDIT_KEYS.has(k));
    if (touchedCompanyKeys.length > 0) {
      const safeSnapshot = {};
      for (const k of touchedCompanyKeys) safeSnapshot[k] = updates[k];
      await prisma.auditLog.create({
        data: {
          userId: req.user?.id || null,
          action: 'COMPANY_SETTINGS_UPDATED',
          details: JSON.stringify(safeSnapshot),
          ipAddress: req.ip || null,
        },
      }).catch(() => {});
    }

    return ApiResponse.success(res, null, 'Settings saved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin-only: Check Email Service configuration status & real EmailLog delivery stats.
 * Never exposes any secret API key.
 */
export const getEmailStatus = async (req, res, next) => {
  try {
    const isConfigured = isEmailProviderConfigured();
    const provider = isConfigured ? getActiveEmailProvider() : 'not_configured';
    const emailFrom = process.env.EMAIL_FROM || 'NJS Property Group <info@njspropertygroup.com>';
    const enquiryInbox = process.env.ENQUIRY_NOTIFICATION_EMAIL || 'info@njspropertygroup.com';

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const successStatuses = ['SENT', 'DELIVERED', 'OPENED', 'CLICKED'];
    const failedStatuses = ['FAILED', 'BOUNCED', 'COMPLAINED'];

    const [lastSuccessful, sentLast7Days, failedLast7Days, totalEmails] = await Promise.all([
      prisma.emailLog.findFirst({
        where: { status: { in: successStatuses } },
        orderBy: { sentAt: 'desc' },
        select: { sentAt: true, recipientEmail: true, provider: true },
      }),
      prisma.emailLog.count({
        where: {
          sentAt: { gte: sevenDaysAgo },
          status: { in: successStatuses },
        },
      }),
      prisma.emailLog.count({
        where: {
          sentAt: { gte: sevenDaysAgo },
          status: { in: failedStatuses },
        },
      }),
      prisma.emailLog.count(),
    ]);

    const logoCheck = await getLogoReachabilityStatus();

    return ApiResponse.success(
      res,
      {
        isConfigured,
        provider,
        emailFrom,
        enquiryInbox,
        lastSuccessfulSendAt: lastSuccessful?.sentAt || null,
        sentLast7Days,
        failedLast7Days,
        totalEmails,
        logoReachable: Boolean(logoCheck?.reachable),
        logoUrl: logoCheck?.url || null,
        logoStatus: logoCheck?.status ?? null,
        logoCheckedAt: logoCheck?.checkedAt || null,
      },
      'Email provider status retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Admin-only: Dispatch a real test email through the configured environment provider (Resend/SMTP).
 * Returns the real provider result or error; never fakes success.
 */
export const sendTestEmail = async (req, res, next) => {
  try {
    const to = String(req.body?.to || '').trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      throw ApiError.badRequest('A valid recipient email address is required.');
    }

    const from = process.env.EMAIL_FROM || 'NJS Property Group <info@njspropertygroup.com>';
    const ukTime = new Date().toLocaleString('en-GB', { timeZone: 'Europe/London' });
    const result = await sendViaProvider({
      from,
      to,
      subject: '[Test Email] NJS Property Group Email Delivery Check',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
          ${buildEmailHeader('NJS PROPERTY GROUP — EMAIL DELIVERY CHECK', 'Transactional Email & Logo Verification')}
          <div style="padding: 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
            <p>This is a real test email from <strong>NJS Property Group</strong>.</p>
            <p>Sent at: ${ukTime} (UK time)</p>
          </div>
          ${buildEmailFooter()}
        </div>
      `,
      templateKey: 'ADMIN_TEST_EMAIL',
      recipientRole: 'ADMIN',
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error || 'Email provider failed to send test email.',
        data: result,
      });
    }

    return ApiResponse.success(res, result, `Test email sent to ${to}`);
  } catch (error) {
    next(error);
  }
};

export const purgeTestData = async (req, res, next) => {
  try {
    const preservedEmails = ['njsadmin@gmail.com', 'njssurveyor@gmail.com'];

    // Cascade clean all test transactions & activity
    await prisma.notification.deleteMany({});
    await prisma.customerReview.deleteMany({});
    await prisma.supportTicket.deleteMany({});
    await prisma.callLog.deleteMany({});
    await prisma.complaintLog.deleteMany({});
    await prisma.quote.deleteMany({});
    await prisma.term.deleteMany({});
    await prisma.invoice.deleteMany({});
    await prisma.message.deleteMany({});
    await prisma.auditLog.deleteMany({});
    await prisma.job.deleteMany({});
    await prisma.lead.deleteMany({});

    // Delete all customer users except primary admin and primary surveyor
    const deletedUsers = await prisma.user.deleteMany({
      where: {
        email: { notIn: preservedEmails },
      },
    });

    // Reset surveyor profile active workload to 0
    await prisma.surveyorProfile.updateMany({
      data: { activeLoad: 0 },
    });

    return ApiResponse.success(
      res,
      {
        deletedUsersCount: deletedUsers.count,
        remainingLeads: 0,
        remainingJobs: 0,
        preservedUsers: preservedEmails,
      },
      'Database cleaned successfully: exactly 0 leads, 0 jobs, 1 admin and 1 surveyor preserved'
    );
  } catch (error) {
    next(error);
  }
};

