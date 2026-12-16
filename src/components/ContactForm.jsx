import { useRef, useState } from "react";
import { CONTACT_EMAIL } from "../data/contact";
import { ArrowRightIcon, CheckIcon } from "./Icons";

const INITIAL_VALUES = {
  name: "",
  email: "",
  subject: "",
  message: "",
  botcheck: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(name, value) {
  const trimmed = String(value || "").trim();
  switch (name) {
    case "name":
      if (!trimmed) return "Please enter your name.";
      return "";
    case "email":
      if (!trimmed) return "Please enter your email.";
      if (!EMAIL_RE.test(trimmed)) return "Please enter a valid email address.";
      return "";
    case "subject":
      if (!trimmed) return "Please add a subject.";
      return "";
    case "message":
      if (!trimmed) return "Please write a short message.";
      if (trimmed.length < 10)
        return "Message should be at least 10 characters.";
      return "";
    default:
      return "";
  }
}

export default function ContactForm({ splitTop = false, fillHeight = false }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const lastSuccessRef = useRef(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
    if (status === "error") setStatus("idle");
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setTouched({});
    setStatus("idle");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    // Honeypot: silently ignore bots
    if (values.botcheck) return;

    // Client-side 20s rate limit after last success
    if (Date.now() - lastSuccessRef.current < 20000) return;

    const fields = ["name", "email", "subject", "message"];
    const nextErrors = {};
    const nextTouched = {};
    fields.forEach((f) => {
      nextTouched[f] = true;
      const err = validateField(f, values[f]);
      if (err) nextErrors[f] = err;
    });
    setTouched(nextTouched);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
    if (!accessKey) {
      console.warn(
        "Missing VITE_WEB3FORMS_KEY environment variable. Configure it in .env (see .env.example) and Netlify environment variables."
      );
      setStatus("error");
      return;
    }

    setStatus("sending");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          from_name: "Portfolio contact",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== false) {
        lastSuccessRef.current = Date.now();
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const isSending = status === "sending";

  return (
    <div
      className={`ct-form-card ct-rise ${fillHeight ? "is-fill" : ""}`}
      style={{ "--ct-i": 5 }}
    >
      {status === "success" ? (
        <div className="ct-form-success" role="status" aria-live="polite">
          <span className="ct-success-check" aria-hidden="true">
            <CheckIcon size={28} />
          </span>
          <h4 className="ct-success-title">Message sent.</h4>
          <p className="ct-success-text">
            Thank you, I will reply within a day.
          </p>
          <button
            type="button"
            className="ct-another-btn"
            onClick={handleReset}
          >
            Send another
          </button>
        </div>
      ) : (
        <form className="ct-form" onSubmit={handleSubmit} noValidate>
          <div className="ct-form-head">
            <h4 className="ct-form-title">Send a message</h4>
            <p className="ct-form-sub">It lands straight in my inbox.</p>
          </div>

          {/* Honeypot field */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="ct-botcheck">Leave blank</label>
            <input
              id="ct-botcheck"
              type="text"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              value={values.botcheck}
              onChange={handleChange}
            />
          </div>

          <div className={`ct-form-row ${splitTop ? "is-split" : ""}`}>
            <div className="ct-field">
              <label htmlFor="ct-name" className="sr-only">
                Name
              </label>
              <input
                id="ct-name"
                name="name"
                type="text"
                required
                disabled={isSending}
                autoComplete="name"
                placeholder="Your name"
                className={`ct-input ${errors.name ? "has-error" : ""}`}
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "ct-name-err" : undefined}
              />
              {errors.name && (
                <span id="ct-name-err" className="ct-field-err" role="alert">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="ct-field">
              <label htmlFor="ct-email" className="sr-only">
                Email
              </label>
              <input
                id="ct-email"
                name="email"
                type="email"
                required
                disabled={isSending}
                autoComplete="email"
                placeholder="Your email"
                className={`ct-input ${errors.email ? "has-error" : ""}`}
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "ct-email-err" : undefined}
              />
              {errors.email && (
                <span id="ct-email-err" className="ct-field-err" role="alert">
                  {errors.email}
                </span>
              )}
            </div>
          </div>

          <div className="ct-field">
            <label htmlFor="ct-subject" className="sr-only">
              Subject
            </label>
            <input
              id="ct-subject"
              name="subject"
              type="text"
              required
              disabled={isSending}
              autoComplete="off"
              placeholder="Subject"
              className={`ct-input ${errors.subject ? "has-error" : ""}`}
              value={values.subject}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? "ct-subject-err" : undefined}
            />
            {errors.subject && (
              <span id="ct-subject-err" className="ct-field-err" role="alert">
                {errors.subject}
              </span>
            )}
          </div>

          <div className={`ct-field ${fillHeight ? "is-grow" : ""}`}>
            <label htmlFor="ct-message" className="sr-only">
              Message
            </label>
            <textarea
              id="ct-message"
              name="message"
              required
              disabled={isSending}
              autoComplete="off"
              rows={5}
              placeholder="Tell me about your idea..."
              className={`ct-input ct-textarea ${errors.message ? "has-error" : ""}`}
              value={values.message}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "ct-message-err" : undefined}
            />
            {errors.message && (
              <span id="ct-message-err" className="ct-field-err" role="alert">
                {errors.message}
              </span>
            )}
          </div>

          <div className="ct-form-status" aria-live="polite">
            {status === "error" && (
              <p className="ct-error-box">
                Something went wrong. Please try again or{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="ct-error-link">
                  email me directly
                </a>
                .
              </p>
            )}
          </div>

          <button type="submit" className="ct-submit-btn" disabled={isSending}>
            {isSending ? (
              <>
                <span className="ct-spinner" aria-hidden="true" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <span>Send message</span>
                <ArrowRightIcon size={17} />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
