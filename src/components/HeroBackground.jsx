import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../hooks/useHeroShared";

const DEFAULT_DOT = { r: 167, g: 139, b: 250, a: 0.5 };
const DEFAULT_LINE = { r: 167, g: 139, b: 250, a: 0.16 };
const DEFAULT_CURSOR = { r: 244, g: 114, b: 182, a: 0.4 };
const LINK_DIST = 170;
const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
const POINTER_DIST = 180;
const POINTER_DIST_SQ = POINTER_DIST * POINTER_DIST;

function parseCssColor(value, fallback) {
  if (!value) return fallback;
  const trimmed = value.trim();
  const rgbaMatch = trimmed.match(
    /rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i
  );
  if (rgbaMatch) {
    return {
      r: Number(rgbaMatch[1]),
      g: Number(rgbaMatch[2]),
      b: Number(rgbaMatch[3]),
      a: rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1,
    };
  }
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    const n = parseInt(hex, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  return fallback;
}

function createDot(width, height) {
  const speed = 0.08 + Math.random() * 0.12;
  const angle = Math.random() * Math.PI * 2;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  };
}

function computeDotCount(width, height) {
  const area = width * height;
  if (width < 768) {
    return Math.min(34, Math.max(26, Math.round(area / 14000)));
  }
  return Math.min(90, Math.max(36, Math.round(area / 14000)));
}

