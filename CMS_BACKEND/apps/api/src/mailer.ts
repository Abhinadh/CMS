import nodemailer from 'nodemailer';
import type { Options } from 'nodemailer/lib/mailer';

const transporter = nodemailer.createTransport({
  host: process.env.MAILER_HOST,
  port: Number(process.env.MAILER_PORT || 465),
  secure: process.env.MAILER_SECURE !== 'false',
  auth: {
    user: process.env.MAILER_USER,
    pass: process.env.MAILER_PASS,
  },
});

export const sendEmail = async (emailOptions: Options, retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      return await transporter.sendMail({
        ...emailOptions,
        from:
          emailOptions.from ||
          process.env.MAILER_FROM ||
          process.env.MAILER_USER,
      });
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }

      console.warn(`Email failed. Retrying (${attempt}/${retries})...`);
    }
  }
};
