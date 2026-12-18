import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/environment';

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

export interface EnquiryEmailPayload {
  customerName: string;
  phone: string;
  email?: string;
  enquiryType: string;
  message: string;
}

export async function sendEnquiryNotification(
  payload: EnquiryEmailPayload
): Promise<void> {
  const transporter = getTransporter();
  if (!transporter) return;

  const recipient = env.ENQUIRY_NOTIFY_EMAIL || env.SMTP_USER;
  const from = env.SMTP_FROM || env.SMTP_USER;

  try {
    await transporter.sendMail({
      from: `"T.S Power Tools Website" <${from}>`,
      to: recipient,
      subject: `New Customer Enquiry: ${payload.enquiryType}`,
      text: [
        `Customer Name: ${payload.customerName}`,
        `Phone: ${payload.phone}`,
        `Email: ${payload.email || 'Not provided'}`,
        `Product / Service: ${payload.enquiryType}`,
        '',
        'Message:',
        payload.message,
      ].join('\n'),
    });
  } catch (error) {
    // Email failure must never block saving the customer enquiry in MongoDB
    console.warn(
      '[Mailer] Failed to send enquiry email notification:',
      error instanceof Error ? error.message : 'Unknown SMTP error'
    );
  }
}
