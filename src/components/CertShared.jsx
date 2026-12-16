import { useCallback, useLayoutEffect, useRef, useState } from "react";
import certFilesManifest from "virtual:cert-files";

const AVAILABLE_CERT_FILES = new Set(certFilesManifest || []);

export function CertPlaceholder({ cert, compact = false }) {
  return (
    <div
      className={`cert-ph ${compact ? "is-compact" : ""}`}
      style={{ "--c": cert.color }}
      aria-hidden="true"
    >
      <div className="cert-ph-frame">
        <div className="cert-ph-top">
          <span className="cert-ph-org">{cert.provider}</span>
          <span className="cert-ph-kicker">Certificate</span>
        </div>

        <div className="cert-ph-lines">
          <span className="cert-ph-line cert-ph-line--lg" />
          <span className="cert-ph-line cert-ph-line--md" />
          {!compact && <span className="cert-ph-line cert-ph-line--sm" />}
        </div>

        <div className="cert-ph-foot">
          <div className="cert-ph-meta">
            <span className="cert-ph-sig" />
            <span className="cert-ph-date">{cert.date}</span>
          </div>
          <span className="cert-ph-seal">
            <span className="cert-ph-seal-core" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function CertImage({
  cert,
  className = "",
  eager = false,
  compact = false,
  alt,
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const hasFile =
    Boolean(cert.image) &&
    AVAILABLE_CERT_FILES.has(cert.image) &&
    failedSrc !== cert.image;

  if (!hasFile) {
    return (
      <div className={`cert-media ${className}`}>
        <CertPlaceholder cert={cert} compact={compact} />
      </div>
    );
  }

  return (
    <div className={`cert-media ${className}`}>
      <img
        src={cert.image}
        alt={alt ?? `${cert.title} certificate from ${cert.provider}`}
        width={800}
        height={600}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="cert-img"
        onError={() => setFailedSrc(cert.image)}
      />
    </div>
  );
}

export function CertProviderTabs({ tabs, activeProvider, onSelect }) {
  const btnRefs = useRef({});
  const capsuleRef = useRef(null);

  const syncCapsule = useCallback(() => {
    const capsule = capsuleRef.current;
    const activeBtn = btnRefs.current[activeProvider];
    if (!capsule || !activeBtn) return;
    capsule.style.width = `${activeBtn.offsetWidth}px`;
    capsule.style.height = `${activeBtn.offsetHeight}px`;
    capsule.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
    capsule.style.opacity = "1";
  }, [activeProvider]);

  useLayoutEffect(() => {
    syncCapsule();
    window.addEventListener("resize", syncCapsule);
    return () => window.removeEventListener("resize", syncCapsule);
  }, [syncCapsule, tabs.length]);

  return (
    <div className="cert-tabs-scroll">
      <div
        className="cert-tabs"
        role="group"
        aria-label="Filter certificates by provider"
      >
        <span
          ref={capsuleRef}
          className="cert-tabs-capsule"
          aria-hidden="true"
        />
        {tabs.map((tab) => {
          const isActive = activeProvider === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                btnRefs.current[tab.id] = el;
              }}
              type="button"
              aria-pressed={isActive}
              className={`cert-tab ${isActive ? "is-active" : ""}`}
              onClick={() => onSelect(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="cert-tab-count">{tab.count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
