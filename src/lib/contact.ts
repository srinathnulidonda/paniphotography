// src/lib/contact.ts
import { CONTACT } from "@/config/site";

interface MessageInput {
  name: string;
  email: string;
  need: string;
  message: string;
}

export const LIMITS = { name: 80, email: 120, message: 1500 } as const;

const MAIL_LIMIT = 1900;
const CONTROL_CHARS = /[^\P{Cc}\n\r\t]/gu;
const BIDI_CHARS = /[\u202A-\u202E\u2066-\u2069]/g;
const LONE_SURROGATES = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const clean = (value: string, max: number, multiline = false): string => {
  const base = value
    .replace(CONTROL_CHARS, "")
    .replace(BIDI_CHARS, "")
    .replace(LONE_SURROGATES, "\uFFFD");
  const text = multiline
    ? base.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n")
    : base.replace(/\s+/g, " ");
  return Array.from(text.trim()).slice(0, max).join("").trim();
};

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

export function mailtoFor(subject: string, text: string): { href: string; trimmed: boolean } {
  let chars = Array.from(text);
  let href = emailHref(subject, text);
  if (href.length <= MAIL_LIMIT) return { href, trimmed: false };
  while (chars.length > 1 && href.length > MAIL_LIMIT) {
    chars = chars.slice(0, Math.max(1, Math.floor(chars.length * 0.9)));
    href = emailHref(subject, `${chars.join("")}…`);
  }
  return { href, trimmed: true };
}

export const whatsappHref = (text: string) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

export const whatsappDisplay = () => {
  const n = CONTACT.whatsapp;
  return n.length === 12 ? `+${n.slice(0, 2)} ${n.slice(2, 7)} ${n.slice(7)}` : `+${n}`;
};

export const instagramHref = () => `https://instagram.com/${CONTACT.instagram}`;