import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import PROJECTS from "../data/projects";
import { prefersReducedMotion } from "../hooks/useHeroShared";

const ProjectDetailShowcase = lazy(() => import("./ProjectDetailShowcase"));
const ProjectDetailBento = lazy(() => import("./ProjectDetailBento"));

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])';

function readInitialDetailVariant() {
  if (typeof document !== "undefined") {
    const val = document.documentElement.dataset.detail;
    if (val === "1" || val === "2") return val;
  }
  return "1";
}

export default function ProjectDetails({
  projectId,
  originRect,
  onSelectProject,
  onCloseComplete,
}) {
  const [variant] = useState(readInitialDetailVariant);
  const [isClosing, setIsClosing] = useState(false);
  const [direction, setDirection] = useState("next");

  const backdropRef = useRef(null);
  const sheetRef = useRef(null);
  const scrollAreaRef = useRef(null);
  const closeBtnRef = useRef(null);
  const hasAnimatedOpenRef = useRef(false);
  const closeTimerRef = useRef(0);

  const activeIndex = Math.max(
    0,
    PROJECTS.findIndex((p) => p.id === projectId)
  );
  const activeProject = PROJECTS[activeIndex] || PROJECTS[0];

  const handleRequestClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);

    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    const reduced = prefersReducedMotion();

    if (sheet && !reduced && originRect) {
      const sheetRect = sheet.getBoundingClientRect();
      const dx = originRect.left + originRect.width / 2 - (sheetRect.left + sheetRect.width / 2);
      const dy = originRect.top + originRect.height / 2 - (sheetRect.top + sheetRect.height / 2);
      const sx = Math.max(0.25, Math.min(1, originRect.width / Math.max(1, sheetRect.width)));
      const sy = Math.max(0.25, Math.min(1, originRect.height / Math.max(1, sheetRect.height)));
      sheet.animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          {
            transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
            opacity: 0,
          },
        ],
        {
          duration: 300,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          fill: "forwards",
        }
      );
    } else if (sheet) {
      sheet.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduced ? 160 : 260,
        easing: "ease",
        fill: "forwards",
      });
    }

    if (backdrop) {
      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduced ? 160 : 280,
        easing: "ease",
        fill: "forwards",
      });
    }

    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = 0;
      onCloseComplete();
    }, reduced ? 160 : 300);
  }, [isClosing, originRect, onCloseComplete]);

  const handleSwitchProject = useCallback(
    (nextId, explicitDir) => {
      if (!nextId || nextId === activeProject.id) return;
      const nextIdx = PROJECTS.findIndex((p) => p.id === nextId);
      if (nextIdx === -1) return;
      const dir =
        explicitDir || (nextIdx >= activeIndex ? "next" : "prev");
      setDirection(dir);
      onSelectProject(nextId);
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({ top: 0, behavior: "auto" });
      }
    },
    [activeProject.id, activeIndex, onSelectProject]
  );

  // Scroll lock on <html> with scrollbar-width compensation (no page jump) & initial focus
  useEffect(() => {
    const html = document.documentElement;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlPaddingRight = html.style.paddingRight;
    const scrollbarW = window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    if (scrollbarW > 0) {
      html.style.paddingRight = `${scrollbarW}px`;
    }

    const focusTimer = requestAnimationFrame(() => {
      if (closeBtnRef.current) {
        closeBtnRef.current.focus();
      } else {
        sheetRef.current?.focus();
      }
    });

    return () => {
      cancelAnimationFrame(focusTimer);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      html.style.overflow = prevHtmlOverflow;
      html.style.paddingRight = prevHtmlPaddingRight;
    };
  }, []);

  // FLIP expand animation on first open
  useLayoutEffect(() => {
    if (hasAnimatedOpenRef.current) return;
    hasAnimatedOpenRef.current = true;

    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    if (!sheet) return;

    const reduced = prefersReducedMotion();

    if (backdrop) {
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: reduced ? 160 : 280,
        easing: "ease",
        fill: "backwards",
      });
    }

    if (reduced || !originRect) {
      sheet.animate(
        [
          { opacity: 0, transform: reduced ? "none" : "scale(0.96)" },
          { opacity: 1, transform: reduced ? "none" : "scale(1)" },
        ],
        {
          duration: reduced ? 160 : 320,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          fill: "backwards",
        }
      );
      return;
    }

    const sheetRect = sheet.getBoundingClientRect();
    const dx =
      originRect.left + originRect.width / 2 - (sheetRect.left + sheetRect.width / 2);
    const dy =
      originRect.top + originRect.height / 2 - (sheetRect.top + sheetRect.height / 2);
    const sx = Math.max(
      0.72,
      Math.min(0.96, originRect.width / Math.max(1, sheetRect.width))
    );
    const sy = Math.max(
      0.72,
      Math.min(0.96, originRect.height / Math.max(1, sheetRect.height))
    );

    sheet.animate(
      [
        {
          transform: `translate(${(dx * 0.25).toFixed(1)}px, ${(dy * 0.25).toFixed(1)}px) scale(${Math.min(0.96, Math.max(sx, sy)).toFixed(3)})`,
          opacity: 0,
        },
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
      ],
      {
        duration: 360,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        fill: "backwards",
      }
    );
  }, [originRect]);

  // Focus trap, Esc close, ArrowLeft/ArrowRight project switch
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleRequestClose();
        return;
      }

      if (e.key === "Tab") {
        const sheet = sheetRef.current;
        if (!sheet) return;
        const focusable = Array.from(
          sheet.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!sheet.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        // Avoid double-firing if a role="tab" inside the modal handles its own arrows
        if (e.target.closest('[role="tablist"]')) return;
        if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
        e.preventDefault();
        const delta = e.key === "ArrowRight" ? 1 : -1;
        const nextIdx = (activeIndex + delta + PROJECTS.length) % PROJECTS.length;
        handleSwitchProject(
          PROJECTS[nextIdx].id,
          delta > 0 ? "next" : "prev"
        );
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, handleRequestClose, handleSwitchProject]);

  const modalNode = (
    <div
      ref={backdropRef}
      className="pd-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleRequestClose();
      }}
    >
      <div
        ref={sheetRef}
        className={`pd-sheet pd-sheet--v${variant}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pd-dialog-title"
        tabIndex={-1}
      >
        <Suspense
          fallback={<div className="pd-loading" aria-hidden="true" />}
        >
          {variant === "1" && (
            <ProjectDetailShowcase
              projects={PROJECTS}
              activeProject={activeProject}
              activeIndex={activeIndex}
              direction={direction}
              closeBtnRef={closeBtnRef}
              scrollAreaRef={scrollAreaRef}
              onSelectProject={handleSwitchProject}
              onClose={handleRequestClose}
            />
          )}
          {variant === "2" && (
            <ProjectDetailBento
              projects={PROJECTS}
              activeProject={activeProject}
              activeIndex={activeIndex}
              direction={direction}
              closeBtnRef={closeBtnRef}
              scrollAreaRef={scrollAreaRef}
              onSelectProject={handleSwitchProject}
              onClose={handleRequestClose}
            />
          )}
        </Suspense>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalNode, document.body)
    : modalNode;
}
