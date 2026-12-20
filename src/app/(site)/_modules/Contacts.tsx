"use client";
import BtnSubmit from "@/components/elements/BtnSubmit";
import FormInputText from "@/components/elements/FormInputText";
import FormInputTextArea from "@/components/elements/FormInputTextArea";
import contactFormValidation, {
  fields,
  type ContactField,
} from "@/utils/validations/contactFormValidation";
import Link from "next/link";
import { SyntheticEvent, useEffect, useState } from "react";

const EMAILJS_SERVICE_ID = "service_c7qcuq5";
const EMAILJS_USER_ID = "_9ZNA19N3t29RcXV3";
const EMAILJS_TEMPLATE_ID = "template_chztu2c";

export type ContactCue =
  | { phase: "invalid"; field: ContactField; hint: string }
  | { phase: "idle" | "sending" | "ready" | "failed" }
  | { phase: "greeting" | "sent"; name: string };

const Contact = ({ onCue }: { onCue: (cue: ContactCue) => void }) => {
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);

  const initForm = {
    from_name: "",
    from_email: "",
    message: "",
  };

  const [form, setForm] = useState(initForm);

  const [checked, setChecked] = useState<
    Partial<Record<ContactField, boolean>>
  >({});
  const [priority, setPriority] = useState<ContactField>();
  const errors = contactFormValidation(form);
  const invalid =
    priority && errors[priority] && checked[priority]
      ? priority
      : fields.find((field) => checked[field] && errors[field]);
  const ready = fields.every((field) => !errors[field]);
  const hint = invalid && errors[invalid]?.hint;

  // Wait for a pause before flagging an incomplete address. Blur and
  // submit validate immediately, and corrections clear errors as typed.
  useEffect(() => {
    if (!form.from_email || checked.from_email) return;
    const timer = window.setTimeout(() => {
      setChecked((prev) => ({ ...prev, from_email: true }));
      setPriority("from_email");
    }, 850);
    return () => window.clearTimeout(timer);
  }, [form.from_email, checked.from_email]);

  function checkField(event: React.FocusEvent<HTMLFormElement>) {
    const field = event.target.name as ContactField;
    if (!fields.includes(field)) return;
    setChecked((prev) => ({ ...prev, [field]: true }));
    setPriority(field);
  }

  // Only the first name and predefined hints reach the guide.
  const first = form.from_name.trim().split(/\s+/)[0];
  const name = Array.from(first).length <= 24 ? first : "";
  useEffect(() => {
    if (loading || sent || failed) return;
    if (ready) {
      onCue({ phase: "ready" });
      return;
    }
    if (invalid && hint) {
      onCue({ phase: "invalid", field: invalid, hint });
      return;
    }
    if (!name) {
      onCue({ phase: "idle" });
      return;
    }
    const timer = window.setTimeout(
      () => onCue({ phase: "greeting", name }),
      400,
    );
    return () => window.clearTimeout(timer);
  }, [name, loading, sent, failed, onCue, invalid, hint, ready]);

  const hndChange = ({ n, v }: { n: ContactField; v: string }) => {
    setSent(false);
    setFailed(false);
    setPriority(n);
    const next = { ...form, [n]: v };
    if (checked[n] && errors[n] && !contactFormValidation(next)[n]) {
      window.dispatchEvent(new Event("contact-corrected"));
    }
    setForm(next);
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const firstInvalid = fields.find((field) => errors[field]);
    if (firstInvalid) {
      setChecked({ from_name: true, from_email: true, message: true });
      setPriority(firstInvalid);
      const field = e.currentTarget.elements.namedItem(firstInvalid);
      if (field instanceof HTMLElement) {
        field.focus({ preventScroll: true });
        field.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
      return;
    }
    setFailed(false);
    setLoading(true);
    onCue({ phase: "sending" });
    try {
      const response = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service_id: EMAILJS_SERVICE_ID,
            template_id: EMAILJS_TEMPLATE_ID,
            user_id: EMAILJS_USER_ID,
            template_params: { ...form, from_email: form.from_email.trim() },
          }),
        },
      );
      if (!response.ok) throw new Error("Message could not be sent");
      setChecked({});
      setPriority(undefined);
      setSent(true);
      setForm(initForm);
      onCue({ phase: "sent", name });
    } catch {
      setFailed(true);
      onCue({ phase: "failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contacts" className=" scroll-mt-[6rem] relative">
      <div className="flex items-center max-w-[317px] w-full text-32 font-medium pb-8">
        <h2>
          <Link href="/#contacts" scroll>
            <span className="text-accent">#</span>contact
          </Link>
        </h2>
        <div className="h-[1px] w-full flex-1 bg-accent ml-3"></div>
      </div>
      <div className="flex flex-col gap-8">
        <p className="text-gray max-w-[515px] w-full">
          Have a project in mind or a question about my work? Tell me what
          you’re building and where you’d like my help.
        </p>

        <form
          noValidate
          onSubmit={handleSubmit}
          onBlur={checkField}
          data-correction={invalid}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            <FormInputText
              onChange={(e) => hndChange({ n: "from_name", v: e.target.value })}
              name="from_name"
              autoComplete="name"
              required
              value={form.from_name}
              label="Name"
              error={checked.from_name ? errors.from_name?.error : undefined}
              disabled={loading}
            />

            <FormInputText
              onChange={(e) =>
                hndChange({ n: "from_email", v: e.target.value })
              }
              name="from_email"
              type="email"
              autoComplete="email"
              required
              value={form.from_email}
              label="Email"
              error={checked.from_email ? errors.from_email?.error : undefined}
              disabled={loading}
            />

            <FormInputTextArea
              onChange={(e) => hndChange({ n: "message", v: e.target.value })}
              name="message"
              required
              value={form.message}
              label="Message"
              rows={4}
              error={checked.message ? errors.message?.error : undefined}
              disabled={loading}
              className="md:col-span-2"
            />

            <div className="md:col-span-2 flex flex-wrap items-center gap-4">
              <BtnSubmit
                id="contact-send"
                title={
                  loading ? "Sending…" : failed ? "Try again" : "Send message"
                }
                className="self-start"
                disabled={loading}
              />
              {failed && (
                <p role="alert" className="text-sm text-red-500">
                  I couldn’t receive your message. Please try again.
                </p>
              )}
              <p role="status" className="text-sm font-medium text-accent">
                {sent && "Thank you. Your message has been sent."}
              </p>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default Contact;
