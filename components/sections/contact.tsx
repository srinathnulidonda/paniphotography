// components/sections/contact.tsx
"use client";

import { useState, type FormEvent } from "react";
import { CONTACT } from "@/data/constant";
import { mailtoUrl, whatsappUrl } from "@/data/utils";

const channels = [
    {
        label: "WhatsApp",
        note: "Fastest way to reach me",
        href: whatsappUrl(CONTACT.greeting),
        external: true,
        path: "M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z",
    },
    {
        label: "Email",
        note: CONTACT.email,
        href: `mailto:${CONTACT.email}`,
        external: false,
        path: "M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z",
    },
    {
        label: "Instagram",
        note: CONTACT.instagramHandle,
        href: CONTACT.instagram,
        external: true,
        path: "M9 2 7.2 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3.2L15 2zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z",
    },
];

const field =
    "peer w-full rounded-md border border-muted bg-bg p-4 text-base text-ink outline-none transition-colors hover:border-ink focus:border-primary focus:ring-1 focus:ring-primary";

const fieldLabel =
    "pointer-events-none absolute -top-2.5 left-3 bg-bg px-1 text-xs text-muted peer-focus:text-primary";

// mailto: links are capped by many mail apps (~2000 chars once URL-encoded),
// so keep the message short enough to survive encoding.
const MESSAGE_LIMIT = 1000;

export function Contact() {
    const [opened, setOpened] = useState(false);
    const [message, setMessage] = useState("");

    function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const name = String(data.get("name") ?? "").trim();
        const email = String(data.get("email") ?? "").trim();
        const text = message.trim();
        if (!name || !email || !text) return;

        setOpened(true);
        window.location.href = mailtoUrl(
            `Message from ${name}`,
            `${text}\n\n– ${name}\nReply to: ${email}`,
        );
    }

    return (
        <section id="contact" aria-labelledby="contact-title">
            <div className="wrap grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-14 3xl:gap-24">
                <div>
                    <h2
                        id="contact-title"
                        className="mb-3 text-[clamp(1.9rem,4vw,2.8rem)] font-normal tracking-tight"
                    >
                        Contact
                    </h2>
                    <p className="max-w-[56ch] text-muted">
                        Say hello, ask about a photo or just talk photography. I reply
                        within a day.
                    </p>
                    <div className="mt-6 grid gap-3">
                        {channels.map((c) => (
                            <a
                                key={c.label}
                                href={c.href}
                                {...(c.external
                                    ? { target: "_blank", rel: "noopener noreferrer" }
                                    : {})}
                                className="flex items-center gap-3.5 rounded-2xl bg-surface px-5 py-4 font-medium transition-colors hover:bg-primary-container hover:text-on-primary-container"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                    className="size-6 flex-none fill-primary"
                                >
                                    <path d={c.path} />
                                </svg>
                                <span className="min-w-0">
                                    {c.label}
                                    <span className="block truncate text-[0.875rem] font-normal text-muted">
                                        {c.note}
                                    </span>
                                </span>
                            </a>
                        ))}
                    </div>
                </div>

                <form onSubmit={onSubmit} className="grid content-start gap-5">
                    <label className="relative block">
                        <input
                            name="name"
                            required
                            maxLength={80}
                            autoComplete="name"
                            className={field}
                        />
                        <span className={fieldLabel}>Your name</span>
                    </label>
                    <label className="relative block">
                        <input
                            name="email"
                            type="email"
                            inputMode="email"
                            required
                            maxLength={120}
                            autoComplete="email"
                            className={field}
                        />
                        <span className={fieldLabel}>Your email</span>
                    </label>
                    <label className="relative block">
                        <textarea
                            name="message"
                            required
                            maxLength={MESSAGE_LIMIT}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className={`${field} min-h-36 resize-y`}
                        />
                        <span className={fieldLabel}>Message</span>
                    </label>
                    <p
                        aria-hidden="true"
                        className="-mt-3 text-right text-xs text-muted"
                    >
                        {message.length}/{MESSAGE_LIMIT}
                    </p>
                    <div className="grid gap-3">
                        <button
                            type="submit"
                            className="btn w-full sm:w-auto sm:justify-self-start"
                        >
                            Send email
                        </button>
                        <p role="status" className="min-h-5 text-sm text-muted">
                            {opened
                                ? `Opening your email app. If nothing happens, write to ${CONTACT.email} directly.`
                                : null}
                        </p>
                    </div>
                </form>
            </div>
        </section>
    );
}
