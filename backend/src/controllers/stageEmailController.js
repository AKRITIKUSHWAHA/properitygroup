import fs from 'fs';
import path from 'path';
import { prisma } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import {
  ATTACHMENTS_BASE_DIR,
  ensureStageTemplatesSeeded,
  renderTemplateStrict,
} from '../services/twoStageEmailService.js';
import { getResend } from '../services/emailService.js';

const SERVICE_SLUGS = ['level-2', 'level-3', 'valuation', 'damp', 'snagging', 'general'];

export const listStageTemplates = async (req, res, next) => {
  try {
    const templates = await ensureStageTemplatesSeeded();
    return ApiResponse.success(res, { templates });
  } catch (err) {
    return next(err);
  }
};

export const updateStageTemplate = async (req, res, next) => {
  try {
    const { stageKey } = req.params;
    const { subject, bodyHtml, enabled } = req.body || {};
    await ensureStageTemplatesSeeded();

    const existing = await prisma.emailTemplate.findUnique({ where: { stageKey } });
    if (!existing) throw ApiError.notFound(`Template ${stageKey} not found`);

    const updated = await prisma.emailTemplate.update({
      where: { stageKey },
      data: {
        ...(subject !== undefined ? { subject: String(subject).trim() } : {}),
        ...(bodyHtml !== undefined ? { bodyHtml: String(bodyHtml) } : {}),
        ...(enabled !== undefined ? { enabled: Boolean(enabled) } : {}),
        updatedById: req.user.id,
      },
    });
    return ApiResponse.success(res, { template: updated }, 'Email template updated');
  } catch (err) {
    return next(err);
  }
};

export const testSendStageTemplate = async (req, res, next) => {
  try {
    const { stageKey } = req.params;
    await ensureStageTemplatesSeeded();
    const tpl = await prisma.emailTemplate.findUnique({ where: { stageKey } });
    if (!tpl) throw ApiError.notFound(`Template ${stageKey} not found`);

    const sampleVars = {
      customerName: req.user.name || 'Test Client',
      propertyAddress: '10 High Street, Ealing, W5 2AA',
      service: 'RICS Level 2 Home Survey',
      fee: '£660.00',
      link: 'https://njspropertygroup.com/customer/my-quotations',
      ...(req.body?.vars || {}),
    };

    // Unresolved variables must block sending
    const renderedSubject = renderTemplateStrict(tpl.subject, sampleVars);
    const renderedBody = renderTemplateStrict(tpl.bodyHtml, sampleVars);

    const resend = getResend();
    let dispatched = false;
    if (resend) {
      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'NJS Property Group <info@njspropertygroup.com>',
        to: [req.user.email],
        subject: `[TEST] ${renderedSubject}`,
        html: renderedBody,
      });
      dispatched = true;
    }

    return ApiResponse.success(res, {
      to: req.user.email,
      subject: renderedSubject,
      html: renderedBody,
      dispatched,
    });
  } catch (err) {
    return next(err);
  }
};

export const listStageAttachments = async (req, res, next) => {
  try {
    const result = SERVICE_SLUGS.map((slug) => {
      const dir = path.join(ATTACHMENTS_BASE_DIR, slug);
      const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.pdf')) : [];
      return { slug, files };
    });
    return ApiResponse.success(res, { services: result });
  } catch (err) {
    return next(err);
  }
};

export const uploadStageAttachment = async (req, res, next) => {
  try {
    const { serviceSlug } = req.params;
    if (!SERVICE_SLUGS.includes(serviceSlug)) {
      throw ApiError.badRequest(`Invalid service slug. Allowed: ${SERVICE_SLUGS.join(', ')}`);
    }
    if (!req.file || !req.file.buffer) {
      throw ApiError.badRequest('PDF file is required');
    }
    // Magic-byte PDF check (%PDF-)
    const header = req.file.buffer.subarray(0, 5).toString('utf8');
    if (header !== '%PDF-') {
      throw ApiError.badRequest('Only valid PDF files (%PDF-) are permitted');
    }

    const dir = path.join(ATTACHMENTS_BASE_DIR, serviceSlug);
    fs.mkdirSync(dir, { recursive: true });
    const safeName = path.basename(req.file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    const targetPath = path.join(dir, safeName.toLowerCase().endsWith('.pdf') ? safeName : `${safeName}.pdf`);
    fs.writeFileSync(targetPath, req.file.buffer);

    return ApiResponse.created(res, { serviceSlug, filename: path.basename(targetPath) }, 'Attachment uploaded');
  } catch (err) {
    return next(err);
  }
};
