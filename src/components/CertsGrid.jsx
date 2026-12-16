import { useRef, useState } from "react";
import { useFlipList } from "../hooks/useFlipList";
import useTilt from "../hooks/useTilt";
import { CertImage } from "./CertShared";

const INITIAL_ALL_LIMIT = 8;

function CertGridCard({ cert, index, isExiting, onOpen }) {
  const { onMove, onLeave } = useTilt({ maxDeg: 5 });

  return (
    <button
      type="button"
      data-flip-id={cert.id}
      className={`cert-card ${isExiting ? "is-exiting" : ""}`}
      style={{ "--c": cert.color, "--cert-i": index }}
      aria-label={`Open certificate: ${cert.title}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={(e) => onOpen(cert.id, e.currentTarget)}
    >
      <div className="cert-card-thumb">
        <CertImage cert={cert} />
        <span className="cert-card-badge">{cert.provider}</span>
        <span className="cert-card-shine" aria-hidden="true" />
      </div>

      <div className="cert-card-meta">
        <h3 className="cert-card-title">{cert.title}</h3>
        <div className="cert-card-foot">
          <span>{cert.date}</span>
          {cert.credentialId && (
            <span className="cert-card-id">ID {cert.credentialId}</span>
          )}
        </div>
      </div>
    </button>
  );
}

export default function CertsGrid({
  certificates,
  exitingIds,
  renderedProvider,
  onOpenCert,
}) {
  const gridRef = useRef(null);
  const [expandedAll, setExpandedAll] = useState(false);

  const isAllView = renderedProvider === "All";
  const shouldCap = isAllView && !expandedAll && certificates.length > INITIAL_ALL_LIMIT;
  const shown = shouldCap
    ? certificates.slice(0, INITIAL_ALL_LIMIT)
    : certificates;

  useFlipList(gridRef, `${renderedProvider}-${expandedAll}`);

  return (
    <div className="cert-v1">
      <div ref={gridRef} className="cert-grid">
        {shown.map((cert, idx) => (
          <CertGridCard
            key={cert.id}
            cert={cert}
            index={idx}
            isExiting={exitingIds.has(cert.id)}
            onOpen={onOpenCert}
          />
        ))}
      </div>

      {isAllView && certificates.length > INITIAL_ALL_LIMIT && (
        <div className="cert-more-wrap">
          <button
            type="button"
            className="cert-more-btn"
            onClick={() => setExpandedAll((prev) => !prev)}
          >
            {expandedAll
              ? "Show fewer certificates"
              : `Show all ${certificates.length} certificates`}
          </button>
        </div>
      )}
    </div>
  );
}
