import { prisma } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { validateTrustpilotUrl } from '../services/trustpilotService.js';
import { getCompanyConfig } from '../config/companyConfig.js';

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
      settingsObject[s.key] = s.value;
    }

    return ApiResponse.success(res, { settings: settingsObject, raw: settings });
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
 * Admin-only: Check Email Service configuration status
 * Returns whether provider is active and sender address, never exposing the secret key
 */
export const getEmailStatus = async (req, res, next) => {
  try {
    const key = (process.env.RESEND_API_KEY || '').trim();
    const isConfigured = Boolean(key && key.startsWith('re_') && key.length >= 12);
    const emailFrom = process.env.EMAIL_FROM || 'NJS Property Group <info@njspropertygroup.com>';
    const enquiryInbox = process.env.ENQUIRY_NOTIFICATION_EMAIL || 'info@njspropertygroup.com';

    return ApiResponse.success(
      res,
      {
        isConfigured,
        provider: isConfigured ? 'resend' : 'not_configured',
        emailFrom,
        enquiryInbox,
      },
      'Email provider status retrieved successfully'
    );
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

