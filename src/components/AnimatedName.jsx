import { useRef, useCallback } from "react";
import { prefersReducedMotion } from "../hooks/useHeroShared";

/**
 * Single accessible <h1> name with per-letter wave hover lift (up to -6px)
 * and smooth surname gradient shift across all three hero variants.
 */
export default function AnimatedName({
  firstName,
  lastName,
  className = "",
  lineClassName = "",
  surnameLineClassName = "",
  inline = false,
}) {
  const charRefs = useRef([]);

  const clearWave = useCallback(() => {
    charRefs.current.forEach((el) => {
      if (el) el.style.setProperty("--wave-y", "0px");
    });
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (prefersReducedMotion() || e.pointerType === "touch") return;
    if (
      !window.matchMedia ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const px = e.clientX;
    charRefs.current.forEach((el) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const dist = Math.abs(px - cx);
      const radius = 92;
      const strength = Math.max(0, 1 - dist / radius);
      const lift = -(Math.pow(strength, 1.35) * 6);
      el.style.setProperty("--wave-y", `${lift.toFixed(2)}px`);
    });
  }, []);

  const firstChars = firstName.split("");
  const lastChars = lastName.split("");
  const lastTotal = Math.max(1, lastChars.length - 1);

  return (
    <h1
      className={`hero-name ${inline ? "hero-name--inline" : ""} ${className}`}
      aria-label={`${firstName} ${lastName}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={clearWave}
    >
      <span className={`hero-name-line ${lineClassName}`} aria-hidden="true">
        {firstChars.map((ch, idx) => (
          <span
            key={`f-${idx}`}
            className="hero-char-in"
            style={{ "--char-i": idx }}
          >
            <span
              ref={(el) => {
                charRefs.current[idx] = el;
              }}
              className="hero-char"
            >
              {ch}
            </span>
          </span>
        ))}
        {inline && <span className="hero-char-space">&nbsp;</span>}
      </span>

      <span
        className={`hero-name-line ${lineClassName} ${surnameLineClassName}`}
        aria-hidden="true"
      >
        {lastChars.map((ch, idx) => {
          const refIndex = firstChars.length + idx;
          return (
            <span
              key={`l-${idx}`}
              className="hero-char-in"
              style={{ "--char-i": refIndex }}
            >
              <span
                ref={(el) => {
                  charRefs.current[refIndex] = el;
                }}
                className="hero-char hero-char--grad"
                style={{
                  "--char-pos": `${(idx / lastTotal) * 100}%`,
                }}
              >
                {ch}
              </span>
            </span>
          );
        })}
      </span>
    </h1>
  );
}
