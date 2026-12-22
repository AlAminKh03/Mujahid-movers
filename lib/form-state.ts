export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string[] | undefined>;
  /** Submitted values, echoed back so the form keeps them after an error. */
  values?: Record<string, string | string[]>;
  ref?: string;
  /** Whether the email actually went out. */
  emailed?: boolean;
  /** Pre-filled WhatsApp text summarising the request. */
  waText?: string;
};

export const initialFormState: FormState = { status: "idle" };
