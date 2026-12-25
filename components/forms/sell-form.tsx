"use client";

import { useActionState, useState } from "react";
import { submitSell } from "@/app/actions";
import { initialFormState, type FormState } from "@/lib/form-state";
import { bind, Field, FormError, FormTextProvider, HiddenFields, SubmitButton, SuccessPanel, useFormText, useTodayInQatar, type FormText } from "./parts";

export function SellForm({ text }: { text: FormText }) {
  const [key, setKey] = useState(0);
  return (
    <FormTextProvider value={text}>
      <SellFormInner key={key} onReset={() => setKey((k) => k + 1)} />
    </FormTextProvider>
  );
}

function SellFormInner({ onReset }: { onReset: () => void }) {
  const { forms } = useFormText();
  const today = useTodayInQatar();
  const f = forms;
  const s = forms.sell;
  const [state, action, pending] = useActionState<FormState, FormData>(submitSell, initialFormState);

  if (state.status === "success") {
    return <SuccessPanel state={state} onReset={onReset} title={s.successTitle} body={s.successBody} />;
  }

  const condition = (state.values?.condition as string) ?? "good";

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
        <Field label={s.area} name="area" state={state}>
          <input {...bind(state, "area")} className="field" placeholder={s.areaPh} required />
        </Field>
        <Field label={s.leaving} name="leaving" state={state} optional>
          <input {...bind(state, "leaving")} className="field" type="date" min={today} />
        </Field>
      </div>
      <Field label={s.items} name="items" state={state} hint={s.itemsHint}>
        <textarea {...bind(state, "items")} className="field min-h-28 resize-y" rows={4} required maxLength={1500} />
      </Field>
      <div>
        <p className="field-label">{s.condition}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["like-new", "good", "fair", "mixed"] as const).map((val) => (
            <label key={val} className="chip-check justify-center text-center">
              <input type="radio" name="condition" value={val} defaultChecked={condition === val} className="sr-only" />
              {s.conditions[val]}
            </label>
          ))}
        </div>
      </div>
      <FormError state={state} />
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-3">{s.photosNext}</p>
        <SubmitButton pending={pending}>{s.submit}</SubmitButton>
      </div>
    </form>
  );
}
