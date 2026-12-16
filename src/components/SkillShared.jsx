import { useCallback, useLayoutEffect, useRef } from "react";
import { getSkillProjects } from "../data/skills";

export function SkillFilterTabs({ options, activeCategory, onSelect }) {
  const btnRefs = useRef({});
  const capsuleRef = useRef(null);

  const syncCapsule = useCallback(() => {
    const capsule = capsuleRef.current;
    const activeBtn = btnRefs.current[activeCategory];
    if (!capsule || !activeBtn) return;
    capsule.style.width = `${activeBtn.offsetWidth}px`;
    capsule.style.height = `${activeBtn.offsetHeight}px`;
    capsule.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
    capsule.style.opacity = "1";
  }, [activeCategory]);

  useLayoutEffect(() => {
    syncCapsule();
    window.addEventListener("resize", syncCapsule);
    return () => window.removeEventListener("resize", syncCapsule);
  }, [syncCapsule]);

  return (
    <div
      className="sk-filter-bar"
      role="group"
      aria-label="Filter skills by category"
    >
      <span ref={capsuleRef} className="sk-filter-capsule" aria-hidden="true" />
      {options.map((cat) => {
        const isActive = activeCategory === cat;
        return (
          <button
            key={cat}
            ref={(el) => {
              btnRefs.current[cat] = el;
            }}
            type="button"
            aria-pressed={isActive}
            className={`sk-filter-btn ${isActive ? "is-active" : ""}`}
            onClick={() => onSelect(cat)}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}

export function SkillUsedContent({ skill, headingMode = "used" }) {
  const projects = getSkillProjects(skill);
  const count = projects.length;

  if (count === 0) {
    return (
      <div className="sk-used-block">
        <span className="sk-used-note">{skill.statusNote || skill.note}</span>
      </div>
    );
  }

  const label =
    headingMode === "count"
      ? `USED IN ${count} ${count === 1 ? "PROJECT" : "PROJECTS"}`
      : "USED IN";

  return (
    <div className="sk-used-block">
      <span className="sk-used-label">{label}</span>
      <div className="sk-used-chips">
        {projects.map((proj) => (
          <span key={proj.id} className="sk-used-chip">
            {proj.title}
          </span>
        ))}
      </div>
    </div>
  );
}
