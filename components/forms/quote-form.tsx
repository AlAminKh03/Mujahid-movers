"use client";

import { useActionState, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Ellipsis } from "lucide-react";
import { submitQuote } from "@/app/actions";
import { initialFormState, type FormState } from "@/lib/form-state";
import { fill } from "@/lib/i18n/config";
import { extraKeys, services, sizeKeys } from "@/lib/site";
import { ServiceIcon } from "../icons";
import { bind, Field, FormError, FormTextProvider, HiddenFields, SubmitButton, SuccessPanel, useFormText, useTodayInQatar, ForwardIcon, type FormText } from "./parts";

type Prefill = { service?: string; from?: string; to?: string; size?: string };

export function QuoteForm({ text, prefill = {} }: { text: FormText; prefill?: Prefill }) {
  // Changing the key remounts the form with a fresh action state.
  const [key, setKey] = useState(0);
  return (
    <FormTextProvider value={text}>
      <QuoteFormInner key={key} prefill={prefill} onReset={() => setKey((k) => k + 1)} />
    </FormTextProvider>
  );
}

/** Reads ?service=&from=&to=&size= (from service pages and the hero card). Must sit inside <Suspense>. */
export function QuoteFormFromParams({ text }: { text: FormText }) {
  const p = useSearchParams();
  const get = (k: string) => p.get(k)?.slice(0, 120) || undefined;
  return <QuoteForm text={text} prefill={{ service: get("service"), from: get("from"), to: get("to"), size: get("size") }} />;
}

const STEP_FIELDS = [
  ["service", "size", "from", "to", "date"],
  ["extras", "access", "notes"],
  ["name", "phone", "email", "contact"],
] as const;

const serviceChoices = [
  ...services.map((s) => ({ value: s.slug as string, icon: s.icon })),
  { value: "buy-sell", icon: "repeat" as const },
  { value: "other", icon: null },
];

function StepTitle({ title, lead }: { title: string; lead: string }) {
  return (
    <legend className="contents">
      <span data-step-title tabIndex={-1} className="block outline-none">
        <span className="block font-display text-2xl font-bold md:text-[1.7rem]">{title}</span>
        <span className="mt-1 block text-[0.95rem] text-ink-2">{lead}</span>
      </span>
    </legend>
  );
}

function firstErrorStep(state: FormState) {
  const keys = Object.keys(state.errors ?? {});
  const i = STEP_FIELDS.findIndex((fields) => fields.some((f) => keys.includes(f)));
  return i === -1 ? null : i;
}

