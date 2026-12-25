"use client";

import { createContext, use, useEffect, useRef, useSyncExternalStore } from "react";
import { CircleAlert, LoaderCircle, Phone } from "lucide-react";
import type { FormState } from "@/lib/form-state";
import type { Locale } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/en";
import { primaryPhone } from "@/lib/site";
import { telLink, waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../icons";
import { Ltr } from "../ltr";

/** Everything a form needs from the dictionary, passed from the server page. */
export type FormText = {
  lang: Locale;
  forms: Dict["forms"];
  sizes: Dict["sizes"];
  extras: Dict["extras"];
  areas: Dict["areas"];
  serviceNames: Record<string, string>;
};

const TextCtx = createContext<FormText | null>(null);
export const FormTextProvider = TextCtx.Provider;
const noSubscribe = () => () => {};
const todayInQatar = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Qatar" });

/**
 * Today's date in Qatar as YYYY-MM-DD, for a date input's `min` so nobody books a move in the past.
 * Undefined on the server (no `min` in the HTML), so the client value can't cause a hydration mismatch.
 */
export function useTodayInQatar() {
  return useSyncExternalStore(noSubscribe, todayInQatar, () => undefined);
}

export function useFormText() {
  const t = use(TextCtx);
  if (!t) throw new Error("useFormText must be used inside FormTextProvider");
  return t;
}

/** Locale + honeypot + start timestamp (the server uses the last two to filter bots). */
export function HiddenFields() {
  const { lang, forms } = useFormText();
  const t = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (t.current) t.current.value = String(Date.now());
  }, []);
  return (
    <>
      <input type="hidden" name="lang" value={lang} />
      <input ref={t} type="hidden" name="_t" defaultValue="" />
      <div aria-hidden className="absolute -start-[9999px] top-auto h-px w-px overflow-hidden">
        <label>
          {forms.honeypot}
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
    </>
  );
}

export function Field({
  label,
  name,
  state,
  hint,
  optional,
  children,
}: {
  label: string;
  name: string;
  state: FormState;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  const { forms } = useFormText();
  const error = state.errors?.[name]?.[0];
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
        {optional && <span className="ms-1.5 font-normal text-ink-3">{forms.optional}</span>}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="field-error">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[0.8rem] text-ink-3">{hint}</p>
      ) : null}
    </div>
  );
}

/** Props for an input wired to state: keeps value after errors and links the error message. */
export function bind(state: FormState, name: string) {
  const v = state.values?.[name];
  const invalid = Boolean(state.errors?.[name]);
  return {
    id: name,
    name,
    defaultValue: typeof v === "string" ? v : undefined,
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? `${name}-error` : undefined,
  };
}

export function FormError({ state }: { state: FormState }) {
  if (state.status !== "error" || !state.message) return null;
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-[#e7b9bc] bg-[#fbeeee] p-4 text-sm text-[#8d1d24]">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{state.message}</p>
    </div>
  );
}

export function ForwardIcon() {
  // Points "forward" in both reading directions.
  return (
    <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

export function SubmitButton({ pending, full, children }: { pending: boolean; full?: boolean; children: React.ReactNode }) {
  const { forms } = useFormText();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`btn btn-primary w-full disabled:opacity-70 ${full ? "md:w-auto md:min-w-56" : "sm:w-auto sm:min-w-56"}`}
    >
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden /> {forms.sending}
        </>
      ) : (
        <>
          {children} <ForwardIcon />
        </>
      )}
    </button>
  );
}

export function SuccessPanel({
  state,
  title,
  body,
  onReset,
}: {
  state: FormState;
  title: string;
  body: string;
  onReset: () => void;
}) {
  const { forms } = useFormText();
  const s = forms.success;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  return (
    <div ref={ref} tabIndex={-1} role="status" className="label-card relative overflow-hidden p-6 outline-none md:p-10">
      <div className="tape absolute inset-x-0 top-0 h-2" aria-hidden />
      <p className="eyebrow">{s.eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold md:text-4xl">{title}</h2>
      {state.ref && (
        <p className="mt-5 inline-flex items-center gap-3 rounded-lg border border-dashed border-kraft bg-kraft-soft/50 px-4 py-2.5 text-sm">
          <span className="text-ink-3">{s.reference}</span>
          <Ltr className="font-mono font-bold tracking-wider">{state.ref}</Ltr>
        </p>
      )}
      <p className="mt-5 max-w-xl leading-relaxed text-ink-2">{state.emailed ? body : s.fallback}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href={waLink(state.waText || undefined)} className="btn btn-wa" target="_blank" rel="noopener">
          <WhatsAppIcon /> {state.emailed ? s.continueWa : s.sendWa}
        </a>
        <a href={telLink(primaryPhone.e164)} className="btn btn-ghost">
          <Phone className="size-4" aria-hidden /> <Ltr>{primaryPhone.display}</Ltr>
        </a>
      </div>
      <button type="button" onClick={onReset} className="mt-6 text-sm font-medium text-ink-3 underline underline-offset-4 hover:text-ink">
        {s.another}
      </button>
    </div>
  );
}
