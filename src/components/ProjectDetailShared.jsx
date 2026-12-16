import { useEffect, useId, useRef } from "react";
import { prefersReducedMotion } from "../hooks/useHeroShared";
import { getFeatureIconKey, getMemberInitials } from "../utils/projectHelpers";
import {
  CreditCardIcon,
  DatabaseIcon,
  FileTextIcon,
  GridIcon,
  LayersIcon,
  MailIcon,
  SearchIcon,
  ShieldIcon,
  SparkleIcon,
} from "./Icons";

export function FeatureIcon({ text, size = 18 }) {
  const key = getFeatureIconKey(text);
  switch (key) {
    case "grid":
      return <GridIcon size={size} />;
    case "search":
      return <SearchIcon size={size} />;
    case "shield":
      return <ShieldIcon size={size} />;
    case "layers":
      return <LayersIcon size={size} />;
    case "mail":
      return <MailIcon size={size} />;
    case "credit-card":
      return <CreditCardIcon size={size} />;
    case "file":
      return <FileTextIcon size={size} />;
    case "database":
      return <DatabaseIcon size={size} />;
    case "sparkle":
    default:
      return <SparkleIcon size={size} />;
  }
}

export function MemberAvatarRing({ name, size = 56, animKey = "", compact = false }) {
  const gradId = useId();
  const initials = getMemberInitials(name);
  const r = size / 2 - 2.5;
  const circumference = 2 * Math.PI * r;

  return (
    <span
      className={`pd-avatar ${compact ? "is-compact" : ""}`}
      style={{ width: size, height: size }}
    >
      <svg
        key={animKey}
        className="pd-avatar-svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-2)" />
          </linearGradient>
        </defs>
        <circle
          className="pd-avatar-track"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={2}
          fill="none"
        />
        <circle
          className="pd-avatar-ring"
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#${gradId})`}
          strokeWidth={2.5}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{ "--ring-len": circumference }}
        />
      </svg>
      <span className="pd-avatar-initials">{initials}</span>
    </span>
  );
}

export function CountUpNumber({ value, triggerKey }) {
  const numRef = useRef(null);

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      el.textContent = String(value);
      return;
    }

    let rafId = 0;
    const duration = 680;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(value * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, triggerKey]);

  return (
    <span ref={numRef} className="pd-bento-num-val">
      {value}
    </span>
  );
}