function QuoteFormInner({ prefill, onReset }: { prefill: Prefill; onReset: () => void }) {
  const text = useFormText();
  const today = useTodayInQatar();
  const f = text.forms;
  const [state, action, pending] = useActionState<FormState, FormData>(submitQuote, initialFormState);
  const [step, setStep] = useState(0);
  const [serviceMissing, setServiceMissing] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // When the server sends back errors, jump to the first step that has one.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    const s = firstErrorStep(state);
    if (s !== null) setStep(s);
  }

  if (state.status === "success") {
    return <SuccessPanel state={state} onReset={onReset} title={f.quoteSuccess.title} body={f.quoteSuccess.body} />;
  }

  const last = f.steps.length - 1;
  const stepEl = (i: number) => formRef.current?.querySelector<HTMLFieldSetElement>(`[data-step="${i}"]`);

  function goTo(next: number) {
    setStep(next);
    // Bring the top of the form back into view on small screens.
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      stepEl(next)?.querySelector<HTMLElement>("[data-step-title]")?.focus({ preventScroll: true });
    });
  }

  function validateStep(i: number) {
    const fieldset = stepEl(i);
    if (!fieldset) return true;
    const controls = Array.from(fieldset.querySelectorAll<HTMLInputElement>("input, select, textarea"));
    const invalid = controls.find((c) => !c.checkValidity());
    if (invalid) {
      // Native bubbles don't show reliably on visually hidden radios, so use our own message.
      if (invalid.type === "radio") {
        setServiceMissing(true);
        invalid.closest("[role=radiogroup]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        invalid.reportValidity();
      }
      return false;
    }
    return true;
  }

  function next() {
    if (validateStep(step)) goTo(Math.min(step + 1, last));
  }

  // Enter in a text field advances instead of submitting a half-filled form.
  function onKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    const t = e.target as HTMLElement;
    if (e.key === "Enter" && step < last && t.tagName === "INPUT") {
      e.preventDefault();
      next();
    }
  }

  const v = state.values ?? {};
  const validService = serviceChoices.some((c) => c.value === prefill.service);
  const service = (v.service as string) ?? (validService ? prefill.service : "");
  const validSize = sizeKeys.some((k) => k === prefill.size);
  const chosenExtras = ([] as string[]).concat(v.extras ?? []);
  const contact = (v.contact as string) ?? "whatsapp";
  const choiceLabel = (value: string) =>
    value === "buy-sell" ? f.buySellChoice : value === "other" ? f.otherChoice : text.serviceNames[value];

  const stepProps = (i: number) => ({
    "data-step": i,
    // Hidden steps stay in the DOM so their values are still submitted.
    className: `grid gap-5 ${step === i ? "" : "hidden"}`,
  });

  return (
    <form ref={formRef} action={action} onKeyDown={onKeyDown} className="relative grid scroll-mt-24 gap-6">
      <HiddenFields />

      {/* Progress */}
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-3" aria-live="polite">
          {fill(f.stepOf, { n: step + 1, total: f.steps.length })}
        </p>
        <ol className="mt-3 grid grid-cols-3 gap-2">
          {f.steps.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                disabled={i > step}
                onClick={() => goTo(i)}
                aria-current={i === step ? "step" : undefined}
                className="group block w-full py-2 text-start disabled:cursor-default"
              >
                <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? "bg-maroon" : "bg-line"}`} />
                <span
                  className={`mt-2 block truncate text-xs font-semibold sm:text-sm ${i === step ? "text-ink" : i < step ? "text-ink-2 group-hover:text-maroon" : "text-ink-3"}`}
                >
                  {s.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* Step 1: the move */}
      <fieldset {...stepProps(0)}>
        <StepTitle title={f.steps[0].title} lead={f.steps[0].lead} />
        <div>
          <p className="field-label" id="service-label">
            {f.service}
          </p>
          <div
            role="radiogroup"
            aria-labelledby="service-label"
            aria-describedby={serviceMissing || state.errors?.service ? "service-error" : undefined}
            onChange={() => setServiceMissing(false)}
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
          >
            {serviceChoices.map((c, idx) => (
              <label key={c.value} className="chip-check !min-h-[84px] flex-col !items-start !gap-2 !p-3 text-[0.9rem] font-medium leading-tight">
                <input
                  type="radio"
                  name="service"
                  value={c.value}
                  defaultChecked={service === c.value}
                  required={idx === 0}
                  className="sr-only"
                />
                <span className="text-maroon">
                  {c.icon ? <ServiceIcon name={c.icon} className="size-5" /> : <Ellipsis className="size-5" aria-hidden />}
                </span>
                {choiceLabel(c.value)}
              </label>
            ))}
          </div>
          {(serviceMissing || state.errors?.service) && (
            <p id="service-error" role="alert" className="field-error">
              {serviceMissing ? f.serviceMissing : state.errors?.service?.[0]}
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={f.from} name="from" state={state} hint={f.fromHint}>
            <input
              {...bind(state, "from")}
              defaultValue={(v.from as string) ?? prefill.from}
              className="field"
              list="qa-areas"
              placeholder={f.fromPh}
              enterKeyHint="next"
              required
              minLength={2}
            />
          </Field>
          <Field label={f.to} name="to" state={state} optional>
            <input
              {...bind(state, "to")}
              defaultValue={(v.to as string) ?? prefill.to}
              className="field"
              list="qa-areas"
              placeholder={f.toPh}
              enterKeyHint="next"
            />
          </Field>
          <Field label={f.size} name="size" state={state} optional>
            <select {...bind(state, "size")} defaultValue={(v.size as string) ?? (validSize ? prefill.size : "")} className="field">
              <option value="">{f.sizePh}</option>
              {sizeKeys.map((k) => (
                <option key={k} value={k}>
                  {text.sizes[k]}
                </option>
              ))}
            </select>
          </Field>
          <Field label={f.date} name="date" state={state} optional>
            <input {...bind(state, "date")} className="field" type="date" min={today} />
          </Field>
        </div>
        <datalist id="qa-areas">
          {text.areas.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
      </fieldset>

      {/* Step 2: details */}
      <fieldset {...stepProps(1)}>
        <StepTitle title={f.steps[1].title} lead={f.steps[1].lead} />
        <div>
          <p className="field-label">{f.extras}</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {extraKeys.map((k) => (
              <label key={k} className="chip-check">
                <input type="checkbox" name="extras" value={k} defaultChecked={chosenExtras.includes(k)} />
                {text.extras[k]}
              </label>
            ))}
          </div>
        </div>
        <Field label={f.access} name="access" state={state} optional>
          <input {...bind(state, "access")} className="field" placeholder={f.accessPh} enterKeyHint="next" />
        </Field>
        <Field label={f.notes} name="notes" state={state} optional hint={f.notesHint}>
          <textarea {...bind(state, "notes")} className="field min-h-28 resize-y" rows={4} maxLength={1500} />
        </Field>
      </fieldset>

      {/* Step 3: contact */}
      <fieldset {...stepProps(2)}>
        <StepTitle title={f.steps[2].title} lead={f.steps[2].lead} />
        <Field label={f.name} name="name" state={state}>
          <input {...bind(state, "name")} className="field" autoComplete="name" enterKeyHint="next" required minLength={2} />
        </Field>
        <Field label={f.phone} name="phone" state={state}>
          <input
            {...bind(state, "phone")}
            className="field"
            type="tel"
            dir="ltr"
            inputMode="tel"
            autoComplete="tel"
            placeholder={f.phonePh}
            enterKeyHint="next"
            required
          />
        </Field>
        <Field label={f.email} name="email" state={state} optional hint={f.emailHint}>
          <input {...bind(state, "email")} className="field" type="email" dir="ltr" autoComplete="email" enterKeyHint="send" />
        </Field>
        <div>
          <p className="field-label">{f.replyHow}</p>
          <div className="grid grid-cols-3 gap-2.5">
            {(["whatsapp", "call", "email"] as const).map((val) => (
              <label key={val} className="chip-check justify-center text-center">
                <input type="radio" name="contact" value={val} defaultChecked={contact === val} className="sr-only" />
                {f.contactOpts[val]}
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <FormError state={state} />

      {/* Step navigation: pinned to the bottom of the screen on phones */}
      <div className="sticky bottom-0 z-10 -mx-6 -mb-6 rounded-b-card border-t border-line bg-card/95 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:static md:mx-0 md:mb-0 md:border-0 md:bg-transparent md:p-0 md:pt-2 md:backdrop-blur-none">
        <div className="flex items-center gap-3">
          {step > 0 && (
            <button type="button" onClick={() => goTo(step - 1)} className="btn btn-ghost !px-4" aria-label={f.back}>
              <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
              <span className="hidden sm:inline">{f.back}</span>
            </button>
          )}
          <div className="flex-1 md:ms-auto md:flex-none">
            {step < last ? (
              <button type="button" onClick={next} className="btn btn-primary w-full md:min-w-48">
                {fill(f.next, { title: f.steps[step + 1].title })} <ForwardIcon />
              </button>
            ) : (
              <SubmitButton pending={pending} full>
                {f.submitQuote}
              </SubmitButton>
            )}
          </div>
        </div>
        <p className="mt-2 text-center text-xs text-ink-3 md:text-end">{f.privacy}</p>
      </div>
    </form>
  );
}
