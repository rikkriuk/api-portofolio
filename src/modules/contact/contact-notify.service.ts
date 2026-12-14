import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { Resend } from 'resend';

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

@Injectable()
export class ContactNotifyService {
  private readonly logger = new Logger(ContactNotifyService.name);
  private readonly resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;
  private readonly smtpTransport = process.env.SMTP_HOST
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
            }
          : undefined,
      })
    : null;

  async notifyNewInquiry(payload: {
    name: string;
    email: string;
    description: string | null;
  }) {
    const tasks: Promise<void>[] = [
      this.sendEmailAlert(payload),
      this.sendTelegramAlert(payload),
    ];
    await Promise.allSettled(tasks);
  }

  private async sendEmailAlert(payload: {
    name: string;
    email: string;
    description: string | null;
  }) {
    const recipient = process.env.CONTACT_NOTIFY_TO;
    if (!recipient) return;

    const from = process.env.MAIL_FROM ?? 'portfolio@rikkriuk.dev';
    const subject = `[Portofolio] Pesan Baru dari ${payload.name}`;
    const html = `
      <p><strong>Nama:</strong> ${escapeHtml(payload.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
      <p><strong>Pesan:</strong></p>
      <p>${escapeHtml(payload.description ?? '(Tanpa detail tambahan)')}</p>
    `;

    try {
      if (this.resend) {
        const { error } = await this.resend.emails.send({
          from,
          to: recipient,
          replyTo: payload.email,
          subject,
          html,
        });
        if (error) {
          throw new Error(JSON.stringify(error));
        }
        return;
      }

      if (this.smtpTransport) {
        await this.smtpTransport.sendMail({
          from,
          to: recipient,
          replyTo: payload.email,
          subject,
          html,
        });
        return;
      }

      this.logger.log(
        `[CONTACT MAIL LOG] To=${recipient} | From=${payload.name} <${payload.email}>`,
      );
    } catch (error) {
      this.logger.warn(
        `Failed to send contact email alert: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  private async sendTelegramAlert(payload: {
    name: string;
    email: string;
    description: string | null;
  }) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) return;

    const text = [
      'Pesan Baru Portofolio',
      `Nama: ${payload.name}`,
      `Email: ${payload.email}`,
      `Pesan: ${payload.description || '-'}`,
    ].join('\n');

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text }),
        },
      );
      if (!response.ok) {
        throw new Error(`Telegram responded with ${response.status}`);
      }
    } catch (error) {
      this.logger.warn(
        `Failed to send Telegram alert: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
