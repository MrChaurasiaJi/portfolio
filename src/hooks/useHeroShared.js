import { useCallback } from "react";

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Desktop-only subtle magnetic offset (up to 6px toward cursor) for primary hero buttons. */
export function useMagneticButton() {
  const onPointerMove = useCallback((e) => {
    if (prefersReducedMotion()) return;
    if (
      !window.matchMedia ||
      !window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)")
        .matches
    ) {
      return;
    }
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const rawX = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const rawY = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
    const dx = Math.max(-6, Math.min(6, rawX));
    const dy = Math.max(-6, Math.min(6, rawY));
    el.style.setProperty("--mag-x", `${dx.toFixed(1)}px`);
    el.style.setProperty("--mag-y", `${dy.toFixed(1)}px`);
  }, []);

  const onPointerLeave = useCallback((e) => {
    const el = e.currentTarget;
    el.style.setProperty("--mag-x", "0px");
    el.style.setProperty("--mag-y", "0px");
  }, []);

  return { onPointerMove, onPointerLeave };
}

/** Smoothly scrolls to a specific project card in the Work section. */
export function scrollToProject(projectId) {
  const target =
    document.getElementById(`project-${projectId}`) ||
    document.getElementById("work");
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "center",
  });
}
