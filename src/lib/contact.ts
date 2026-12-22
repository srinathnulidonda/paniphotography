// src/lib/contact.ts
import { CONTACT } from "@/config/site";

interface MessageInput {
  name: string;
  email: string;
  need: string;
  message: string;
}

export const LIMITS = { name: 80, email: 120, message: 1500 } as const;

const CONTROL_CHARS = /[^\P{Cc}\n\r\t]/gu;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const clean = (value: string, max: number): string =>
  value.replace(CONTROL_CHARS, "").trim().slice(0, max);

export const isEmail = (value: string): boolean =>
  value.length <= LIMITS.email && EMAIL_PATTERN.test(value);

export function buildMessage({ name, email, need, message }: MessageInput): string {
  return (
    `Hi, I’m ${name}.\n\nI’m looking for: ${need}\n\n${message}` +
    (email ? `\n\nReply to: ${email}` : "")
  );
}

export const emailHref = (subject?: string, body?: string) => {
  if (!subject && !body) return `mailto:${CONTACT.email}`;
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject ?? "")}&body=${encodeURIComponent(body ?? "")}`;
};

export const whatsappHref = (text: string) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

export const instagramHref = () => `https://instagram.com/${CONTACT.instagram}`;