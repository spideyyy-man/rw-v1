"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, MessageCircle } from "lucide-react";
import { school } from "@/data/school";
import { mailtoHref, phoneHref, phoneLabel, whatsappHref } from "@/lib/contact";
import { cn } from "@/lib/utils";

/**
 * Admission enquiry.
 *
 * Static-site friendly and honest: pressing "Send on WhatsApp" opens
 * WhatsApp with the message written out, addressed to the school office;
 * the parent presses Send there. Email and a phone call are offered as
 * other routes. Nothing is stored on a server. (The previous form was a
 * mock that said "received" while nothing reached the school.)
 *
 * forms.md patterns: label → hint → error → field; 16px inputs, 48px+
 * controls; autocomplete tokens; errors checked when a changed field is
 * left, re-checked while being fixed, and summarised (focused, linked) on
 * submit; phone accepted with spaces, dashes, +91 or a leading 0; the draft
 * survives a reload in this tab only.
 */

type Fields = {
  name: string;
  phone: string;
  classInterested: string;
  email: string;
  message: string;
};
type Key = keyof Fields;
type Errors = Partial<Record<Key, string>>;

const EMPTY: Fields = { name: "", phone: "", classInterested: "", email: "", message: "" };
const ORDER: Key[] = ["name", "phone", "classInterested", "email", "message"];
const DRAFT_KEY = "rw-enquiry-draft";
const ID: Record<Key, string> = {
  name: "enq-name",
  phone: "enq-phone",
  classInterested: "enq-class",
  email: "enq-email",
  message: "enq-message",
};

const classOptions = [
  "LKG",
  "UKG",
  "Class I",
  "Class II",
  "Class III",
  "Class IV",
  "Class V",
  "Class VI",
  "Class VII",
  "Class VIII",
  "Class IX",
  "Class X",
];

/** Postel's law: accept "+91 98765-43210", "098765 43210", "9876543210". */
function normalisePhone(raw: string) {
  let d = raw.replace(/[\s\-().]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (d.startsWith("0091")) d = d.slice(4);
  else if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.startsWith("0")) d = d.slice(1);
  return d;
}

function check(key: Key, f: Fields): string | undefined {
  if (key === "name") return f.name.trim() ? undefined : "Enter your name";
  if (key === "phone") {
    if (!f.phone.trim()) return "Enter your mobile number";
    return /^[6-9]\d{9}$/.test(normalisePhone(f.phone))
      ? undefined
      : "Enter a 10-digit mobile number, like 98765 43210";
  }
  if (key === "email") {
    const v = f.email.trim();
    return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
      ? undefined
      : "Enter an email address like name@example.com, or leave it empty";
  }
  return undefined;
}

function compose(f: Fields) {
  const lines = [
    `Hello ${school.name},`,
    `I am ${f.name.trim() || "a parent"}. I would like to ask about admission${
      f.classInterested ? ` for ${f.classInterested}` : ""
    }.`,
  ];
  if (f.message.trim()) lines.push(f.message.trim());
  if (f.phone.trim()) lines.push(`Mobile: ${f.phone.trim()}`);
  if (f.email.trim()) lines.push(`Email: ${f.email.trim()}`);
  lines.push("(Sent from the school website)");
  return lines.join("\n");
}

