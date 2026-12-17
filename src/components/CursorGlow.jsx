import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../hooks/useHeroShared";

export default function CursorGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const desktopQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 1024px)"
    );
    if (!desktopQuery.matches) return;

    let rafId = 0;
    let targetX = -200;
    let targetY = -200;

    const render = () => {
      rafId = 0;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${targetX - 200}px, ${targetY - 200}px, 0)`;
      }
    };

    const onMove = (e) => {
      if (e.pointerType === "touch" || !desktopQuery.matches) return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return <div className="cursor-glow" ref={glowRef} aria-hidden="true" />;
}
