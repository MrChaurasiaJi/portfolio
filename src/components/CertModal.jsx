import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { prefersReducedMotion } from "../hooks/useHeroShared";
import { CertImage } from "./CertShared";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "./Icons";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function CertModal({
  list,
  activeIndex,
  onNavigate,
  onCloseComplete,
}) {
  const backdropRef = useRef(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closeTimerRef = useRef(0);
  const hasAnimatedOpenRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, panX: 0, panY: 0, moved: false });

  const [isClosing, setIsClosing] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [copiedId, setCopiedId] = useState("");
  const copyTimerRef = useRef(0);

  const safeIndex = list.length > 0 ? Math.max(0, Math.min(activeIndex, list.length - 1)) : 0;
  const cert = list[safeIndex];
  const hasMultiple = list.length > 1;

  const resetZoom = useCallback(() => {
    setZoomed(false);
    setPan({ x: 0, y: 0 });
  }, []);

  const handleGoPrev = useCallback(() => {
    if (!hasMultiple) return;
    resetZoom();
    onNavigate((safeIndex - 1 + list.length) % list.length);
  }, [hasMultiple, list.length, onNavigate, resetZoom, safeIndex]);

  const handleGoNext = useCallback(() => {
    if (!hasMultiple) return;
    resetZoom();
    onNavigate((safeIndex + 1) % list.length);
  }, [hasMultiple, list.length, onNavigate, resetZoom, safeIndex]);

  const handleRequestClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);

    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    const reduced = prefersReducedMotion();

    if (dialog) {
      dialog.animate(
        reduced
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { opacity: 1, transform: "translateY(0) scale(1)" },
              { opacity: 0, transform: "translateY(12px) scale(0.94)" },
            ],
        {
          duration: reduced ? 160 : 250,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          fill: "forwards",
        }
      );
    }

    if (backdrop) {
      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduced ? 160 : 240,
        easing: "ease",
        fill: "forwards",
      });
    }

    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = 0;
      onCloseComplete();
    }, reduced ? 160 : 250);
  }, [isClosing, onCloseComplete]);

  // Body/html scroll lock with scrollbar compensation & initial focus
  useEffect(() => {
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const prevPaddingRight = html.style.paddingRight;
    const scrollbarW = window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    if (scrollbarW > 0) {
      html.style.paddingRight = `${scrollbarW}px`;
    }

    const focusTimer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(focusTimer);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      html.style.overflow = prevOverflow;
      html.style.paddingRight = prevPaddingRight;
    };
  }, []);

  // Open animation
  useLayoutEffect(() => {
    if (hasAnimatedOpenRef.current) return;
    hasAnimatedOpenRef.current = true;
    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    const reduced = prefersReducedMotion();

    if (backdrop) {
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: reduced ? 160 : 240,
        easing: "ease",
        fill: "backwards",
      });
    }

    if (dialog) {
      dialog.animate(
        reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: "translateY(12px) scale(0.94)" },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
        {
          duration: reduced ? 160 : 250,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          fill: "backwards",
        }
      );
    }
  }, []);

  // Keyboard navigation + focus trap
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleRequestClose();
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleGoPrev();
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleGoNext();
        return;
      }

      if (e.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!dialog.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [handleGoNext, handleGoPrev, handleRequestClose]);

  const handleCopyId = async () => {
    if (!cert?.credentialId) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cert.credentialId);
      }
    } catch {
      // Clipboard blocked in restricted context
    }
    setCopiedId(cert.id);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedId(""), 1600);
  };

  const handleStagePointerDown = (e) => {
    dragRef.current = {
      active: zoomed,
      startX: e.clientX,
      startY: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
    if (zoomed) {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
  };

  const handleStagePointerMove = (e) => {
    if (!dragRef.current.active || !zoomed) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const maxPan = 220;
    setPan({
      x: Math.max(-maxPan, Math.min(maxPan, dragRef.current.panX + dx)),
      y: Math.max(-maxPan, Math.min(maxPan, dragRef.current.panY + dy)),
    });
  };

  const handleStagePointerUp = (e) => {
    const didMove = dragRef.current.moved;
    dragRef.current.active = false;
    if (zoomed) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    if (!didMove) {
      if (zoomed) {
        resetZoom();
      } else {
        setZoomed(true);
      }
    }
  };

  if (!cert) return null;

  const isCopied = copiedId === cert.id;

  const modalNode = (
    <div
      ref={backdropRef}
      className="cert-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleRequestClose();
      }}
    >
      <div
        ref={dialogRef}
        className="cert-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cert-modal-title"
        style={{ "--c": cert.color }}
        tabIndex={-1}
      >
        <div className="cert-modal-body">
          {/* Left: Large Zoomable / Pannable Image Panel (~62%) */}
          <div className="cert-modal-stage">
            <div
              className={`cert-modal-zoom-wrap ${zoomed ? "is-zoomed" : ""}`}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={() => {
                dragRef.current.active = false;
              }}
              role="button"
              tabIndex={0}
              aria-label={
                zoomed ? "Zoom out certificate preview" : "Zoom in certificate preview"
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (zoomed) resetZoom();
                  else setZoomed(true);
                }
              }}
            >
              <div
                className="cert-modal-zoom-inner"
                style={{
                  transform: zoomed
                    ? `translate(${pan.x}px, ${pan.y}px) scale(1.8)`
                    : "translate(0, 0) scale(1)",
                }}
              >
                <CertImage
                  cert={cert}
                  eager
                  className="cert-modal-media"
                  alt={`${cert.title} certificate from ${cert.provider}`}
                />
              </div>
            </div>

            <button
              type="button"
              className="cert-zoom-btn"
              onClick={() => (zoomed ? resetZoom() : setZoomed(true))}
              aria-label={zoomed ? "Reset zoom" : "Zoom in"}
            >
              {zoomed ? <ZoomOutIcon size={15} /> : <ZoomInIcon size={15} />}
              <span>{zoomed ? "1x" : "1.8x"}</span>
            </button>
          </div>

          {/* Right: Certificate Details (~38%) */}
          <div className="cert-modal-info">
            <div className="cert-modal-info-head">
              <span className="cert-provider-badge">{cert.provider}</span>
              <button
                ref={closeBtnRef}
                type="button"
                className="cert-modal-close"
                aria-label="Close certificate popup"
                onClick={handleRequestClose}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <h3 id="cert-modal-title" className="cert-modal-title">
              {cert.title}
            </h3>

            <p className="cert-modal-date">{cert.date}</p>

            {cert.credentialId && (
              <div className="cert-id-box">
                <div className="cert-id-copy-wrap">
                  <span className="cert-id-label">CREDENTIAL ID</span>
                  <span className="cert-id-val">{cert.credentialId}</span>
                </div>
                <button
                  type="button"
                  className={`cert-copy-btn ${isCopied ? "is-copied" : ""}`}
                  onClick={handleCopyId}
                  aria-label="Copy credential ID"
                >
                  {isCopied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  <span>{isCopied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            )}

            {cert.skills?.length > 0 && (
              <div className="cert-modal-skills">
                <span className="cert-id-label">SKILLS</span>
                <div className="cert-skill-tags">
                  {cert.skills.map((skill) => (
                    <span key={skill} className="cert-skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(cert.verifyUrl || cert.pdf) && (
              <div className="cert-modal-actions">
                {cert.verifyUrl && (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-action-btn cert-action-btn--primary"
                  >
                    <span>Verify certificate</span>
                    <ArrowUpRightIcon size={15} />
                  </a>
                )}
                {cert.pdf && (
                  <a
                    href={cert.pdf}
                    download
                    className="cert-action-btn cert-action-btn--secondary"
                  >
                    <DownloadIcon size={15} />
                    <span>Download</span>
                  </a>
                )}
              </div>
            )}

            <div className="cert-modal-nav">
              <button
                type="button"
                className="cert-nav-btn"
                onClick={handleGoPrev}
                disabled={!hasMultiple}
                aria-label="Previous certificate"
              >
                <ChevronLeftIcon size={16} />
                <span>Prev</span>
              </button>

              <span className="cert-modal-counter">
                {safeIndex + 1} / {list.length}
              </span>

              <button
                type="button"
                className="cert-nav-btn"
                onClick={handleGoNext}
                disabled={!hasMultiple}
                aria-label="Next certificate"
              >
                <span>Next</span>
                <ChevronRightIcon size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalNode, document.body)
    : modalNode;
}
