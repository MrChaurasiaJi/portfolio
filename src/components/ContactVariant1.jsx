import { CONTACT_SUBLINE, LIVE_DEMOS } from "../data/contact";
import ContactCards from "./ContactCards";
import ContactForm from "./ContactForm";
import { ArrowUpRightIcon } from "./Icons";

export default function ContactVariant1() {
  return (
    <div className="ct-v1-grid">
      <div className="ct-v1-left">
        <header className="ct-sub-head ct-rise" style={{ "--ct-i": 0 }}>
          <p className="ct-eyebrow">
            <span className="ct-eyebrow-dot" aria-hidden="true" />
            <span>reach.out()</span>
          </p>

          <h3 className="ct-heading">
            <span className="ct-heading-line">
              Have an <span className="ct-heading-grad">idea</span> in mind?
            </span>
            <span className="ct-heading-line ct-heading-italic">
              Let us talk.
            </span>
          </h3>

          <p className="ct-subline">{CONTACT_SUBLINE}</p>
        </header>

        <ContactCards />

        <div className="ct-demos-strip ct-rise" style={{ "--ct-i": 4 }}>
          <span className="ct-demos-label">Live demos</span>
          <div className="ct-demos-chips">
            {LIVE_DEMOS.map((demo) => (
              <a
                key={demo.id}
                href={demo.href}
                target="_blank"
                rel="noopener noreferrer"
                className="ct-demo-chip"
              >
                <span>{demo.label}</span>
                <ArrowUpRightIcon size={13} />
              </a>
            ))}
          </div>
        </div>
      </div>

      <ContactForm fillHeight />
    </div>
  );
}