export default function HeroBackground({ containerRef }) {
  const spotlightRef = useRef(null);
  const canvasRef = useRef(null);

  // Desktop subtle radial spotlight tracking
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const desktopQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 1024px)"
    );
    if (!desktopQuery.matches) return;

    let rafId = 0;
    let clientX = 0;
    let clientY = 0;

    const onPointerMove = (e) => {
      if (e.pointerType === "touch") return;
      clientX = e.clientX;
      clientY = e.clientY;
      if (rafId) return;

      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const containerEl = containerRef?.current;
        const spotEl = spotlightRef.current;
        if (!containerEl || !spotEl || !desktopQuery.matches) return;

        const rect = containerEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const xPct = (((clientX - rect.left) / rect.width) * 100).toFixed(2);
        const yPct = (((clientY - rect.top) / rect.height) * 100).toFixed(2);
        spotEl.style.setProperty("--spot-x", `${xPct}%`);
        spotEl.style.setProperty("--spot-y", `${yPct}%`);
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [containerRef]);

  // Interactive connected-dot network canvas reading --net-dot, --net-line, --net-cursor
  useEffect(() => {
    const canvas = canvasRef.current;
    const containerEl = containerRef?.current;
    if (!canvas || !containerEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    let reducedMotion = motionQuery.matches;
    let inView = true;
    let tabVisible = !document.hidden;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dots = [];
    let dotColor = DEFAULT_DOT;
    let lineColor = DEFAULT_LINE;
    let cursorColor = DEFAULT_CURSOR;

    const pointer = { x: 0, y: 0, active: false };

    const readThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      dotColor = parseCssColor(styles.getPropertyValue("--net-dot"), DEFAULT_DOT);
      lineColor = parseCssColor(
        styles.getPropertyValue("--net-line"),
        DEFAULT_LINE
      );
      cursorColor = parseCssColor(
        styles.getPropertyValue("--net-cursor"),
        DEFAULT_CURSOR
      );
    };

    const syncSizeAndDots = () => {
      const rect = containerEl.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      const dpr = window.devicePixelRatio || 1;

      const prevW = width || nextW;
      const prevH = height || nextH;
      width = nextW;
      height = nextH;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = computeDotCount(width, height);
      if (dots.length === 0) {
        dots = Array.from({ length: targetCount }, () =>
          createDot(width, height)
        );
      } else {
        const scaleX = width / prevW;
        const scaleY = height / prevH;
        dots.forEach((d) => {
          d.x = Math.max(0, Math.min(width, d.x * scaleX));
          d.y = Math.max(0, Math.min(height, d.y * scaleY));
        });
        while (dots.length < targetCount) {
          dots.push(createDot(width, height));
        }
        if (dots.length > targetCount) {
          dots.length = targetCount;
        }
      }
    };

    const drawFrame = (advanceMotion) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const canTrackPointer =
        advanceMotion && pointer.active && pointerQuery.matches;

      if (advanceMotion) {
        for (let i = 0; i < dots.length; i += 1) {
          const d = dots[i];
          d.x += d.vx;
          d.y += d.vy;

          if (d.x <= 0) {
            d.x = 0;
            d.vx = Math.abs(d.vx);
          } else if (d.x >= width) {
            d.x = width;
            d.vx = -Math.abs(d.vx);
          }

          if (d.y <= 0) {
            d.y = 0;
            d.vy = Math.abs(d.vy);
          } else if (d.y >= height) {
            d.y = height;
            d.vy = -Math.abs(d.vy);
          }

          if (canTrackPointer) {
            const dx = pointer.x - d.x;
            const dy = pointer.y - d.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 784 && distSq < POINTER_DIST_SQ) {
              const dist = Math.sqrt(distSq);
              const pull = 0.14 * (1 - dist / POINTER_DIST);
              d.x += (dx / dist) * pull;
              d.y += (dy / dist) * pull;
            }
          }
        }
      }

      // Edges between nearby dots
      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i += 1) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j += 1) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq >= LINK_DIST_SQ) continue;

          const dist = Math.sqrt(distSq);
          const alpha = lineColor.a * (1 - dist / LINK_DIST);
          if (alpha <= 0.004) continue;

          ctx.strokeStyle = `rgba(${lineColor.r}, ${lineColor.g}, ${lineColor.b}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Desktop pointer connection lines (using --net-cursor)
      if (canTrackPointer) {
        for (let i = 0; i < dots.length; i += 1) {
          const d = dots[i];
          const dx = pointer.x - d.x;
          const dy = pointer.y - d.y;
          const distSq = dx * dx + dy * dy;
          if (distSq >= POINTER_DIST_SQ) continue;

          const dist = Math.sqrt(distSq);
          const alpha = cursorColor.a * (1 - dist / POINTER_DIST);
          if (alpha <= 0.005) continue;

          ctx.strokeStyle = `rgba(${cursorColor.r}, ${cursorColor.g}, ${cursorColor.b}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      // Dots (single batched path)
      ctx.fillStyle = `rgba(${dotColor.r}, ${dotColor.g}, ${dotColor.b}, ${dotColor.a})`;
      ctx.beginPath();
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        ctx.moveTo(d.x + 2, d.y);
        ctx.arc(d.x, d.y, 2, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      if (reducedMotion || !inView || !tabVisible) {
        rafId = 0;
        return;
      }
      drawFrame(true);
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (reducedMotion) {
        stopLoop();
        drawFrame(false);
        return;
      }
      if (inView && tabVisible) {
        if (!rafId) {
          rafId = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };

    readThemeColors();
    syncSizeAndDots();
    drawFrame(false);
    syncLoop();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            syncSizeAndDots();
            if (reducedMotion || !inView || !tabVisible) {
              drawFrame(false);
            }
          })
        : null;
    ro?.observe(containerEl);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              inView = Boolean(entry?.isIntersecting);
              syncLoop();
            },
            { threshold: 0 }
          )
        : null;
    io?.observe(containerEl);

    const themeObserver = new MutationObserver(() => {
      readThemeColors();
      if (reducedMotion || !inView || !tabVisible) {
        drawFrame(false);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      syncLoop();
    };

    const onMotionChange = (e) => {
      reducedMotion = e.matches;
      syncLoop();
    };

    const onPointerMove = (e) => {
      if (reducedMotion || e.pointerType === "touch" || !pointerQuery.matches) {
        pointer.active = false;
        return;
      }
      const rect = containerEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerOut = () => {
      pointer.active = false;
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerOut);
    window.addEventListener("blur", onPointerOut);

    return () => {
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerOut);
      window.removeEventListener("blur", onPointerOut);
    };
  }, [containerRef]);

  return (
    <div className="hero-bg" aria-hidden="true">
      <div className="hero-blob hero-blob--1" />
      <div className="hero-blob hero-blob--2" />
      <div className="hero-blob hero-blob--3" />
      <div className="hero-bg-grid" />
      <canvas ref={canvasRef} className="hero-bg-network" />
      <div ref={spotlightRef} className="hero-bg-spotlight" />
    </div>
  );
}
