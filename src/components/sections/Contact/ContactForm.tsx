// src/components/sections/Contact/ContactForm.tsx
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import ChipGroup from "@/components/ui/ChipGroup/ChipGroup";
import Button from "@/components/ui/Button/Button";
import SendButton from "@/components/ui/SendButton/SendButton";
import Toast from "@/components/ui/Toast/Toast";
import { shootTypes } from "@/config/site";
import { buildMessage, emailHref, whatsappHref } from "@/lib/contact";
import styles from "./Contact.module.css";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [need, setNeed] = useState(shootTypes[0]);
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState({ text: "", visible: false });
  const [sending, setSending] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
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

  const compose = () => {
    const n = name.trim();
    const m = message.trim();
    if (!n || !m) {
      showToast("Please add your name and a message.");
      (n ? messageRef : nameRef).current?.focus();
      return "";
    }
    return buildMessage({ name: n, email: email.trim(), need, message: m });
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
    if (text) window.open(whatsappHref(text), "_blank", "noopener");
  };

  return (
    <>
      <form className={styles.card} onSubmit={onSubmit} noValidate>
        <h3>Send a message</h3>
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
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label htmlFor="fName">Your name</label>
          </div>
          <div className={styles.field}>
            <input
              id="fMail"
              type="email"
              placeholder=" "
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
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
