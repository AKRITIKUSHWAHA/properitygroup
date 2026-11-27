import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';
import { prisma } from '../config/db.js';
import {
  STORAGE_ROOT,
  buildDocumentDownloadUrl,
  ensureDir,
  toRelativeStoragePath,
} from '../utils/fileStorage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATES_DIR = path.resolve(__dirname, '../templates/terms');

export const TERMS_TEMPLATE_CATALOG = [
  {
    templateId: 'terms_l2_l3_nov_2024',
    version: '2024-11',
    title: 'RICS Level 2 / Level 3 Survey Terms of Engagement',
    file: 'terms_l2_l3_nov_2024.md',
  },
  {
    templateId: 'level_2_with_valuation',
    version: '2026-11',
    title: 'RICS Level 2 Home Survey with Valuation Terms of Engagement',
    file: 'level_2_with_valuation.md',
  },
  {
    templateId: 'level_2_and_valuation_07',
    version: '2026-11',
    title: 'RICS Level 2 and Valuation Terms (07)',
    file: 'level_2_and_valuation_07.md',
  },
  {
    templateId: 'level_3_with_valuation',
    version: '2026-11',
    title: 'RICS Level 3 Building Survey with Valuation Terms of Engagement',
    file: 'level_3_with_valuation.md',
  },
  {
    templateId: 'rics_standard_valuation',
    version: '2026-11',
    title: 'RICS Standard Valuation Terms and Conditions',
    file: 'rics_standard_valuation.md',
  },
  {
    templateId: 'damp_and_timber',
    version: '2026-11',
    title: 'Damp and Timber Survey Terms and Conditions',
    file: 'damp_and_timber.md',
  },
  {
    templateId: 'defect_report',
    version: '2026-11',
    title: 'Specific Defect Report Terms of Engagement',
    file: 'defect_report.md',
  },
  {
    templateId: 'cpr_part_35_expert_witness',
    version: '2026-11',
    title: 'CPR Part 35 Expert Witness Mandate & Terms',
    file: 'cpr_part_35_expert_witness.md',
  },
];

export const resolveTermsTemplate = (serviceType = '', explicitTemplateId = null) => {
  if (explicitTemplateId) {
    const exact = TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === explicitTemplateId);
    if (exact) return exact;
  }

  const lower = String(serviceType || '').toLowerCase();
  if (lower.includes('expert') || lower.includes('part 35') || lower.includes('cpr')) {
    return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'cpr_part_35_expert_witness');
  }
  if (lower.includes('damp') || lower.includes('timber')) {
    return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'damp_and_timber');
  }
  if (lower.includes('defect') || lower.includes('snagging')) {
    return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'defect_report');
  }
  if (lower.includes('level 3') || lower.includes('building survey')) {
    if (lower.includes('valuation')) {
      return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'level_3_with_valuation');
    }
    return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'terms_l2_l3_nov_2024');
  }
  if (lower.includes('level 2') || lower.includes('homebuyer')) {
    if (lower.includes('valuation')) {
      return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'level_2_with_valuation');
    }
    return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'terms_l2_l3_nov_2024');
  }
  if (lower.includes('valuation') || lower.includes('red book')) {
    return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'rics_standard_valuation');
  }
  return TERMS_TEMPLATE_CATALOG.find((t) => t.templateId === 'terms_l2_l3_nov_2024');
};

export const renderTermsFromTemplate = async ({
  serviceType = '',
  templateId = null,
  job = {},
  quote = null,
  surveyorName = null,
} = {}) => {
  const tmpl = resolveTermsTemplate(serviceType || job?.serviceType, templateId);
  const filePath = path.join(TEMPLATES_DIR, tmpl.file);
  const rawBody = fs.readFileSync(filePath, 'utf8');

  let settingsMap = {};
  try {
    const settings = await prisma.systemSetting.findMany({
      where: { key: { in: ['company_phone', 'vat_number', 'operations_email'] } },
    });
    settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  } catch {
    settingsMap = {};
  }

  const clientName = job?.clientName || 'Client';
  const clientEmail = job?.clientEmail || '';
  const clientPhone = job?.clientPhone || 'On file';
  const propertyAddress = [job?.propertyAddress, job?.postcode].filter(Boolean).join(', ') || 'Subject Property';
  const jobRef = job?.reference || 'NJS-PENDING';
  const resolvedService = serviceType || job?.serviceType || tmpl.title;
  const resolvedSurveyor = surveyorName || job?.surveyor?.name || 'Assigned Chartered Surveyor';
  const totalAmount = quote?.totalAmount ?? job?.quotes?.[0]?.totalAmount ?? null;
  const feeDisplay = totalAmount !== null && totalAmount !== undefined ? `£${Number(totalAmount).toFixed(2)}` : 'As per issued quotation';
  const companyPhone = settingsMap.company_phone || process.env.COMPANY_PHONE || 'See NJS Portal';
  const vatNumber = settingsMap.vat_number || process.env.VAT_NUMBER || 'N/A (Subject to verification)';

  let body = rawBody
    .replace(/\[\[t\|[^\]]*id:customer_name[^\]]*\]\]/gi, clientName)
    .replace(/\[\[t\|[^\]]*id:second_customer_name[^\]]*\]\]/gi, '')
    .replace(/\[\[t\|[^\]]*id:correspondence_address[^\]]*\]\]/gi, propertyAddress)
    .replace(/\[\[t\|[^\]]*id:customer_number[^\]]*\]\]/gi, clientPhone)
    .replace(/\[\[t\|[^\]]*id:customer_email[^\]]*\]\]/gi, clientEmail)
    .replace(/\[\[t\|[^\]]*id:total_quote[^\]]*\]\]/gi, feeDisplay)
    .replace(/\[\[t\|[^\]]*\]\]/gi, '');

  const vars = {
    CLIENT_NAME: clientName,
    CLIENT_EMAIL: clientEmail,
    CLIENT_PHONE: clientPhone,
    PROPERTY_ADDRESS: propertyAddress,
    JOB_REFERENCE: jobRef,
    SERVICE_TYPE: resolvedService,
    SURVEYOR_NAME: resolvedSurveyor,
    FEE_TOTAL: feeDisplay,
    COMPANY_PHONE: companyPhone,
    VAT_NUMBER: vatNumber,
    TEMPLATE_ID: tmpl.templateId,
    TEMPLATE_VERSION: tmpl.version,
  };

  body = body.replace(/\{\{\s*([A-Z0-9_]+)\s*\}\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : 'N/A'
  );

  const particularsHeader = [
    '====================================================================',
    `SURVEY ENGAGEMENT PARTICULARS (Ref: ${jobRef})`,
    `Template: ${tmpl.title} (${tmpl.templateId} v${tmpl.version})`,
    `Client: ${clientName}${clientEmail ? ` <${clientEmail}>` : ''}`,
    `Property: ${propertyAddress}`,
    `Service: ${resolvedService}`,
    `Agreed Fee: ${feeDisplay}`,
    `Assigned Surveyor: ${resolvedSurveyor}`,
    `Company Contact: ${companyPhone} | VAT: ${vatNumber}`,
    '====================================================================',
    '',
  ].join('\n');

  const renderedContent = `${particularsHeader}${body.trim()}\n`;

  return {
    templateId: tmpl.templateId,
    templateVersion: tmpl.version,
    documentTitle: tmpl.title,
    renderedContent,
  };
};

