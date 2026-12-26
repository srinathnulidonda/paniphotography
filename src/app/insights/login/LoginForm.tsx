// src/app/insights/login/LoginForm.tsx
"use client";

import { useState, type FocusEvent, type KeyboardEvent } from "react";
import { useFormStatus } from "react-dom";
import { login } from "./actions";
import styles from "./login.module.css";

function PasswordField({ invalid, errorId }: { invalid: boolean; errorId?: string }) {
    const [visible, setVisible] = useState(false);
    const [capsLock, setCapsLock] = useState(false);
    const check = (event: KeyboardEvent<HTMLInputElement>) => setCapsLock(event.getModifierState?.("CapsLock") ?? false);
    const describedBy = [errorId, capsLock ? "caps-lock" : ""].filter(Boolean).join(" ") || undefined;
    return (
        <div className={styles.group}>
            <label htmlFor="password" className="sr-only">Password</label>
            <div className={styles.field}>
                <svg className={styles.icon} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 9h.01M14 4a6 6 0 0 0-5.7 7.9L3 17.200V21h4v-2h2v-2h2l1.100-1.300A6 6 0 1 0 14 4z" />
                </svg>
                <input
                    id="password"
                    name="password"
                    type={visible ? "text" : "password"}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    placeholder="Enter your password"
                    required
                    autoFocus={invalid}
                    className={styles.input}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    onKeyDown={check}
                    onKeyUp={check}
                    onBlur={() => setCapsLock(false)}
                />
                <button
                    type="button"
                    className={styles.toggle}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => setVisible((value) => !value)}
                    aria-label={visible ? "Hide password" : "Show password"}
                    aria-controls="password"
                >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                        {visible && <path d="M4 4l16 16" />}
                    </svg>
                </button>
            </div>
            <p id="caps-lock" role="status" className={styles.caps}>{capsLock ? "Caps Lock is on" : ""}</p>
        </div>
    );
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button type="submit" className={styles.submit} disabled={pending} aria-busy={pending}>
            {pending && <span aria-hidden="true" className={styles.spinner} />}
            {pending ? "Signing in…" : "Sign in"}
            {!pending && <span aria-hidden="true" className={styles.arrow}>→</span>}
        </button>
    );
}

export default function LoginForm({ next, message, invalid }: { next: string; message?: string; invalid: boolean }) {
    const errorId = message ? "login-error" : undefined;
    const reveal = (event: FocusEvent<HTMLFormElement>) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement) || !window.matchMedia("(pointer: coarse)").matches) return;
        setTimeout(() => target.scrollIntoView({ block: "center", behavior: "smooth" }), 300);
    };
    return (
        <form action={login} className={styles.form} onFocus={reveal}>
            <input type="hidden" name="next" value={next} />
            <input type="text" name="username" autoComplete="username" defaultValue="Insights" readOnly hidden />
            {message && (
                <div id="login-error" role="alert" className={styles.error}>
                    <span aria-hidden="true" className={styles.errorIcon}>!</span>
                    <p>{message}</p>
                </div>
            )}
            <PasswordField invalid={invalid} errorId={errorId} />
            <SubmitButton />
        </form>
    );
}