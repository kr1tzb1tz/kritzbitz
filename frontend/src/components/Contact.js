"use client";

import { useState } from "react";
import { postInquiry } from "@/lib/api";
import BinaryLogo from "./BinaryLogo";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [detail, setDetail] = useState("");
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState(EMPTY_FORM);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setDetail("");

    try {
      const res = await postInquiry(formData);
      if (res.success) {
        setSuccess(true);
        setErrors(EMPTY_FORM);
        setFormData(EMPTY_FORM);
        window.location.href = "/thankyou";
      } else {
        setSuccess(false);
        setErrors(res.data || EMPTY_FORM);
      }
      setDetail(res.detail || "");
    } catch (err) {
      setSuccess(false);
      const status = err?.status ? ` (Error ${err.status})` : "";
      setDetail(`Unable to send message${status}. Please try again.`);
      setErrors(EMPTY_FORM);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-slate-800/70 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-5xl px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
              02 / Contact
            </p>
            <h2 className="mt-4 text-2xl font-medium tracking-tight text-slate-100 sm:text-3xl">
              Get in touch.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-400">
              Have a project or technical question in mind? Send a message and
              I&apos;ll follow up directly.
            </p>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-slate-800/80 bg-[#0e141f]/60 p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-medium text-slate-400"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Bruce Wayne"
                    aria-invalid={Boolean(errors.name)}
                    className="slate-input"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-medium text-slate-400"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="bruce@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className="slate-input"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-phone"
                  className="mb-1.5 block text-xs font-medium text-slate-400"
                >
                  Phone
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="(555) 123-4567"
                  aria-invalid={Boolean(errors.phone)}
                  className="slate-input"
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-red-400">{errors.phone}</p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-medium text-slate-400"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Tell me a bit about what you're working on or need help with"
                  aria-invalid={Boolean(errors.message)}
                  className="slate-input resize-y"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.message}
                  </p>
                )}
              </div>

              {!success && detail && (
                <div
                  role="alert"
                  className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {detail}
                </div>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={isSubmitting || success}
                  className="inline-flex w-full items-center justify-center gap-3 rounded-lg bg-slate-100 px-5 py-3 text-sm font-medium text-slate-950 transition-colors hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <BinaryLogo
                        variant="mark"
                        mode="loading"
                        color="#0f172a"
                        accentColor="#059669"
                        interactive={false}
                        className="w-6"
                      />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send message</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
