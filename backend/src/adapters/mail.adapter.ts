import nodemailer from 'nodemailer';
import { env } from '../config/env';

export interface SendMailPayload {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface SendMailResult {
  delivered: boolean;
  provider: 'SMTP' | 'CONSOLE_FALLBACK';
}

export function isSmtpConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

export async function sendMailAdapter(payload: SendMailPayload): Promise<SendMailResult> {
  if (!isSmtpConfigured()) {
    console.info(
      `📧 [MAIL FALLBACK] To: ${payload.to} | Subject: ${payload.subject} | Body: ${payload.text}`
    );
    return { delivered: false, provider: 'CONSOLE_FALLBACK' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html ?? `<p>${payload.text}</p>`
    });

    return { delivered: true, provider: 'SMTP' };
  } catch (err) {
    console.warn('⚠️ SMTP send failed, falling back to console log:', err);
    return { delivered: false, provider: 'CONSOLE_FALLBACK' };
  }
}
