import { env } from '../../config/env.js';
import type { EmailProvider } from './email-provider.interface.js';
import { fakeEmailProvider } from './fake-email.provider.js';
import { smtpEmailProvider } from './smtp-email.provider.js';

export function getEmailProvider(): EmailProvider {
  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    return smtpEmailProvider;
  }
  return fakeEmailProvider;
}
