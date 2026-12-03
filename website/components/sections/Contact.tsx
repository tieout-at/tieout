"use client";

import { useState, type FormEvent } from "react";
import { legalPath, type Locale, type Messages } from "@/lib/i18n";

export function Contact({ t, locale, email }: { t: Messages["contact"]; locale: Locale; email: string }) {
  const [draft, setDraft] = useState("");
  const fields = [
    { name: "name", label: t.name, autoComplete: "name", type: "text", maxLength: 160, required: true },
    { name: "email", label: t.email, autoComplete: "email", type: "email", maxLength: 254, required: true },
    { name: "phone", label: t.phone, autoComplete: "tel", type: "tel", maxLength: 60 },
    { name: "company", label: t.company, autoComplete: "organization", type: "text", maxLength: 150 },
  ];

  function prepareRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const details = fields.flatMap(({ name, label }) => value(name) ? [`${label}: ${value(name)}`] : []);
    const message = value("message");
    if (!message) {
      const field = event.currentTarget.elements.namedItem("message");
      if (field instanceof HTMLTextAreaElement) {
        field.setCustomValidity(t.messageRequired);
        field.reportValidity();
      }
      return;
    }
    details.push("", t.message, message);
    const url = `mailto:${email}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(details.join("\r\n"))}`;
    setDraft(url);
    window.location.href = url;
  }

  return (
    <section id="demo" className="section" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="contact">
          <h2 className="h-section" id="contact-title">{t.title}</h2>
          <p className="lead">{t.sub}</p>
          <form className="contact-form" method="post" onSubmit={prepareRequest} onChange={() => { if (draft) setDraft(""); }}>
            <div className="contact-form__fields">
              {fields.map(({ name, label, autoComplete, type, maxLength, required }) => (
                <label key={name} className="contact-field">
                  <span>{label} {required ? <span aria-hidden="true">*</span> : <small>{t.optional}</small>}</span>
                  <input name={name} type={type} autoComplete={autoComplete} required={required} maxLength={maxLength} pattern={required && type === "text" ? ".*\\S.*" : undefined} />
                </label>
              ))}
              <label className="contact-field contact-field--wide">
                <span>{t.message} <span aria-hidden="true">*</span></span>
                <textarea name="message" rows={3} maxLength={1200} required onInput={(event) => event.currentTarget.setCustomValidity("")} />
              </label>
            </div>
            <div className="contact-form__privacy">
              <label className="contact-form__consent">
                <input type="checkbox" name="consent" required />
                <span>{t.consent}</span>
              </label>
              <a href={legalPath(locale, "datenschutz")}>{t.privacy}</a>
            </div>
            <div className="contact-form__actions">
              <button className="btn" type="submit">{t.submit}</button>
              <p>{t.delivery}</p>
            </div>
            {draft && <p className="contact-form__status" role="status">{t.ready} <a href={draft}>{t.reopen}</a></p>}
          </form>
        </div>
      </div>
    </section>
  );
}
