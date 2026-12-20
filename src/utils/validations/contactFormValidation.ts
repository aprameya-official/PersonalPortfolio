export const fields = ["from_name", "from_email", "message"] as const;
export type ContactField = (typeof fields)[number];
type Feedback = { error: string; hint: string };

export default function contactFormValidation(
  form: Record<ContactField, string>,
) {
  const errors: Partial<Record<ContactField, Feedback>> = {};
  const email = form.from_email.trim();
  if (!form.from_name.trim()) {
    errors.from_name = {
      error: "Enter your name.",
      hint: "What should I call you? Add your name here.",
    };
  }
  if (!email) {
    errors.from_email = {
      error: "Enter your email address.",
      hint: "Where can I reply? Please add your email address.",
    };
  } else if (
    !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) ||
    /(^\.|\.\.|\.@)/.test(email)
  ) {
    errors.from_email = {
      error: "Use an address like name@example.com.",
      hint: !email.includes("@")
        ? "Your email address is missing the @ symbol."
        : "Check the address and domain, as in name@example.com.",
    };
  }
  if (!form.message.trim()) {
    errors.message = {
      error: "Enter a message.",
      hint: "Tell me a little about what you have in mind.",
    };
  }
  return errors;
}
