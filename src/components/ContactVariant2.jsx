import { CONTACT_SUBLINE } from "../data/contact";
import ContactCards from "./ContactCards";
import ContactForm from "./ContactForm";

export default function ContactVariant2() {
  return (
    <div className="ct-v2-grid">
      <div className="ct-v2-left">
        <header className="ct-v2-head ct-rise" style={{ "--ct-i": 0 }}>
          <p className="ct-eyebrow">
            <span className="ct-eyebrow-dot" aria-hidden="true" />
            <span>reach.out()</span>
          </p>

          <h3 className="ct-heading ct-heading--v2">
            <span className="ct-heading-line">
              Have an <span className="ct-heading-grad">idea</span> in mind?
            </span>
            <span className="ct-heading-line ct-heading-italic">
              Let us talk.
            </span>
          </h3>

          <p className="ct-subline">{CONTACT_SUBLINE}</p>
        </header>

        <ContactCards compact />
      </div>

      <ContactForm />
    </div>
  );
}
