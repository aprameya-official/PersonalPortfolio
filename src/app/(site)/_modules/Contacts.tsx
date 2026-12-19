"use client";
import {
  BtnSubmit,
  Form,
  FormInputText,
  FormInputTextArea,

} from "@/components/elements";
import useModal from "@/hooks/useModal";
import contactFormValidation from "@/utils/validations/contactFormValidation";
import axios from "axios";

import { SyntheticEvent, useState } from "react";
import ModalUnexpectedError from "@/components/commons/ModalUnexpectedError";



const EMAILJS_SERVICE_ID = "service_c7qcuq5";
const EMAILJS_USER_ID = "_9ZNA19N3t29RcXV3";
const EMAILJS_TEMPLATE_ID = "template_chztu2c";

const Contact = () => {
  const [modal, createModal] = useModal();
  const [loading, setLoading] = useState(false);

  const initForm = {
    from_name: "",
    from_email: "",
    message: "",
  };

  const [form, setForm] = useState(initForm);

  const [errorField, setErrorField] = useState<{
    [x: string]: string[];
  } | null>(null);

  const hndChange = ({ n, v }: { n: string; v: string }) => {
    setForm((curr) => ({
      ...curr,
      [n]: v,
    }));

    if (errorField) {
      setErrorField((curr) => ({
        ...curr,
        [n]: [""],
      }));
    }
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const valideets = contactFormValidation(form);
    if (valideets) {
      setErrorField(valideets);
      return;
    }
    setLoading(true);
    try {
      await axios.post("https://api.emailjs.com/api/v1.0/email/send", {
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_USER_ID,
        template_params: form,
      });
      setLoading(false);
      setForm(initForm);
      createModal(ModalUnexpectedError, {
        title: "Thanks for Reaching Out!",
        errorMessage:
          "I've received your message and appreciate you getting in touch. I'll review your inquiry and respond as soon as possible. In the meantime, feel free to check out more of my work.",
      });
    } catch (err: any) {
      createModal(ModalUnexpectedError, {
        errorMessage: err.response?.message,
      });
      setLoading(false);
    }
  };

  return (
    <section className="band split" id="contacts">
      {modal}
      <div>
        <p className="eyebrow">Contact</p>
        <h2>Get in touch</h2>
        <p>Have a question about a project or an idea for a collaboration? Send me a message.</p>
      </div>
      <div>
        <Form onSubmit={handleSubmit}>
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full"
          >
            <FormInputText
              onChange={(e) => hndChange({ n: "from_name", v: e.target.value })}
              name="from_name"
              value={form.from_name}
              label="Name"
              error={errorField?.from_name?.[0]}
              disabled={loading}
            />

            <FormInputText
              onChange={(e) =>
                hndChange({ n: "from_email", v: e.target.value })
              }
              name="from_email"
              value={form.from_email}
              label="Email"
              error={errorField?.from_email?.[0]}
              disabled={loading}
            />

            <FormInputTextArea
              onChange={(e) => hndChange({ n: "message", v: e.target.value })}
              name="message"
              value={form.message}
              label="Message"
              rows={4}
              error={errorField?.message?.[0]}
              disabled={loading}
              className="md:col-span-2"
            />

            <div className="md:col-span-2 flex">
              <BtnSubmit
                title={loading ? "Sending…" : "Send message →"}
                className="self-start"
                disabled={loading}
              />
            </div>
          </div>
        </Form>
      </div>
    </section>
  );
};

export default Contact;
