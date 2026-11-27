import { Resend } from 'resend';
import nodemailer from 'nodemailer';

/**
 * Email Provider Abstraction (Resend or SMTP via env vars).
 * Allows switching to client SMTP without code changes:
 *   EMAIL_PROVIDER=smtp (or auto-detected if SMTP_HOST is set and EMAIL_PROVIDER !== 'resend')
 *   SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM
 *   RESEND_API_KEY, EMAIL_FROM
 */
export const getActiveEmailProvider = () => {
  const explicit = (process.env.EMAIL_PROVIDER || '').toLowerCase().trim();
  if (explicit === 'smtp') return 'smtp';
  if (explicit === 'resend') return 'resend';
  if (process.env.SMTP_HOST) return 'smtp';
  return 'resend';
};

export const isEmailProviderConfigured = () => {
  const provider = getActiveEmailProvider();
  if (provider === 'smtp') {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  }
  const key = (process.env.RESEND_API_KEY || '').trim();
  return Boolean(key && key.startsWith('re_') && key.length >= 12);
};

export const sendViaProvider = async ({ from, to, subject, html, replyTo, attachments }) => {
  const provider = getActiveEmailProvider();
  const recipients = Array.isArray(to) ? to : [to];

  if (provider === 'smtp') {
    if (!process.env.SMTP_HOST) {
      return { success: false, provider: 'smtp', error: 'SMTP_HOST is not configured', messageId: null };
    }
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
        : undefined,
    });
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || from,
      to: recipients.join(', '),
      subject,
      html,
      replyTo,
      attachments,
    });
    return { success: true, provider: 'smtp', messageId: info?.messageId || null, error: null };
  }

  const key = (process.env.RESEND_API_KEY || '').trim();
  if (!key || !key.startsWith('re_') || key.length < 12) {
    return { success: false, provider: 'not_configured', error: 'RESEND_API_KEY missing or invalid', messageId: null };
  }
  const resend = new Resend(key);
  const res = await resend.emails.send({
    from,
    to: recipients,
    subject,
    html,
    reply_to: replyTo,
    attachments,
  });
  if (res?.error) {
    return { success: false, provider: 'resend', error: res.error.message || JSON.stringify(res.error), messageId: null };
  }
  return { success: true, provider: 'resend', messageId: res?.data?.id || null, error: null };
};