export function EnquiryForm() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<Key[]>([]);
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const baseTitle = useRef("");

  // Restore this tab's draft (sessionStorage: gone when the tab closes).
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as Partial<Fields>;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore of the saved draft after hydration
      setFields({ ...EMPTY, ...draft });
    } catch {
      /* storage unavailable: start empty */
    }
  }, []);

  // Keep the draft while they type.
  useEffect(() => {
    try {
      if (Object.values(fields).some((v) => v.trim())) {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(fields));
      }
    } catch {
      /* ignore */
    }
  }, [fields]);

  const setTitle = (error: boolean) => {
    if (!baseTitle.current) baseTitle.current = document.title.replace(/^Error: /, "");
    document.title = error ? `Error: ${baseTitle.current}` : baseTitle.current;
  };

  const onChange =
    (key: Key) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const next = { ...fields, [key]: e.target.value };
      setFields(next);
      // Once a field shows an error, re-check as they fix it.
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: check(key, next) }));
    };

  // Remember the value on entry (on the element itself, no render state).
  const onFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.dataset.atFocus = e.currentTarget.value;
  };

  // Check a field when they leave it, but only if they changed it.
  const onBlur = (key: Key) => (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    if (e.currentTarget.dataset.atFocus === value) return;
    const msg = check(key, { ...fields, [key]: value });
    setErrors((prev) => ({ ...prev, [key]: msg }));
  };

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    for (const k of ORDER) {
      const m = check(k, fields);
      if (m) found[k] = m;
    }
    setErrors(found);
    const keys = ORDER.filter((k) => found[k]);
    if (keys.length) {
      setSummary(keys);
      setTitle(true);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setSummary([]);
    setTitle(false);
    const url = whatsappHref(compose(fields));
    window.open(url, "_blank", "noopener,noreferrer");
    setSentUrl(url);
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    requestAnimationFrame(() => doneRef.current?.focus());
  }

  const mail = mailtoHref("Admission enquiry", compose(fields));

  if (sentUrl) {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-emerald/40 bg-white p-6 outline-none sm:p-8"
      >
        <CheckCircle2 className="h-10 w-10 text-emerald" aria-hidden="true" />
        <h3 className="font-display type-h3 text-navy">Your message is ready in WhatsApp</h3>
        <p className="text-pretty text-ink">
          Press <strong>Send</strong> in WhatsApp to reach the school office. If WhatsApp did
          not open,{" "}
          <a
            href={sentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald underline underline-offset-4"
          >
            open it here
          </a>
          .
        </p>
        <p className="text-pretty text-muted">
          No WhatsApp?{" "}
          <a href={mail} className="font-semibold text-emerald underline underline-offset-4">
            Send the same message by email
          </a>{" "}
          or{" "}
          <a href={phoneHref} className="font-semibold text-emerald underline underline-offset-4">
            call {phoneLabel}
          </a>
          .
        </p>
        <div>
          <button
            type="button"
            onClick={() => setSentUrl(null)}
            className="inline-flex min-h-12 items-center rounded-full px-5 font-semibold text-navy ring-1 ring-inset ring-field transition-colors hover:bg-ivory active:translate-y-px"
          >
            Change my details
          </button>
        </div>
      </div>
    );
  }

  const describedBy = (key: Key, hint?: boolean) =>
    [hint ? `${ID[key]}-hint` : null, errors[key] ? `${ID[key]}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const inputClass = (key: Key) =>
    cn(
      "w-full min-h-12 rounded-[var(--radius-sm)] bg-white px-4 py-3 text-base text-navy transition-colors",
      errors[key] ? "border-2 border-danger bg-danger-bg" : "border border-field hover:border-navy",
    );

  // The summary lists only what is still wrong; it empties as fields are fixed.
  const openSummary = summary.filter((k) => errors[k]);

  const labels: Record<Key, string> = {
    name: "Your name",
    phone: "Mobile number",
    classInterested: "Class you are asking about",
    email: "Email",
    message: "Your question",
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5" aria-label="Admission enquiry">
      {openSummary.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="group"
          aria-labelledby="enq-summary-title"
          className="rounded-[var(--radius-md)] border-2 border-danger bg-white p-4 outline-none focus-visible:outline-3 focus-visible:outline-offset-2"
        >
          <p id="enq-summary-title" className="flex items-center gap-2 font-semibold text-danger">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            Please check these
          </p>
          <ul className="mt-2 list-disc pl-6 text-[0.9375rem]">
            {openSummary.map((k) => (
              <li key={k}>
                <a
                  href={`#${ID[k]}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(ID[k])?.focus();
                  }}
                  className="font-semibold text-danger underline underline-offset-4"
                >
                  {errors[k]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-[0.9375rem] text-muted">
        Only your name and mobile number are needed. The rest helps the office answer you.
      </p>

      <Field id={ID.name} label={labels.name} error={errors.name}>
        <input
          id={ID.name}
          name="name"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="next"
          required
          value={fields.name}
          onChange={onChange("name")}
          onFocus={onFocus}
          onBlur={onBlur("name")}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy("name")}
          className={inputClass("name")}
        />
      </Field>

      <Field
        id={ID.phone}
        label={labels.phone}
        hint="The office replies on this number. For example, 98765 43210"
        error={errors.phone}
      >
        <input
          id={ID.phone}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          enterKeyHint="next"
          required
          value={fields.phone}
          onChange={onChange("phone")}
          onFocus={onFocus}
          onBlur={onBlur("phone")}
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={describedBy("phone", true)}
          className={inputClass("phone")}
        />
      </Field>

      <Field id={ID.classInterested} label={labels.classInterested} optional>
        <select
          id={ID.classInterested}
          name="class"
          value={fields.classInterested}
          onChange={onChange("classInterested")}
          className={inputClass("classInterested")}
        >
          <option value="">Not sure yet</option>
          {classOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>

      <Field id={ID.email} label={labels.email} optional error={errors.email}>
        <input
          id={ID.email}
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          enterKeyHint="next"
          value={fields.email}
          onChange={onChange("email")}
          onFocus={onFocus}
          onBlur={onBlur("email")}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={describedBy("email")}
          className={inputClass("email")}
        />
      </Field>

      <Field
        id={ID.message}
        label={labels.message}
        optional
        hint="For example: seats in UKG, fees, or a visit to the school."
      >
        <textarea
          id={ID.message}
          name="message"
          rows={3}
          maxLength={600}
          value={fields.message}
          onChange={onChange("message")}
          aria-describedby={describedBy("message", true)}
          className={cn(inputClass("message"), "resize-y")}
        />
      </Field>

      <p className="text-sm text-muted">
        We use these details only to answer your enquiry and do not share them.{" "}
        <Link href="/privacy" className="font-medium text-emerald underline underline-offset-4">
          How we handle your details
        </Link>
      </p>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted">
          Sending opens WhatsApp with your message ready. You press Send.
        </p>
        <button
          type="submit"
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-emerald px-7 text-base font-semibold text-white shadow-[0_10px_30px_-10px_rgba(23,107,80,0.7)] transition-[background-color,transform] duration-200 hover:bg-emerald-700 active:translate-y-px sm:w-auto sm:self-start"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          Send on WhatsApp
        </button>
        <p className="text-[0.9375rem] text-muted">
          Prefer to talk?{" "}
          <a href={phoneHref} className="font-semibold text-emerald underline underline-offset-4">
            Call {phoneLabel}
          </a>
          <span aria-hidden="true"> · </span>
          <br className="sm:hidden" />
          No WhatsApp?{" "}
          <a href={mail} className="font-semibold text-emerald underline underline-offset-4">
            Email the school
          </a>
        </p>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", error && "border-l-4 border-danger pl-3")}>
      <label htmlFor={id} className="text-[0.9375rem] font-semibold text-navy">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm font-semibold text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      {children}
    </div>
  );
}
