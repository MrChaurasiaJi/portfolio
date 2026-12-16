import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks/useHeroShared";
import SolarSystemBackground from "./SolarSystemBackground";

const ContactVariant1 = lazy(() => import("./ContactVariant1"));
const ContactVariant2 = lazy(() => import("./ContactVariant2"));

function readInitialContactVariant() {
  if (typeof document !== "undefined") {
    const val = document.documentElement.dataset.contact;
    if (val === "1" || val === "2") return val;
  }
  return "1";
}

export default function Contact() {
  const [variant] = useState(readInitialContactVariant);
  const sectionRef = useRef(null);
  const rafRef = useRef(0);

  const [entered, setEntered] = useState(() => prefersReducedMotion());
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== "undefined" ? document.hidden : false
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => {
        setEntered(true);
        setInView(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setEntered(true);
      },
      { rootMargin: "120px 0px", threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (prefersReducedMotion() || e.pointerType === "touch") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const el = sectionRef.current;
    if (!el) return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (clientX - r.left) / r.width - 0.5;
      const ny = (clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--sys-px", `${(-nx * 28).toFixed(1)}px`);
      el.style.setProperty("--sys-py", `${(-ny * 28).toFixed(1)}px`);
      el.style.setProperty("--star-px", `${(nx * 12).toFixed(1)}px`);
      el.style.setProperty("--star-py", `${(ny * 12).toFixed(1)}px`);
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    el.style.setProperty("--sys-px", "0px");
    el.style.setProperty("--sys-py", "0px");
    el.style.setProperty("--star-px", "0px");
    el.style.setProperty("--star-py", "0px");
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className={`ct-section ct-section--v${variant} ${
        entered ? "is-entered" : ""
      }`}
      aria-labelledby="contact-heading"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <SolarSystemBackground paused={!inView || tabHidden} />

      <div className="ct-container">
        <header className="ct-section-header">
          <h2 className="ct-section-title" id="contact-heading">
            Contact
          </h2>
          <span className="ct-section-underline" aria-hidden="true" />
        </header>

        <Suspense fallback={<div className="ct-reserve" aria-hidden="true" />}>
          {variant === "1" && <ContactVariant1 />}
          {variant === "2" && <ContactVariant2 />}
        </Suspense>
      </div>
    </section>
  );
}
