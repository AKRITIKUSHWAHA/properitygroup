import { prisma } from './db.js';

/**
 * Single source of truth for NJS Property Group company details on the backend.
 * Reads from `system_settings` and environment variables; avoids fabricated RICS/VAT/phone values.
 */
export const DEFAULT_COMPANY_CONFIG = {
  companyName: 'NJS Property Group',
  legalName: 'NJS Property Group Ltd',
  companyNumber: '14367377',
  telephone: process.env.COMPANY_PHONE || '03333052777',
  telephoneDisplay: process.env.COMPANY_PHONE_DISPLAY || '0333 305 2777',
  email: process.env.COMPANY_EMAIL || 'info@njspropertygroup.com',
  addressLine1: process.env.COMPANY_ADDRESS_LINE1 || 'Belmont House',
  addressCity: process.env.COMPANY_ADDRESS_CITY || 'Uxbridge',
  addressPostcode: process.env.COMPANY_ADDRESS_POSTCODE || 'UB8 1QS',
  // TODO(client): Confirm official RICS Firm Registration Number before adding here
  ricsFirmNumber: process.env.RICS_FIRM_NUMBER || '',
  // TODO(client): Confirm VAT registration status & VAT number
  vatNumber: process.env.VAT_NUMBER || '',
  trustpilotUrl: 'https://www.trustpilot.com/review/njspropertygroup.com',
};

export async function getCompanyConfig() {
  try {
    const rows = await prisma.systemSetting.findMany({
      where: {
        settingKey: {
          in: [
            'practice_name',
            'operations_email',
            'email_from',
            'company_phone',
            'company_address',
            'rics_firm_number',
            'vat_number',
            'footer_text',
          ],
        },
      },
    });
    const map = {};
    for (const r of rows) {
      if (r.settingValue) map[r.settingKey] = r.settingValue;
    }
    return {
      ...DEFAULT_COMPANY_CONFIG,
      companyName: map.practice_name || DEFAULT_COMPANY_CONFIG.companyName,
      email: map.operations_email || map.email_from || DEFAULT_COMPANY_CONFIG.email,
      telephoneDisplay: map.company_phone || DEFAULT_COMPANY_CONFIG.telephoneDisplay,
      telephone: (map.company_phone || DEFAULT_COMPANY_CONFIG.telephone).replace(/\s+/g, ''),
      ricsFirmNumber: map.rics_firm_number || DEFAULT_COMPANY_CONFIG.ricsFirmNumber,
      vatNumber: map.vat_number || DEFAULT_COMPANY_CONFIG.vatNumber,
      footerText: map.footer_text || '',
    };
  } catch {
    return DEFAULT_COMPANY_CONFIG;
  }
}
