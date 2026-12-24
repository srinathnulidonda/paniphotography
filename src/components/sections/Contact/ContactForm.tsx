// src/components/sections/Contact/ContactForm.tsx
"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button/Button";
import ChipGroup from "@/components/ui/ChipGroup/ChipGroup";
import SendButton from "@/components/ui/SendButton/SendButton";
import Toast from "@/components/ui/Toast/Toast";
import { CONTACT, shootTypes } from "@/config/site";
import {
  buildMessage,
  clean,
  emailHref,
  isEmail,
  LIMITS,
  mailtoFor,
  whatsappHref,
} from "@/lib/contact";
import styles from "./Contact.module.css";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
type Tone = "info" | "success" | "error";

const ORDER: Field[] = ["name", "email", "message"];
const EMAIL_ERROR = "That email address looks incorrect.";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [need, setNeed] = useState(shootTypes[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [toast, setToast] = useState<{ text: string; visible: boolean; tone: Tone }>({
    text: "",
    visible: false,
    tone: "info",
  });
  const [sending, setSending] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const sendTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(sendTimer.current);
    },
    [],
  );

  const showToast = (text: string, tone: Tone = "info", ms = 3600) => {
    setToast({ text, visible: true, tone });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast((t) => ({ ...t, visible: false })), ms);
  };

  const clearError = (field: Field) =>
    setErrors((c) => (c[field] ? { ...c, [field]: undefined } : c));

  const focusField = (field: Field) =>
    (field === "name" ? nameRef : field === "email" ? emailRef : messageRef).current?.focus();

  const compose = (): string | null => {
    const n = clean(name, LIMITS.name);
    const e = clean(email, LIMITS.email);
    const m = clean(message, LIMITS.message, true);
    const next: Errors = {};
    if (!n) next.name = "Please add your name.";
    if (e && !isEmail(e)) next.email = EMAIL_ERROR;
    if (!m) next.message = "Please add a message.";
    setErrors(next);
    const first = ORDER.find((f) => next[f]);
    if (first) {
      focusField(first);
      return null;
    }
    return buildMessage({ name: n, email: e, need, message: m });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const text = compose();
    if (!text) return;
    const subject = need === "Something else" ? "Photography enquiry" : `${need} shoot enquiry`;
    const { href, trimmed } = mailtoFor(subject, text);
    setSending(true);
    window.location.href = href;
    if (trimmed) {
      showToast(
        "Your message was shortened to fit your email app. Use WhatsApp to send it in full.",
        "info",
        6000,
      );
    } else {
      showToast(
        `Opening your email app. Nothing happened? Write to ${CONTACT.email}.`,
        "success",
        6000,
      );
    }
    window.clearTimeout(sendTimer.current);
    sendTimer.current = window.setTimeout(() => setSending(false), 2200);
  };

  const onWhatsApp = () => {
    const text = compose();
    if (!text) return;
    window.open(whatsappHref(text), "_blank", "noopener,noreferrer");
    showToast("Opening WhatsApp…", "success");
  };

  const onEmailBlur = () => {
    const value = clean(email, LIMITS.email);
    if (value && !isEmail(value)) setErrors((c) => ({ ...c, email: EMAIL_ERROR }));
  };

  return (
    <>
      <form
        className={styles.card}
        onSubmit={onSubmit}
        noValidate
        aria-labelledby="contact-form-title"
        data-reveal
      >
        <h3 id="contact-form-title">Send a message</h3>
        <p className={styles.hint}>
          Your email app or WhatsApp opens with the message ready to send. Nothing opens? Write to{" "}
          <a href={emailHref()}>{CONTACT.email}</a>.
        </p>
        <div className={styles.row2}>
          <div className={styles.group}>
            <div className={styles.field}>
              <input
                id="fName"
                ref={nameRef}
                placeholder=" "
                autoComplete="name"
                maxLength={LIMITS.name}
                required
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "fName-err" : undefined}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearError("name");
                }}
              />
              <label htmlFor="fName">Your name</label>
            </div>
            {errors.name && (
              <p id="fName-err" className={styles.err}>
                {errors.name}
              </p>
            )}
          </div>
          <div className={styles.group}>
            <div className={styles.field}>
              <input
                id="fMail"
                ref={emailRef}
                type="email"
                inputMode="email"
                autoCapitalize="off"
                spellCheck={false}
                placeholder=" "
                autoComplete="email"
                maxLength={LIMITS.email}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "fMail-err" : undefined}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
                }}
                onBlur={onEmailBlur}
              />
              <label htmlFor="fMail">Email (optional)</label>
            </div>
            {errors.email && (
              <p id="fMail-err" className={styles.err}>
                {errors.email}
              </p>
            )}
          </div>
        </div>
        <p className={styles.groupLabel}>What do you need?</p>
        <ChipGroup options={shootTypes} value={need} onChange={setNeed} label="Type of shoot" />
        <div className={styles.group}>
          <div className={styles.field}>
            <textarea
              id="fMsg"
              ref={messageRef}
              placeholder=" "
              maxLength={LIMITS.message}
              required
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={errors.message ? "fMsg-err" : undefined}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearError("message");
              }}
            />
            <label htmlFor="fMsg">Your message</label>
          </div>
          <div className={styles.meta}>
            {errors.message && (
              <p id="fMsg-err" className={styles.err}>
                {errors.message}
              </p>
            )}
            <span className={styles.count} aria-hidden="true">
              {message.length}/{LIMITS.message}
            </span>
          </div>
        </div>
        <div className={styles.actionsTwo}>
          <SendButton busy={sending}>Send by email</SendButton>
          <Button variant="secondary" size="large" fullWidth onClick={onWhatsApp}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 12a8 8 0 01-11.8 7L4 20l1.1-4A8 8 0 1120 12z" />
            </svg>
            Send on WhatsApp
          </Button>
        </div>
      </form>
      <Toast text={toast.text} visible={toast.visible} tone={toast.tone} />
    </>
  );
}