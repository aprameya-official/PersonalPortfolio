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
      hint: "Who’s this from? Add your name here!",
    };
  }
  if (!email) {
    errors.from_email = {
      error: "Enter your email.",
      hint: "Where can I send a reply? Add your email!",
    };
  } else if (
    !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) ||
    /(^\.|\.\.|\.@)/.test(email)
  ) {
    errors.from_email = {
      error: "Use an address like name@example.com.",
      hint: !email.includes("@")
        ? "Psst… your email needs an @!"
        : "Check that email! Try name@example.com.",
    };
  }
  if (!form.message.trim()) {
    errors.message = {
      error: "Enter a message.",
      hint: "My envelope’s empty! Write a little note?",
    };
  }
  return errors;
}
