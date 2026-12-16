import { useEffect, useMemo, useRef, useState } from "react";
import { filterCertificates, getCertYear } from "../data/certificates";
import { CertImage } from "./CertShared";
import { ArrowRightIcon } from "./Icons";

function ProviderFolders({ tabs, onSelectProvider }) {
  const providerTabs = tabs.filter((t) => t.id !== "All");

  return (
    <div className="cert-folders-grid">
      {providerTabs.map((tab, idx) => {
        const items = filterCertificates(tab.id);
        const previews = items.slice(0, 3);
        const accentColor = items[0]?.color || "var(--accent)";

        return (
          <button
            key={tab.id}
            type="button"
            className="cert-folder"
            style={{ "--c": accentColor, "--cert-i": idx }}
            onClick={() => onSelectProvider(tab.id)}
          >
            <div className="cert-folder-fan" aria-hidden="true">
              {previews.map((cert, pi) => (
                <div
                  key={cert.id}
                  className={`cert-folder-peek cert-folder-peek--${previews.length}-${pi}`}
                  style={{ "--pc": cert.color }}
                >
                  <CertImage cert={cert} compact />
                </div>
              ))}
            </div>

            <div className="cert-folder-front">
              <div className="cert-folder-tab" aria-hidden="true" />
              <div className="cert-folder-copy">
                <span className="cert-folder-name">{tab.label}</span>
                <span className="cert-folder-count">
                  {tab.count}{" "}
                  {tab.count === 1 ? "certificate" : "certificates"}
                </span>
              </div>
              <span className="cert-folder-arrow" aria-hidden="true">
                <ArrowRightIcon size={16} />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function FannedStackView({ certificates, onOpenCert }) {
  const stackRef = useRef(null);
  const [stageWidth, setStageWidth] = useState(640);
  const [activeId, setActiveId] = useState(() => certificates[certificates.length - 1]?.id || "");

  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;
    const measure = () => setStageWidth(el.clientWidth || 640);
    measure();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    ro?.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const displayCerts = useMemo(() => certificates.slice(0, 8), [certificates]);
  const defaultActive = displayCerts[displayCerts.length - 1] || certificates[0];
  const selectedCert =
    displayCerts.find((c) => c.id === activeId) || defaultActive;

  // Dynamic card spacing from available width so up to 8 cards fit fanned cleanly
  const count = displayCerts.length;
  const cardW = Math.min(248, Math.max(180, stageWidth * 0.36));
  const maxSpan = Math.max(0, stageWidth - cardW - 24);
  const stepX = count > 1 ? Math.min(118, maxSpan / (count - 1)) : 0;
  const totalSpan = stepX * Math.max(0, count - 1) + cardW;
  const startLeft = Math.max(0, (stageWidth - totalSpan) / 2);

  if (!selectedCert) return null;
  const year = getCertYear(selectedCert.date);

  return (
    <div className="cert-stack-layout">
      {/* Desktop fanned stack */}
      <div className="cert-stack-stage-wrap">
        <div ref={stackRef} className="cert-stack-stage">
          {displayCerts.map((cert, idx) => {
            const ratio = count > 1 ? idx / (count - 1) : 0.5;
            const angle = count > 1 ? -7 + ratio * 14 : 0;
            const left = startLeft + idx * stepX;
            const isFront = cert.id === selectedCert.id;

            return (
              <button
                key={cert.id}
                type="button"
                className={`cert-fan-card ${isFront ? "is-front" : ""}`}
                style={{
                  width: `${Math.round(cardW)}px`,
                  left: `${Math.round(left)}px`,
                  zIndex: isFront ? 40 : idx + 1,
                  "--c": cert.color,
                  "--fan-rot": `${angle.toFixed(2)}deg`,
                }}
                aria-label={`Open certificate: ${cert.title}`}
                onMouseEnter={() => setActiveId(cert.id)}
                onFocus={() => setActiveId(cert.id)}
                onClick={(e) => {
                  setActiveId(cert.id);
                  onOpenCert(cert.id, e.currentTarget);
                }}
              >
                <div className="cert-card-thumb">
                  <CertImage cert={cert} compact />
                  <span className="cert-card-badge">{cert.provider}</span>
                </div>
                <div className="cert-fan-meta">
                  <span className="cert-fan-title">{cert.title}</span>
                  <div className="cert-fan-foot">
                    <span>{cert.date}</span>
                    <span className="cert-fan-view">View</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile (<900px) scroll-snap carousel */}
        <div className="cert-fan-carousel">
          {certificates.map((cert) => {
            const isFront = cert.id === selectedCert.id;
            return (
              <button
                key={`mob-${cert.id}`}
                type="button"
                className={`cert-fan-card is-mobile ${isFront ? "is-front" : ""}`}
                style={{ "--c": cert.color }}
                aria-label={`Open certificate: ${cert.title}`}
                onFocus={() => setActiveId(cert.id)}
                onClick={(e) => {
                  setActiveId(cert.id);
                  onOpenCert(cert.id, e.currentTarget);
                }}
              >
                <div className="cert-card-thumb">
                  <CertImage cert={cert} compact />
                  <span className="cert-card-badge">{cert.provider}</span>
                </div>
                <div className="cert-fan-meta">
                  <span className="cert-fan-title">{cert.title}</span>
                  <div className="cert-fan-foot">
                    <span>{cert.date}</span>
                    <span className="cert-fan-view">View</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Sticky Detail Panel (~330px) */}
      <aside
        className="cert-stack-detail"
        style={{ "--c": selectedCert.color }}
        aria-live="polite"
      >
        <div key={selectedCert.id} className="cert-sd-inner">
          <div className="cert-sd-kicker">
            <span className="cert-provider-badge">{selectedCert.provider}</span>
            {year && <span className="cert-sd-year">{year}</span>}
          </div>

          <h3 className="cert-sd-title">{selectedCert.title}</h3>

          <div className="cert-sd-mono">
            <span>{selectedCert.date}</span>
            {selectedCert.credentialId ? (
              <span>ID {selectedCert.credentialId}</span>
            ) : (
              <span>Certificate</span>
            )}
          </div>

          <div className="cert-sd-preview">
            <CertImage cert={selectedCert} />
          </div>

          {selectedCert.skills?.length > 0 && (
            <div className="cert-skill-tags">
              {selectedCert.skills.map((skill) => (
                <span key={skill} className="cert-skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          )}

          <button
            type="button"
            className="cert-view-btn"
            onClick={(e) => onOpenCert(selectedCert.id, e.currentTarget)}
          >
            <span>View certificate</span>
            <ArrowRightIcon size={16} />
          </button>
        </div>
      </aside>
    </div>
  );
}

export default function CertsFolders({
  tabs,
  certificates,
  renderedProvider,
  onSelectProvider,
  onOpenCert,
}) {
  if (renderedProvider === "All") {
    return (
      <ProviderFolders tabs={tabs} onSelectProvider={onSelectProvider} />
    );
  }

  return (
    <FannedStackView
      key={renderedProvider}
      certificates={certificates}
      onOpenCert={onOpenCert}
    />
  );
}
