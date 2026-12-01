"use client";

import emailjs from "@emailjs/browser";

/**
 * Client-only EmailJS wrapper. Import from client components only.
 * Set the NEXT_PUBLIC_EMAILJS_* values in .env.local (see .env.example).
 */
export async function sendEmail(params: Record<string, string>): Promise<void> {
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    throw new Error("EmailJS is not configured. Set NEXT_PUBLIC_EMAILJS_* in .env.local.");
  }

  await emailjs.send(serviceId, templateId, params, { publicKey });
}
