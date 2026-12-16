import { lazy, Suspense, useRef, useState } from "react";
import HeroBackground from "./HeroBackground";

const HeroGraph = lazy(() => import("./HeroGraph"));
const HeroStack = lazy(() => import("./HeroStack"));
const HeroCentered = lazy(() => import("./HeroCentered"));

function readInitialHeroVariant() {
  if (typeof document !== "undefined") {
    const val = document.documentElement.dataset.hero;
    if (val === "1" || val === "2" || val === "3") {
      return val;
    }
  }
  return "1";
}

export default function Hero() {
  const [variant] = useState(readInitialHeroVariant);
  const heroRef = useRef(null);

  return (
    <section
      className={`hero hero--v${variant}`}
      id="top"
      ref={heroRef}
      aria-label="Introduction"
    >
      <HeroBackground containerRef={heroRef} />

      <div className="hero-container">
        <Suspense
          fallback={<div className="hero-reserve" aria-hidden="true" />}
        >
          {variant === "1" && <HeroGraph />}
          {variant === "2" && <HeroStack />}
          {variant === "3" && <HeroCentered />}
        </Suspense>
      </div>
    </section>
  );
}
