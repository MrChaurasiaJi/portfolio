import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../hooks/useHeroShared";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], .hero2-stat, .hero2-chip';

export default function CursorGlow() {
  const glowRef = useRef(null);
  const haloRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const desktopQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 1024px)"
    );
    if (!desktopQuery.matches) return;

    let rafId = 0;
    let targetX = -200;
    let targetY = -200;
    let haloX = -200;
    let haloY = -200;
    let isVisible = false;
    let isInteractive = false;

    const render = () => {
      rafId = 0;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${targetX - 200}px, ${targetY - 200}px, 0)`;
      }

      if (haloRef.current) {
        haloX += (targetX - haloX) * 0.22;
        haloY += (targetY - haloY) * 0.22;
        const scale = isInteractive ? 1.571 : 1;
        haloRef.current.style.transform = `translate3d(${(haloX - 14).toFixed(2)}px, ${(haloY - 14).toFixed(2)}px, 0) scale(${scale})`;
        haloRef.current.classList.toggle("is-visible", isVisible);
        haloRef.current.classList.toggle("is-hovering", isInteractive);

        const dx = Math.abs(targetX - haloX);
        const dy = Math.abs(targetY - haloY);
        if (isVisible && (dx > 0.25 || dy > 0.25)) {
          rafId = requestAnimationFrame(render);
        }
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onMove = (e) => {
      if (e.pointerType === "touch" || !desktopQuery.matches) return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isVisible) {
        haloX = targetX;
        haloY = targetY;
      }
      isVisible = true;
      isInteractive = Boolean(
        e.target && e.target.closest && e.target.closest(INTERACTIVE_SELECTOR)
      );
      schedule();
    };

    const onLeave = () => {
      isVisible = false;
      isInteractive = false;
      if (haloRef.current) {
        haloRef.current.classList.remove("is-visible", "is-hovering");
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div className="cursor-glow" ref={glowRef} aria-hidden="true" />
      <div className="cursor-halo" ref={haloRef} aria-hidden="true" />
    </>
  );
}
