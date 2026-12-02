import 'dotenv/config';

export const ENV = {
  PORT: Number(process.env.PORT || 5100),
  MONGODB_URI:
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/workers_comp_db',
  JWT_SECRET: process.env.JWT_SECRET || 'dev_fallback_change_in_env',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '12h',
  ADMIN_NAME: process.env.ADMIN_NAME || 'Administrator',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT || 465),
  SMTP_SECURE: process.env.SMTP_SECURE !== 'false',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM_NAME:
    process.env.SMTP_FROM_NAME || 'Workers Comp Doctors Near Me',
  SMTP_FROM_EMAIL: process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || '',
  NOTIFY_EMAILS: process.env.NOTIFY_EMAILS || '',
};
