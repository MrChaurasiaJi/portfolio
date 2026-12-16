import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react";
import { getProviderTabs } from "../data/certificates";
import useCertFilter from "../hooks/useCertFilter";
import { CertProviderTabs } from "./CertShared";

const CertsGrid = lazy(() => import("./CertsGrid"));
const CertsFolders = lazy(() => import("./CertsFolders"));
const CertModal = lazy(() => import("./CertModal"));

function readInitialCertsVariant() {
  if (typeof document !== "undefined") {
    const val = document.documentElement.dataset.certs;
    if (val === "1" || val === "2") return val;
  }
  return "1";
}

export default function Certificates() {
  const [variant] = useState(readInitialCertsVariant);
  const [modalCertId, setModalCertId] = useState(null);
  const triggerElRef = useRef(null);

  const tabs = useMemo(() => getProviderTabs(), []);
  const {
    selectedProvider,
    renderedProvider,
    visibleCertificates,
    exitingIds,
    handleSelectProvider,
  } = useCertFilter("All");

  const handleOpenCert = useCallback((certId, triggerEl) => {
    triggerElRef.current = triggerEl || null;
    setModalCertId(certId);
  }, []);

  const handleCloseComplete = useCallback(() => {
    setModalCertId(null);
    const opener = triggerElRef.current;
    triggerElRef.current = null;
    if (opener && typeof opener.focus === "function") {
      requestAnimationFrame(() => opener.focus());
    }
  }, []);

  const modalIndex = useMemo(() => {
    if (!modalCertId) return -1;
    return visibleCertificates.findIndex((c) => c.id === modalCertId);
  }, [modalCertId, visibleCertificates]);

  const handleNavigate = useCallback(
    (nextIndex) => {
      const next = visibleCertificates[nextIndex];
      if (next) setModalCertId(next.id);
    },
    [visibleCertificates]
  );

  return (
    <section
      className={`certs-section certs-section--v${variant}`}
      id="certificates"
      aria-labelledby="certificates-heading"
    >
      <div className="certs-bg" aria-hidden="true">
        <div className="certs-blob certs-blob--1" />
        <div className="certs-blob certs-blob--2" />
        <div className="certs-bg-grid" />
      </div>

      <div className="certs-container">
        <header className="certs-header">
          <h2 className="certs-title" id="certificates-heading">
            Certi<span className="certs-title-grad">ficates</span>
          </h2>

          <CertProviderTabs
            tabs={tabs}
            activeProvider={selectedProvider}
            onSelect={handleSelectProvider}
          />
        </header>

        <Suspense
          fallback={<div className="certs-reserve" aria-hidden="true" />}
        >
          {variant === "1" && (
            <CertsGrid
              certificates={visibleCertificates}
              exitingIds={exitingIds}
              renderedProvider={renderedProvider}
              onOpenCert={handleOpenCert}
            />
          )}
          {variant === "2" && (
            <CertsFolders
              tabs={tabs}
              certificates={visibleCertificates}
              renderedProvider={renderedProvider}
              onSelectProvider={handleSelectProvider}
              onOpenCert={handleOpenCert}
            />
          )}
        </Suspense>
      </div>

      {modalCertId && modalIndex !== -1 && (
        <Suspense fallback={null}>
          <CertModal
            list={visibleCertificates}
            activeIndex={modalIndex}
            onNavigate={handleNavigate}
            onCloseComplete={handleCloseComplete}
          />
        </Suspense>
      )}
    </section>
  );
}
