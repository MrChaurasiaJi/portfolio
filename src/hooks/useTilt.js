import { useCallback, useRef } from "react";
import { prefersReducedMotion } from "./useHeroShared";

/**
 * Desktop-only pointer spotlight (--mx, --my) and subtle 3D tilt (max 5deg)
 * written to --rx / --ry CSS variables for GPU-composited card transforms.
 */
export default function useTilt({ maxDeg = 5 } = {}) {
  const ref = useRef(null);
  const rafRef = useRef(0);

  const onMove = useCallback(
    (e) => {
      if (prefersReducedMotion() || e.pointerType === "touch") return;
      if (
        typeof window !== "undefined" &&
        window.matchMedia &&
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches
      ) {
        return;
      }

      const target = e.currentTarget;
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (!target) return;
        const r = target.getBoundingClientRect();
        if (!r.width || !r.height) return;

        const x = Math.max(-0.5, Math.min(0.5, (clientX - r.left) / r.width - 0.5));
        const y = Math.max(-0.5, Math.min(0.5, (clientY - r.top) / r.height - 0.5));
        const rx = (-y * maxDeg * 2).toFixed(2);
        const ry = (x * maxDeg * 2).toFixed(2);
        const mx = `${((x + 0.5) * 100).toFixed(1)}%`;
        const my = `${((y + 0.5) * 100).toFixed(1)}%`;

        target.style.setProperty("--mx", mx);
        target.style.setProperty("--my", my);
        target.style.setProperty("--rx", `${rx}deg`);
        target.style.setProperty("--ry", `${ry}deg`);
      });
    },
    [maxDeg]
  );

  const onLeave = useCallback((e) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const target = e?.currentTarget;
    if (!target) return;
    target.style.setProperty("--rx", "0deg");
    target.style.setProperty("--ry", "0deg");
  }, []);

  return { ref, onMove, onLeave };
}
