import { useEffect, useRef, useState } from "react";
import { FaLinkedin } from "react-icons/fa";
import { LuMail } from "react-icons/lu";
import { SiGithub } from "react-icons/si";
import { CONTACT_ITEMS } from "../data/contact";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, CopyIcon } from "./Icons";

function ContactBrandIcon({ iconKey, size = 20 }) {
  switch (iconKey) {
    case "mail":
      return <LuMail size={size} aria-hidden="true" />;
    case "linkedin":
      return <FaLinkedin size={size} aria-hidden="true" />;
    case "github":
    default:
      return <SiGithub size={size} aria-hidden="true" />;
  }
}

export default function ContactCards({ compact = false }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyEmail = async (email) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={`ct-cards-grid ${compact ? "is-compact" : ""}`}>
      {CONTACT_ITEMS.map((item, idx) => {
        const cardStyle = {
          "--ct-c": item.accentVar,
          "--ct-grad": item.gradientVar,
          "--ct-i": idx + 1,
        };

        if (item.isEmail) {
          return (
            <div
              key={item.id}
              className={`ct-card ct-card--email ct-rise ${compact ? "is-compact" : ""}`}
              style={cardStyle}
            >
              <div className="ct-card-tile" aria-hidden="true">
                <ContactBrandIcon iconKey={item.iconKey} size={compact ? 20 : 22} />
              </div>

              <div className="ct-card-body">
                <span className="ct-card-label">{item.label}</span>
                <a href={item.href} className="ct-card-value ct-card-mailto">
                  {item.value}
                </a>
              </div>

              <button
                type="button"
                className={`ct-copy-chip ${copied ? "is-copied" : ""}`}
                onClick={() => handleCopyEmail(item.value)}
              >
                {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                <span>{copied ? "Copied" : item.actionLabel}</span>
              </button>

              <span className="sr-only" aria-live="polite">
                {copied ? "Email copied to clipboard" : ""}
              </span>
            </div>
          );
        }

        return (
          <a
            key={item.id}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noopener noreferrer" : undefined}
            className={`ct-card ct-rise ${compact ? "is-compact" : ""}`}
            style={cardStyle}
          >
            <div className="ct-card-tile" aria-hidden="true">
              <ContactBrandIcon iconKey={item.iconKey} size={compact ? 20 : 22} />
            </div>

            <div className="ct-card-body">
              <span className="ct-card-label">{item.label}</span>
              <span className="ct-card-value" title={item.value}>
                {item.value}
              </span>
              {!compact && (
                <span className="ct-card-action">
                  <span>{item.actionLabel}</span>
                  <ArrowRightIcon size={12} />
                </span>
              )}
            </div>

            <span className="ct-card-arrow" aria-hidden="true">
              <ArrowUpRightIcon size={16} />
            </span>
          </a>
        );
      })}
    </div>
  );
}
