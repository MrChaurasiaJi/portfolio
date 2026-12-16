import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { filterCertificates } from "../data/certificates";
import { prefersReducedMotion } from "./useHeroShared";

export default function useCertFilter(initialProvider = "All") {
  const [selectedProvider, setSelectedProvider] = useState(initialProvider);
  const [renderedProvider, setRenderedProvider] = useState(initialProvider);
  const [exitingIds, setExitingIds] = useState(() => new Set());
  const timerRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelectProvider = useCallback(
    (nextProvider) => {
      if (nextProvider === selectedProvider) return;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = 0;
      }

      setSelectedProvider(nextProvider);

      if (prefersReducedMotion()) {
        setExitingIds(new Set());
        setRenderedProvider(nextProvider);
        return;
      }

      const currentItems = filterCertificates(renderedProvider);
      const nextItems = filterCertificates(nextProvider);
      const nextIdSet = new Set(nextItems.map((c) => c.id));
      const leaving = new Set(
        currentItems.filter((c) => !nextIdSet.has(c.id)).map((c) => c.id)
      );

      if (leaving.size === 0) {
        setExitingIds(new Set());
        setRenderedProvider(nextProvider);
        return;
      }

      setExitingIds(leaving);
      timerRef.current = setTimeout(() => {
        timerRef.current = 0;
        setExitingIds(new Set());
        setRenderedProvider(nextProvider);
      }, 200);
    },
    [selectedProvider, renderedProvider]
  );

  const visibleCertificates = useMemo(
    () => filterCertificates(renderedProvider),
    [renderedProvider]
  );

  return {
    selectedProvider,
    renderedProvider,
    visibleCertificates,
    exitingIds,
    handleSelectProvider,
  };
}
