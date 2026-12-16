import { useState, useEffect, useRef, useCallback } from "react";
import {
  ABOUT_CHAPTERS,
  ABOUT_MILESTONES,
  ABOUT_PROFILE,
  ABOUT_SKILL_ITEMS,
} from "../data/about";
import { prefersReducedMotion } from "../hooks/useHeroShared";
import useInView from "../hooks/useInView";
import useTilt from "../hooks/useTilt";
import { MilestoneIcon, RichTextTokens } from "./AboutShared";

export default function AboutProfile() {
  const [wrapRef, inView] = useInView(0.1);
  const { onMove: cardTiltMove, onLeave: cardTiltLeave } = useTilt({ maxDeg: 4 });

  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [focusedSkill, setFocusedSkill] = useState(null);
  const [pinnedSkill, setPinnedSkill] = useState(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [hoveredChapterIdx, setHoveredChapterIdx] = useState(null);
  const [canHover, setCanHover] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );

  const chaptersColRef = useRef(null);
  const railFillRef = useRef(null);
  const chapterRefs = useRef([]);

  const activeSkill = hoveredSkill || focusedSkill || pinnedSkill;
  const activeSkillItem = activeSkill
    ? ABOUT_SKILL_ITEMS.find((s) => s.name === activeSkill)
    : null;

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onChange = (e) => {
      setCanHover(e.matches);
      if (!e.matches) {
        setHoveredSkill(null);
        setHoveredChapterIdx(null);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Escape key clears pinned or focused skill highlight
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && (pinnedSkill || focusedSkill)) {
        setPinnedSkill(null);
        setFocusedSkill(null);
        if (
          document.activeElement &&
          document.activeElement.classList?.contains("about-skill-btn")
        ) {
          document.activeElement.blur();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pinnedSkill, focusedSkill]);

  // IntersectionObserver + scroll progress rail (transform: scaleY, zero layout work)
  const updateRailAndActiveChapter = useCallback(() => {
    const colEl = chaptersColRef.current;
    const railEl = railFillRef.current;
    if (colEl && railEl) {
      if (prefersReducedMotion()) {
        railEl.style.transform = "scaleY(1)";
      } else {
        const rect = colEl.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const focusY = vh * 0.52;
        const raw = (focusY - rect.top) / Math.max(1, rect.height);
        const clamped = Math.max(0.08, Math.min(1, raw));
        railEl.style.transform = `scaleY(${clamped.toFixed(4)})`;
      }
    }

    const vh = window.innerHeight || 900;
    const center = vh * 0.48;
    let bestIdx = 0;
    let bestDist = Infinity;

    chapterRefs.current.forEach((el, idx) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    setActiveChapterIdx(bestIdx);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateRailAndActiveChapter();
      });
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(onScroll, {
            rootMargin: "-25% 0px -25% 0px",
            threshold: [0, 0.25, 0.5, 0.75, 1],
          })
        : null;

    chapterRefs.current.forEach((el) => {
      if (el && observer) observer.observe(el);
    });

    rafId = requestAnimationFrame(() => {
      rafId = 0;
      updateRailAndActiveChapter();
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [updateRailAndActiveChapter]);

  return (
    <div
      ref={wrapRef}
      className={`about-v2 ${inView ? "is-in-view" : ""} ${
        activeSkill ? "has-active-skill" : ""
      }`}
    >
      {/* LEFT: STICKY PROFILE CARD */}
      <aside className="about-v2-left" aria-label="Developer profile summary">
        <div
          className="about-profile-card"
          onMouseMove={cardTiltMove}
          onMouseLeave={cardTiltLeave}
        >
          <span className="card-spotlight-glare" aria-hidden="true" />
          <span className="card-hairline" aria-hidden="true" />

          <div className="about-profile-head">
            <div className="about-avatar-ring" aria-hidden="true">
              <div className="about-avatar-inner">
                {ABOUT_PROFILE.photoUrl ? (
                  <img
                    src={ABOUT_PROFILE.photoUrl}
                    alt={ABOUT_PROFILE.name}
                    className="about-avatar-img"
                  />
                ) : (
                  <span className="about-avatar-mono">
                    {ABOUT_PROFILE.monogram}
                  </span>
                )}
              </div>
            </div>
            <div className="about-profile-meta">
              <h3 className="about-profile-name">{ABOUT_PROFILE.name}</h3>
              <p className="about-profile-role">{ABOUT_PROFILE.role}</p>
            </div>
          </div>

          <div className="about-facts-list">
            {ABOUT_MILESTONES.map((item) => {
              const isMatched =
                Boolean(activeSkill) &&
                item.relatedSkills.some(
                  (s) => s.toLowerCase() === activeSkill.toLowerCase()
                );

              return (
                <div
                  key={item.id}
                  className={`about-fact-row ${isMatched ? "is-matched" : ""}`}
                  style={{ "--ms-color": item.colorVar }}
                >
                  {isMatched && (
                    <span
                      key={activeSkill}
                      className="about-fact-pulse"
                      aria-hidden="true"
                    />
                  )}
                  <span className="about-fact-icon" aria-hidden="true">
                    <MilestoneIcon icon={item.icon} size={17} />
                  </span>
                  <div className="about-fact-body">
                    <span className="about-fact-label">{item.factLabel}</span>
                    <span className="about-fact-val">
                      <RichTextTokens
                        tokens={item.factTokens}
                        activeSkill={activeSkill}
                      />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="about-profile-divider" aria-hidden="true" />

          <div className="about-skills-interactive">
            <p className="about-skills-hint">
              HOVER A SKILL TO SEE WHERE IT APPEARS
            </p>
            <div
              className="about-skill-chips"
              role="group"
              aria-label="Interactive skills filter"
            >
              {ABOUT_SKILL_ITEMS.map((skill) => {
                const isPinned = pinnedSkill === skill.name;
                const isActive = activeSkill === skill.name;

                return (
                  <button
                    key={skill.name}
                    type="button"
                    aria-pressed={isPinned}
                    className={`about-skill-btn ${isActive ? "is-active" : ""} ${
                      isPinned ? "is-pinned" : ""
                    }`}
                    style={{ "--tech-color": skill.colorVar }}
                    onMouseEnter={() => {
                      if (canHover) setHoveredSkill(skill.name);
                    }}
                    onMouseLeave={() => {
                      if (canHover) setHoveredSkill(null);
                    }}
                    onFocus={() => setFocusedSkill(skill.name)}
                    onBlur={() => setFocusedSkill(null)}
                    onClick={() =>
                      setPinnedSkill((prev) =>
                        prev === skill.name ? null : skill.name
                      )
                    }
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
            <p className="about-skill-caption" role="status" aria-live="polite">
              {activeSkillItem ? (
                <>
                  <span
                    className="about-skill-caption-dot"
                    style={{ "--tech-color": activeSkillItem.colorVar }}
                    aria-hidden="true"
                  />
                  <span>{activeSkillItem.caption}</span>
                </>
              ) : (
                <span className="about-skill-caption-idle">
                  Click or hover any skill to trace it in my story
                </span>
              )}
            </p>
          </div>
        </div>
      </aside>

      {/* RIGHT: PROGRESS RAIL + 4 CHAPTERS */}
      <div ref={chaptersColRef} className="about-v2-chapters">
        <div className="about-v2-rail" aria-hidden="true">
          <div className="about-v2-rail-track" />
          <div ref={railFillRef} className="about-v2-rail-fill" />
        </div>

        <div className="about-chapters-list">
          {ABOUT_CHAPTERS.map((ch, idx) => {
            const isActive =
              activeChapterIdx === idx ||
              (canHover && hoveredChapterIdx === idx);

            return (
              <article
                key={ch.id}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                className={`about-chapter ${isActive ? "is-active" : ""}`}
                style={{
                  "--ms-color": ch.colorVar,
                  "--ch-i": idx,
                }}
                onMouseEnter={() => {
                  if (canHover) setHoveredChapterIdx(idx);
                }}
                onMouseLeave={() => {
                  if (canHover) setHoveredChapterIdx(null);
                }}
              >
                <span className="about-chapter-dot" aria-hidden="true" />
                <div className="about-chapter-head">
                  <span className="about-chapter-num">{ch.id}</span>
                  <h3 className="about-chapter-title">{ch.title}</h3>
                </div>
                <p className="about-chapter-text">
                  <RichTextTokens
                    tokens={ch.tokens}
                    activeSkill={activeSkill}
                  />
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
