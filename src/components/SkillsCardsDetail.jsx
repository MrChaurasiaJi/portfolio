import { useEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORY_BADGES,
  CATEGORY_COLORS,
  getCategoryCounts,
  getProjectSkills,
  getRelatedSkills,
  getSkillProjects,
  GRAPH_PROJECTS,
  SKILL_CATEGORIES,
} from "../data/skills";
import { useFlipList } from "../hooks/useFlipList";
import { prefersReducedMotion } from "../hooks/useHeroShared";
import useTilt from "../hooks/useTilt";
import SkillLogo from "./SkillLogo";

function CountUpNumber({ target }) {
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = target;
    if (startVal === target || prefersReducedMotion()) {
      const raf = requestAnimationFrame(() => setDisplay(target));
      return () => cancelAnimationFrame(raf);
    }

    let rafId = 0;
    const duration = 360;
    const startTime = performance.now();

    const tick = (now) => {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(startVal + (target - startVal) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target]);

  return <span className="sk-dp-overview-num">{display}</span>;
}

function CompactSkillCard({
  skill,
  index,
  isExiting,
  isHighlighted,
  isDimmed,
  onEnter,
  onLeave,
  onClick,
}) {
  const { onMove, onLeave: onTiltLeave } = useTilt({ maxDeg: 6 });
  const numLabel = String(index + 1).padStart(2, "0");
  const badge = CATEGORY_BADGES[skill.category] || skill.category;

  return (
    <article
      data-flip-id={skill.id}
      tabIndex={0}
      className={`sk-card ${isExiting ? "is-exiting" : ""} ${
        isHighlighted ? "is-highlighted" : ""
      } ${isDimmed ? "is-dimmed" : ""}`}
      style={{ "--c": skill.color, "--sk-i": index }}
      onMouseMove={onMove}
      onMouseEnter={() => onEnter(skill)}
      onMouseLeave={(e) => {
        onTiltLeave(e);
        onLeave(skill);
      }}
      onFocus={() => onEnter(skill)}
      onBlur={() => onLeave(skill)}
      onClick={() => onClick(skill)}
    >
      <span className="sk-card-topline" aria-hidden="true" />
      <span className="sk-card-spotlight" aria-hidden="true" />
      <span className="sk-card-shine" aria-hidden="true" />

      <div className="sk-card-head">
        <span className="sk-card-num" aria-hidden="true">
          {numLabel}
        </span>
        <span className="sk-card-badge">{badge}</span>
      </div>

      <div className="sk-card-body">
        <div className="sk-icon-tile">
          <span className="sk-icon-tile-glow" aria-hidden="true" />
          <SkillLogo skill={skill} size={28} delayIndex={index} />
        </div>

        <h3
          className="sk-card-name"
          title={skill.label !== skill.name ? skill.name : undefined}
        >
          {skill.label}
        </h3>
      </div>
    </article>
  );
}

