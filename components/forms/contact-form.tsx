"use client";

import { useActionState, useState } from "react";
import { submitContact } from "@/app/actions";
import { initialFormState, type FormState } from "@/lib/form-state";
import { bind, Field, FormError, FormTextProvider, HiddenFields, SubmitButton, SuccessPanel, useFormText, type FormText } from "./parts";

export function ContactForm({ text }: { text: FormText }) {
  const [key, setKey] = useState(0);
  return (
    <FormTextProvider value={text}>
      <ContactFormInner key={key} onReset={() => setKey((k) => k + 1)} />
    </FormTextProvider>
  );
}

function ContactFormInner({ onReset }: { onReset: () => void }) {
  const { forms: f } = useFormText();
  const [state, action, pending] = useActionState<FormState, FormData>(submitContact, initialFormState);

  if (state.status === "success") {
    return <SuccessPanel state={state} onReset={onReset} title={f.contact.successTitle} body={f.contact.successBody} />;
  }

  return (
    <form action={action} className="relative grid gap-5">
      <HiddenFields />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={f.name} name="name" state={state}>
          <input {...bind(state, "name")} className="field" autoComplete="name" required minLength={2} />
        </Field>
        <Field label={f.phone} name="phone" state={state}>
          <input {...bind(state, "phone")} className="field" type="tel" dir="ltr" inputMode="tel" autoComplete="tel" required />
        </Field>
      </div>
      <Field label={f.email} name="email" state={state} optional>
        <input {...bind(state, "email")} className="field" type="email" dir="ltr" autoComplete="email" />
      </Field>
      <Field label={f.contact.message} name="message" state={state}>
        <textarea {...bind(state, "message")} className="field min-h-32 resize-y" rows={5} required maxLength={1500} />
      </Field>
      <FormError state={state} />
      <div>
        <SubmitButton pending={pending}>{f.contact.submit}</SubmitButton>
      </div>
    </form>
  );
}
