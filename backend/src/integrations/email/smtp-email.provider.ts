import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';
import { AppError } from '../../errors/app-error.js';
import { ERROR_CODES } from '../../errors/error-codes.js';
import type { EmailProvider } from './email-provider.interface.js';

export const smtpEmailProvider: EmailProvider = {
  assertAvailable() {
    if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
      throw new AppError(
        503,
        ERROR_CODES.SERVICE_UNAVAILABLE,
        'SMTP invitation delivery is not configured.',
      );
    }
  },

  async sendWorkspaceInvitation({ email, token }) {
    this.assertAvailable();

    const url = new URL('/invitations/accept', env.FRONTEND_URL);
    url.hash = new URLSearchParams({ token }).toString();
    const acceptUrl = url.toString();

    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });

    const from = env.EMAIL_FROM || env.SMTP_USER!;

    await transporter.sendMail({
      from,
      to: email,
      subject: 'You are invited to join a workspace on FlowPilot AI',
      text: `You have been invited to join a workspace on FlowPilot AI.\n\nAccept your invitation here (valid for 48 hours):\n${acceptUrl}\n`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #191c1a;">
          <h2 style="margin: 0 0 12px; color: #00433d;">FlowPilot AI Workspace Invitation</h2>
          <p style="margin: 0 0 20px; line-height: 1.5; color: #404946;">
            You have been invited to collaborate in a workspace on FlowPilot AI. Click the button below to accept your invitation (valid for 48 hours).
          </p>
          <a href="${acceptUrl}" style="display: inline-block; background-color: #00433d; color: #ffffff; text-decoration: none; font-weight: 600; padding: 12px 20px; border-radius: 6px;">
            Accept Invitation
          </a>
          <p style="margin: 20px 0 0; font-size: 12px; color: #707975; word-break: break-all;">
            Or copy and paste this link into your browser:<br />${acceptUrl}
          </p>
        </div>
      `,
    });

    return {};
  },
};