function SkillDetailPanel({
  activeSkill,
  activeIndex,
  visibleCount,
  selectedCategory,
  onSelectCategory,
  onHoverProject,
  onLeaveProject,
  onHoverRelated,
  onLeaveRelated,
  onPickSkill,
}) {
  const categoryCounts = useMemo(() => getCategoryCounts(), []);
  const projectSummaries = useMemo(
    () =>
      GRAPH_PROJECTS.map((proj) => ({
        ...proj,
        skills: getProjectSkills(proj.id),
      })),
    []
  );

  if (activeSkill) {
    const badge = CATEGORY_BADGES[activeSkill.category] || activeSkill.category;
    const indexStr = `${String(Math.max(1, activeIndex + 1)).padStart(
      2,
      "0"
    )} / ${String(visibleCount).padStart(2, "0")}`;
    const projects = getSkillProjects(activeSkill);
    const related = getRelatedSkills(activeSkill);

    return (
      <aside
        className="sk-detail-panel is-skill"
        style={{ "--c": activeSkill.color }}
        aria-live="polite"
        aria-label="Selected skill details"
      >
        <span className="sk-card-topline" aria-hidden="true" />
        <div key={activeSkill.id} className="sk-dp-content">
          <div className="sk-dp-top">
            <div className="sk-dp-tile">
              <span className="sk-dp-tile-glow" aria-hidden="true" />
              <SkillLogo skill={activeSkill} size={62} delayIndex={0} />
            </div>

            <div className="sk-dp-meta">
              <div className="sk-dp-badges">
                <span className="sk-card-badge">{badge}</span>
                <span className="sk-dp-index">{indexStr}</span>
              </div>
              <h3 className="sk-dp-title">{activeSkill.name}</h3>
            </div>
          </div>

          <p className="sk-dp-note">{activeSkill.note}</p>

          <div className="sk-dp-section">
            <span className="sk-dp-heading">USED IN</span>
            {projects.length > 0 ? (
              <div className="sk-dp-projects">
                {projects.map((proj, i) => {
                  const tags = getProjectSkills(proj.id).filter(
                    (s) => s.id === activeSkill.id || activeSkill.usedIn.includes(proj.id)
                  );
                  // Lead with active skill, followed by up to 3 overlapping skills from this project
                  const orderedTags = [
                    activeSkill,
                    ...tags.filter((s) => s.id !== activeSkill.id),
                  ].slice(0, 4);

                  return (
                    <div
                      key={proj.id}
                      className="sk-dp-proj-card"
                      style={{ "--row-i": i }}
                    >
                      <div className="sk-dp-proj-head">
                        <span
                          className={`sk-proj-dot ${
                            proj.status === "live" ? "is-live" : "is-done"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="sk-dp-proj-name">{proj.title}</span>
                      </div>
                      <div className="sk-dp-proj-tags">
                        {orderedTags.map((tagSkill) => (
                          <span
                            key={tagSkill.id}
                            className={`sk-dp-tag ${
                              tagSkill.id === activeSkill.id ? "is-current" : ""
                            }`}
                            style={{ "--tc": tagSkill.color }}
                          >
                            {tagSkill.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="sk-dp-status-card">{activeSkill.statusNote}</div>
            )}
          </div>

          {related.length > 0 && (
            <div className="sk-dp-section">
              <span className="sk-dp-heading">RELATED</span>
              <div className="sk-dp-related">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    className="sk-dp-rel-chip"
                    style={{ "--tc": rel.color }}
                    onMouseEnter={() => onHoverRelated(rel)}
                    onMouseLeave={onLeaveRelated}
                    onFocus={() => onHoverRelated(rel)}
                    onBlur={onLeaveRelated}
                    onClick={() => onPickSkill(rel)}
                  >
                    <span className="sk-dp-rel-dot" aria-hidden="true" />
                    <span>{rel.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="sk-detail-panel is-idle"
      aria-live="polite"
      aria-label="Skills overview"
    >
      <span className="sk-card-topline" aria-hidden="true" />
      <div key={`idle-${selectedCategory}`} className="sk-dp-content">
        <div className="sk-dp-overview-head">
          <CountUpNumber target={visibleCount} />
          <div className="sk-dp-overview-copy">
            <span className="sk-dp-overview-label">
              {selectedCategory === "All"
                ? "total skills"
                : `${selectedCategory.toLowerCase()} skills`}
            </span>
            <span className="sk-dp-overview-hint">
              Hover or tap a card to inspect
            </span>
          </div>
        </div>

        <div className="sk-dp-section">
          <span className="sk-dp-heading">CATEGORIES</span>
          <div className="sk-dp-cats">
            {SKILL_CATEGORIES.map((cat) => {
              const isAct = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isAct}
                  className={`sk-dp-cat-chip ${isAct ? "is-active" : ""}`}
                  style={{ "--tc": CATEGORY_COLORS[cat] }}
                  onClick={() => onSelectCategory(isAct ? "All" : cat)}
                >
                  <span className="sk-dp-rel-dot" aria-hidden="true" />
                  <span>{cat}</span>
                  <span className="sk-dp-cat-count">{categoryCounts[cat]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="sk-dp-section">
          <span className="sk-dp-heading">PROJECTS</span>
          <div className="sk-dp-proj-list">
            {projectSummaries.map((proj) => (
              <button
                key={proj.id}
                type="button"
                className="sk-dp-proj-row"
                onMouseEnter={() => onHoverProject(proj)}
                onMouseLeave={onLeaveProject}
                onFocus={() => onHoverProject(proj)}
                onBlur={onLeaveProject}
              >
                <span className="sk-dp-proj-head">
                  <span
                    className={`sk-proj-dot ${
                      proj.status === "live" ? "is-live" : "is-done"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="sk-dp-proj-name">{proj.title}</span>
                </span>
                <span className="sk-dp-proj-count">
                  {proj.skills.length}{" "}
                  {proj.skills.length === 1 ? "skill" : "skills"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

export default function SkillsCardsDetail({
  visibleSkills,
  exitingIds,
  selectedCategory,
  renderedCategory,
  onSelectCategory,
}) {
  const gridRef = useRef(null);
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [pinnedSkillId, setPinnedSkillId] = useState(null);
  const [hoveredProjectId, setHoveredProjectId] = useState(null);
  const [hoveredRelatedId, setHoveredRelatedId] = useState(null);

  useFlipList(gridRef, renderedCategory);

  const pinnedSkill = useMemo(
    () =>
      pinnedSkillId
        ? visibleSkills.find((s) => s.id === pinnedSkillId) || null
        : null,
    [pinnedSkillId, visibleSkills]
  );

  // Active card shown in panel: live hover/focus wins, then pinned tap selection
  const activeSkill =
    hoveredSkill && visibleSkills.some((s) => s.id === hoveredSkill.id)
      ? hoveredSkill
      : pinnedSkill;

  const activeIndex = activeSkill
    ? visibleSkills.findIndex((s) => s.id === activeSkill.id)
    : -1;

  const hoveredProjectSkillIds = useMemo(() => {
    if (!hoveredProjectId) return null;
    return new Set(getProjectSkills(hoveredProjectId).map((s) => s.id));
  }, [hoveredProjectId]);

  const handleCardEnter = (skill) => {
    setHoveredSkill(skill);
    setHoveredProjectId(null);
  };

  const handleCardLeave = (skill) => {
    setHoveredSkill((prev) => (prev?.id === skill.id ? null : prev));
  };

  const handleCardClick = (skill) => {
    setPinnedSkillId((prev) => (prev === skill.id ? null : skill.id));
  };

  const handlePickRelated = (rel) => {
    if (visibleSkills.some((s) => s.id === rel.id)) {
      setPinnedSkillId(rel.id);
      setHoveredSkill(rel);
      setHoveredRelatedId(null);
    } else {
      onSelectCategory("All");
      setPinnedSkillId(rel.id);
      setHoveredSkill(rel);
      setHoveredRelatedId(null);
    }
  };

  return (
    <div className="sk-v1-layout">
      <div ref={gridRef} className="sk-cards-grid">
        {visibleSkills.map((skill, idx) => {
          const isMatchProj = hoveredProjectSkillIds?.has(skill.id) || false;
          const isMatchRel = hoveredRelatedId === skill.id;
          const isSelf = activeSkill?.id === skill.id;
          const isDim =
            (Boolean(hoveredProjectSkillIds) && !isMatchProj) ||
            (Boolean(hoveredRelatedId) && !isMatchRel);

          return (
            <CompactSkillCard
              key={skill.id}
              skill={skill}
              index={idx}
              isExiting={exitingIds.has(skill.id)}
              isHighlighted={isMatchProj || isMatchRel || isSelf}
              isDimmed={isDim}
              onEnter={handleCardEnter}
              onLeave={handleCardLeave}
              onClick={handleCardClick}
            />
          );
        })}
      </div>

      <SkillDetailPanel
        activeSkill={activeSkill}
        activeIndex={activeIndex}
        visibleCount={visibleSkills.length}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
        onHoverProject={(proj) => setHoveredProjectId(proj.id)}
        onLeaveProject={() => setHoveredProjectId(null)}
        onHoverRelated={(rel) => setHoveredRelatedId(rel.id)}
        onLeaveRelated={() => setHoveredRelatedId(null)}
        onPickSkill={handlePickRelated}
      />
    </div>
  );
}
