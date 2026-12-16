import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./useHeroShared";

export const STATUS_META = {
  live: { label: "LIVE", className: "is-live" },
  "in-progress": { label: "IN PROGRESS", className: "is-progress" },
  completed: { label: "COMPLETED", className: "is-completed" },
};

export const TYPE_LABELS = {
  single: "SOLO",
  group: "TEAM PROJECT",
};

/**
 * Simple FLIP animation tracker for visible project lists.
 */
export function useFlipList(containerRef, keyDeps) {
  const prevRectsRef = useRef(new Map());

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const nodes = Array.from(container.querySelectorAll("[data-flip-id]"));
    const nextRects = new Map();
    nodes.forEach((el) => {
      nextRects.set(el.dataset.flipId, el.getBoundingClientRect());
    });

    if (!prefersReducedMotion() && prevRectsRef.current.size > 0) {
      nodes.forEach((el, idx) => {
        const id = el.dataset.flipId;
        const prev = prevRectsRef.current.get(id);
        const next = nextRects.get(id);
        if (!prev) {
          el.animate(
            [
              { opacity: 0, transform: "translateY(16px) scale(0.98)" },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
            {
              duration: 320,
              delay: idx * 60,
              easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
              fill: "backwards",
            }
          );
          return;
        }
        const dx = prev.left - next.left;
        const dy = prev.top - next.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          el.animate(
            [
              { transform: `translate(${dx}px, ${dy}px)` },
              { transform: "translate(0, 0)" },
            ],
            {
              duration: 360,
              easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            }
          );
        }
      });
    }

    prevRectsRef.current = nextRects;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyDeps]);
}
