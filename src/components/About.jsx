import { lazy, Suspense, useState } from "react";

const AboutTimeline = lazy(() => import("./AboutTimeline"));
const AboutProfile = lazy(() => import("./AboutProfile"));

function readInitialAboutVariant() {
  if (typeof document !== "undefined") {
    const val = document.documentElement.dataset.about;
    if (val === "1" || val === "2") {
      return val;
    }
  }
  return "1";
}

export default function About() {
  const [variant] = useState(readInitialAboutVariant);

  return (
    <section
      className={`about-section about-section--v${variant}`}
      id="about"
      aria-labelledby="about-heading"
    >
      <div className="about-bg" aria-hidden="true">
        <div className="about-blob about-blob--1" />
        <div className="about-blob about-blob--2" />
        <div className="about-bg-grid" />
      </div>

      <div className="about-container">
        <header className="about-header">
          <p className="about-eyebrow">
            <span className="about-eyebrow-dot" aria-hidden="true" />
            <span>about.md</span>
          </p>
          <h2 className="about-title" id="about-heading">
            My <span className="about-title-grad">Journey</span>
          </h2>
        </header>

        <Suspense
          fallback={<div className="about-reserve" aria-hidden="true" />}
        >
          {variant === "1" && <AboutTimeline />}
          {variant === "2" && <AboutProfile />}
        </Suspense>
      </div>
    </section>
  );
}
