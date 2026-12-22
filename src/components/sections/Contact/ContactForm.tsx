// src/components/sections/Contact/ContactForm.tsx
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button/Button";
import ChipGroup from "@/components/ui/ChipGroup/ChipGroup";
import SendButton from "@/components/ui/SendButton/SendButton";
import Toast from "@/components/ui/Toast/Toast";
import { shootTypes } from "@/config/site";
import {
  buildMessage,
  clean,
  emailHref,
  isEmail,
  LIMITS,
  whatsappHref,
} from "@/lib/contact";
import styles from "./Contact.module.css";

type Field = "name" | "email" | "message";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [need, setNeed] = useState(shootTypes[0]);
  const [message, setMessage] = useState("");
  const [invalid, setInvalid] = useState<Field | null>(null);
  const [toast, setToast] = useState({ text: "", visible: false });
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

  const showToast = (text: string) => {
    setToast({ text, visible: true });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3200);
  };

  const clearInvalid = (field: Field) => setInvalid((c) => (c === field ? null : c));

  const fail = (field: Field, text: string, el: HTMLElement | null) => {
    setInvalid(field);
    showToast(text);
    el?.focus();
    return "";
  };

  const compose = () => {
    const n = clean(name, LIMITS.name);
    const e = clean(email, LIMITS.email);
    const m = clean(message, LIMITS.message);
    if (!n) return fail("name", "Please add your name.", nameRef.current);
    if (e && !isEmail(e)) return fail("email", "That email address looks incorrect.", emailRef.current);
    if (!m) return fail("message", "Please add a message.", messageRef.current);
    setInvalid(null);
    return buildMessage({ name: n, email: e, need, message: m });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const text = compose();
    if (!text) return;
    setSending(true);
    window.location.href = emailHref(`${need} shoot enquiry`, text);
    window.clearTimeout(sendTimer.current);
    sendTimer.current = window.setTimeout(() => setSending(false), 2200);
  };

  const onWhatsApp = () => {
    const text = compose();
    if (text) window.open(whatsappHref(text), "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <form
        className={styles.card}
        onSubmit={onSubmit}
        noValidate
        aria-labelledby="contact-form-title"
      >
        <h3 id="contact-form-title">Send a message</h3>
        <p className={styles.hint}>
          Your email app or WhatsApp opens with the message ready to send.
        </p>
        <div className={styles.row2}>
          <div className={styles.field}>
            <input
              id="fName"
              ref={nameRef}
              placeholder=" "
              autoComplete="name"
              maxLength={LIMITS.name}
              required
              aria-invalid={invalid === "name" || undefined}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearInvalid("name");
              }}
            />
            <label htmlFor="fName">Your name</label>
          </div>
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
              aria-invalid={invalid === "email" || undefined}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearInvalid("email");
              }}
            />
            <label htmlFor="fMail">Email (optional)</label>
          </div>
        </div>
        <p className={styles.groupLabel}>What do you need?</p>
        <ChipGroup options={shootTypes} value={need} onChange={setNeed} label="Type of shoot" />
        <div className={styles.field}>
          <textarea
            id="fMsg"
            ref={messageRef}
            placeholder=" "
            maxLength={LIMITS.message}
            required
            aria-invalid={invalid === "message" || undefined}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              clearInvalid("message");
            }}
          />
          <label htmlFor="fMsg">Your message</label>
        </div>
        <div className={styles.actionsTwo}>
          <SendButton busy={sending}>Send by email</SendButton>
          <Button variant="out" onClick={onWhatsApp} className={styles.full}>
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
      <Toast text={toast.text} visible={toast.visible} />
    </>
  );
}