export const generateAndStoreSignedTermsPdf = async ({ term, job, uploadedById = null }) => {
  const docsDir = path.join(STORAGE_ROOT, 'documents');
  ensureDir(docsDir);

  const filename = `${crypto.randomUUID()}.pdf`;
  const absPath = path.join(docsDir, filename);

  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(absPath);
    stream.on('finish', resolve);
    stream.on('error', reject);
    doc.on('error', reject);

    doc.pipe(stream);

    doc.fontSize(15).font('Helvetica-Bold').text('NJS PROPERTY GROUP LTD — SIGNED TERMS OF ENGAGEMENT');
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica');
    doc.text(`Agreement Ref: ${term.reference}`);
    doc.text(`Job Ref: ${job?.reference || term.jobId}`);
    doc.text(`Property: ${job?.propertyAddress || 'Subject Property'}`);
    doc.text(`Client: ${term.clientName} (${term.clientEmail})`);
    if (term.templateId) {
      doc.text(`Template: ${term.templateId} (v${term.templateVersion || '1'})`);
    }
    doc.moveDown(0.75);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.75);

    doc.fontSize(9).font('Helvetica').text(String(term.content || ''), {
      align: 'left',
      lineGap: 2,
    });

    doc.addPage();
    doc.fontSize(13).font('Helvetica-Bold').text('ELECTRONIC EXECUTION & AUDIT RECORD');
    doc.moveDown(0.6);
    doc.fontSize(10).font('Helvetica');
    doc.text(`Signed By: ${term.clientName}`);
    doc.text(`Signed At (UTC): ${term.signedAt ? new Date(term.signedAt).toISOString() : new Date().toISOString()}`);
    doc.text(`Signer IP: ${term.signerIp || 'Recorded'}`);
    doc.text(`User Agent: ${term.signerUserAgent || 'Recorded'}`);
    doc.text(`Content/Audit Hash (SHA-256): ${term.tamperAuditHash || 'Recorded'}`);
    doc.moveDown(0.8);

    const sig = String(term.signatureData || '');
    if (sig.startsWith('data:image/') && sig.includes('base64,')) {
      try {
        const b64 = sig.split('base64,')[1];
        const imgBuf = Buffer.from(b64, 'base64');
        doc.text('Digital Signature:');
        doc.moveDown(0.3);
        doc.image(imgBuf, { fit: [240, 80] });
      } catch {
        doc.text(`Digital Signature: ${term.clientName} (Electronic Signature)`);
      }
    } else {
      doc.font('Helvetica-Bold').text(`Digital Signature: ${sig || term.clientName}`);
    }

    doc.end();
  });

  const stat = fs.statSync(absPath);
  const existingCount = await prisma.document.count({
    where: { jobId: term.jobId, type: 'SIGNED_TERMS' },
  });

  const createdDoc = await prisma.document.create({
    data: {
      jobId: term.jobId,
      type: 'SIGNED_TERMS',
      storagePath: toRelativeStoragePath(absPath),
      originalName: `Signed_Terms_${job?.reference || term.reference}.pdf`,
      mime: 'application/pdf',
      size: stat.size,
      uploadedById: uploadedById || null,
      visibleToCustomer: true,
      version: existingCount + 1,
    },
  });

  return {
    document: createdDoc,
    downloadUrl: buildDocumentDownloadUrl(createdDoc.id),
  };
};
