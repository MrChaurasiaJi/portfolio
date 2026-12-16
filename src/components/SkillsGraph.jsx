import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  getProjectSkills,
  GRAPH_HUBS,
  GRAPH_PROJECTS,
  SKILL_CATEGORIES,
} from "../data/skills";
import { CloseIcon } from "./Icons";
import SkillLogo from "./SkillLogo";
import { SkillUsedContent } from "./SkillShared";

/**
 * Walk offsetLeft/offsetTop chain relative to container (zero transform bias).
 */
function getRelBox(el, container) {
  let left = 0;
  let top = 0;
  let node = el;
  while (node && node !== container) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return {
    left,
    top,
    right: left + el.offsetWidth,
    bottom: top + el.offsetHeight,
    width: el.offsetWidth,
    height: el.offsetHeight,
    cx: left + el.offsetWidth / 2,
    cy: top + el.offsetHeight / 2,
  };
}

function makeWirePath(x1, y1, x2, y2) {
  const rx1 = Math.round(x1);
  const ry1 = Math.round(y1);
  const rx2 = Math.round(x2);
  const ry2 = Math.round(y2);
  const dy = Math.round((ry2 - ry1) * 0.45);
  return {
    x1: rx1,
    y1: ry1,
    x2: rx2,
    y2: ry2,
    d: `M ${rx1} ${ry1} C ${rx1} ${ry1 + dy} ${rx2} ${ry2 - dy} ${rx2} ${ry2}`,
  };
}

function SkillPill({
  skill,
  index,
  tier,
  isExiting,
  isActive,
  isDimmed,
  pillRef,
  onEnter,
  onLeave,
  onClick,
}) {
  return (
    <button
      ref={pillRef}
      type="button"
      className={`sk-pill sk-pill--tier${tier} ${isExiting ? "is-exiting" : ""} ${
        isActive ? "is-active" : ""
      } ${isDimmed ? "is-dimmed" : ""}`}
      style={{ "--c": skill.color }}
      title={skill.label !== skill.name ? skill.name : undefined}
      onMouseEnter={(e) => onEnter(skill, tier, e.currentTarget)}
      onMouseLeave={onLeave}
      onFocus={(e) => onEnter(skill, tier, e.currentTarget)}
      onBlur={onLeave}
      onClick={(e) => onClick(skill, tier, e.currentTarget)}
    >
      <span className="sk-pill-tile" aria-hidden="true">
        <SkillLogo skill={skill} size={15} delayIndex={index} />
      </span>
      <span className="sk-pill-name">{skill.label}</span>
    </button>
  );
}

function MobileSkillSheet({ skill, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const node = (
    <div
      className="sk-sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sk-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sk-sheet-title"
        style={{ "--c": skill.color }}
      >
        <div className="sk-sheet-head">
          <div className="sk-sheet-title-wrap">
            <span className="sk-pill-tile sk-pill-tile--lg" aria-hidden="true">
              <SkillLogo skill={skill} size={28} delayIndex={0} />
            </span>
            <div>
              <h3 id="sk-sheet-title" className="sk-popover-title">
                {skill.name}
              </h3>
              <span className="sk-popover-cat">{skill.category}</span>
            </div>
          </div>
          <button
            type="button"
            className="sk-sheet-close"
            onClick={onClose}
            aria-label="Close skill details"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <SkillUsedContent skill={skill} headingMode="count" />
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(node, document.body)
    : node;
}

export default function SkillsGraph({
  visibleSkills,
  exitingIds,
  renderedCategory,
}) {
  const wrapRef = useRef(null);
  const pillRefs = useRef({});
  const projRefs = useRef({});
  const hubRefs = useRef({});
  const popoverRef = useRef(null);
  const activeElRef = useRef(null);
  const wireKeyRef = useRef("");

  const [wires, setWires] = useState([]);
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });
  const [activeSkill, setActiveSkill] = useState(null);
  const [activeTier, setActiveTier] = useState(1);
  const [hoveredProjectId, setHoveredProjectId] = useState(null);
  const [popoverPos, setPopoverPos] = useState(null);
  const [sheetSkill, setSheetSkill] = useState(null);

  const tier1Skills = useMemo(
    () => visibleSkills.filter((s) => s.usedIn.length > 0),
    [visibleSkills]
  );

  const visibleHubGroups = useMemo(
    () =>
      GRAPH_HUBS.map((hub) => ({
        ...hub,
        skills: visibleSkills.filter((s) => s.hub === hub.id),
      })).filter((g) => g.skills.length > 0),
    [visibleSkills]
  );

  const mobileGroups = useMemo(
    () =>
      SKILL_CATEGORIES.map((cat) => ({
        category: cat,
        skills: visibleSkills.filter((s) => s.category === cat),
      })).filter((g) => g.skills.length > 0),
    [visibleSkills]
  );

  const measureWires = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const width = Math.round(wrap.offsetWidth);
    const height = Math.round(wrap.offsetHeight);
    if (!width || !height) return;

    const nextWires = [];

    // Tier 1 -> Tier 2: spread slots evenly across each project box top edge,
    // ordered left-to-right by skill pill center X to avoid wire knots.
    GRAPH_PROJECTS.forEach((proj) => {
      const projEl = projRefs.current[proj.id];
      if (!projEl) return;
      const br = getRelBox(projEl, wrap);

      const connected = tier1Skills
        .filter((s) => s.usedIn.includes(proj.id) && pillRefs.current[s.id])
        .map((skill) => ({
          skill,
          pr: getRelBox(pillRefs.current[skill.id], wrap),
        }))
        .sort((a, b) => a.pr.cx - b.pr.cx);

      const count = connected.length;
      if (count === 0) return;

      const edgePad = Math.min(20, br.width * 0.14);
      const usableW = Math.max(0, br.width - edgePad * 2);

      connected.forEach(({ skill, pr }, i) => {
        const slotX =
          count === 1
            ? br.cx
            : br.left + edgePad + (usableW * i) / (count - 1);
        const pathData = makeWirePath(pr.cx, pr.bottom, slotX, br.top);
        nextWires.push({
          key: `t1-${skill.id}-${proj.id}`,
          kind: "project",
          skillId: skill.id,
          projectId: proj.id,
          hubId: null,
          color: skill.color,
          ...pathData,
        });
      });
    });

    // Tier 3: each hub bottom edge -> its child skill pill top-center,
    // ordered left-to-right by pill center X.
    visibleHubGroups.forEach((hub) => {
      const hubEl = hubRefs.current[hub.id];
      if (!hubEl) return;
      const hr = getRelBox(hubEl, wrap);

      const children = hub.skills
        .filter((s) => pillRefs.current[s.id])
        .map((skill) => ({
          skill,
          pr: getRelBox(pillRefs.current[skill.id], wrap),
        }))
        .sort((a, b) => a.pr.cx - b.pr.cx);

      const count = children.length;
      if (count === 0) return;

      const edgePad = Math.min(22, hr.width * 0.16);
      const usableW = Math.max(0, hr.width - edgePad * 2);

      children.forEach(({ skill, pr }, i) => {
        const slotX =
          count === 1
            ? hr.cx
            : hr.left + edgePad + (usableW * i) / (count - 1);
        const pathData = makeWirePath(slotX, hr.bottom, pr.cx, pr.top);
        nextWires.push({
          key: `t3-${hub.id}-${skill.id}`,
          kind: "hub",
          skillId: skill.id,
          projectId: null,
          hubId: hub.id,
          color: skill.color,
          ...pathData,
        });
      });
    });

    const sig = `${width}x${height}|${nextWires
      .map((w) => `${w.key}:${w.d}`)
      .join(";")}`;
    if (sig === wireKeyRef.current) return;
    wireKeyRef.current = sig;

    setSvgSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height }
    );
    setWires(nextWires);
  }, [tier1Skills, visibleHubGroups]);

  useLayoutEffect(() => {
    let alive = true;
    const raf = requestAnimationFrame(() => {
      if (alive) measureWires();
    });

    // Re-measure after fonts settle so pill widths/positions are exact
    document.fonts?.ready?.then(() => {
      if (alive) requestAnimationFrame(measureWires);
    });

    // Re-measure after filter layout transition completes
    const settleTimer = setTimeout(() => {
      if (alive) measureWires();
    }, 400);

    const wrap = wrapRef.current;
    const ro =
      typeof ResizeObserver !== "undefined" && wrap
        ? new ResizeObserver(() => measureWires())
        : null;
    if (ro && wrap) ro.observe(wrap);

    const onResize = () => measureWires();
    window.addEventListener("resize", onResize);

    const section = wrap?.closest("section");
    const onCvChange = () => {
      if (alive) requestAnimationFrame(measureWires);
    };
    section?.addEventListener("contentvisibilityautostatechange", onCvChange);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(settleTimer);
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
      section?.removeEventListener(
        "contentvisibilityautostatechange",
        onCvChange
      );
    };
  }, [measureWires, renderedCategory]);

  // Tier 1 popover opens strictly ABOVE the pill; Tier 3 opens strictly BELOW.
  const positionPopover = useCallback((el, tier) => {
    const wrap = wrapRef.current;
    if (!wrap || !el) return null;
    const er = getRelBox(el, wrap);
    const wrapW = wrap.offsetWidth;
    const popW = Math.min(276, Math.max(180, wrapW - 16));
    const clampedLeft = Math.max(
      8,
      Math.min(wrapW - popW - 8, er.cx - popW / 2)
    );
    const arrowX = Math.max(18, Math.min(popW - 18, er.cx - clampedLeft));
    const placeBelow = tier === 3;

    return {
      left: Math.round(clampedLeft),
      top: Math.round(placeBelow ? er.bottom + 12 : er.top - 12),
      arrowX: Math.round(arrowX),
      placeBelow,
    };
  }, []);

  useEffect(() => {
    if (
      activeSkill &&
      !visibleSkills.some((s) => s.id === activeSkill.id)
    ) {
      const id = requestAnimationFrame(() => {
        activeElRef.current = null;
        setActiveSkill(null);
        setPopoverPos(null);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [activeSkill, visibleSkills]);

  const handleDesktopEnter = useCallback(
    (skill, tier, el) => {
      if (
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(max-width: 767px)").matches
      ) {
        return;
      }
      activeElRef.current = el;
      setHoveredProjectId(null);
      setActiveTier(tier);
      setActiveSkill(skill);
      setPopoverPos(positionPopover(el, tier));
    },
    [positionPopover]
  );

  const handleDesktopLeave = useCallback(() => {
    activeElRef.current = null;
    setActiveSkill(null);
    setPopoverPos(null);
  }, []);

  const handlePillClick = useCallback(
    (skill, tier, el) => {
      if (
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(max-width: 767px)").matches
      ) {
        setSheetSkill(skill);
        return;
      }
      setActiveSkill((prev) => {
        if (prev?.id === skill.id) {
          activeElRef.current = null;
          setPopoverPos(null);
          return null;
        }
        activeElRef.current = el;
        setHoveredProjectId(null);
        setActiveTier(tier);
        setPopoverPos(positionPopover(el, tier));
        return skill;
      });
    },
    [positionPopover]
  );

  const activeProjectsSet = useMemo(
    () => new Set(activeSkill?.usedIn || []),
    [activeSkill]
  );

  const hoveredProjectSkillsSet = useMemo(() => {
    if (!hoveredProjectId) return null;
    return new Set(getProjectSkills(hoveredProjectId).map((s) => s.id));
  }, [hoveredProjectId]);

  const hasSkillFocus = Boolean(activeSkill);
  const hasProjectFocus = Boolean(hoveredProjectId);
  const hasAnyFocus = hasSkillFocus || hasProjectFocus;

  return (
    <div className="sk-v2-root">
      {/* Desktop / Tablet 3-Tier Graph */}
      <div ref={wrapRef} className="sk-graph-wrap">
        <span className="sk-card-topline" aria-hidden="true" />

        <svg
          key={renderedCategory}
          className="sk-graph-svg"
          width={svgSize.width || undefined}
          height={svgSize.height || undefined}
          viewBox={
            svgSize.width && svgSize.height
              ? `0 0 ${svgSize.width} ${svgSize.height}`
              : undefined
          }
          aria-hidden="true"
        >
          {wires.map((w) => {
            const isMatch =
              (hasSkillFocus && w.skillId === activeSkill.id) ||
              (hasProjectFocus && w.projectId === hoveredProjectId);
            const isDim = hasAnyFocus && !isMatch;

            return (
              <g
                key={w.key}
                className={`sk-wire-group ${isMatch ? "is-active" : ""} ${
                  isDim ? "is-dimmed" : ""
                }`}
                style={{ "--c": w.color }}
              >
                <path
                  d={w.d}
                  pathLength="1"
                  className="sk-wire-draw"
                />
                {isMatch && <path d={w.d} className="sk-wire-flow" />}
                <circle cx={w.x1} cy={w.y1} r="2.6" className="sk-wire-dot" />
                <circle cx={w.x2} cy={w.y2} r="2.6" className="sk-wire-dot" />
              </g>
            );
          })}
        </svg>

        {/* Tier 1: Project-connected skill pills */}
        {tier1Skills.length > 0 && (
          <div className="sk-graph-tier1">
            {tier1Skills.map((skill, idx) => {
              const isAct =
                (hasSkillFocus && activeSkill.id === skill.id) ||
                Boolean(hoveredProjectSkillsSet?.has(skill.id));
              const isDim = hasAnyFocus && !isAct;
              return (
                <SkillPill
                  key={skill.id}
                  skill={skill}
                  index={idx}
                  tier={1}
                  isExiting={exitingIds.has(skill.id)}
                  isActive={isAct}
                  isDimmed={isDim}
                  pillRef={(el) => {
                    pillRefs.current[skill.id] = el;
                  }}
                  onEnter={handleDesktopEnter}
                  onLeave={handleDesktopLeave}
                  onClick={handlePillClick}
                />
              );
            })}
          </div>
        )}

        {/* Tier 2: Four project boxes */}
        <div
          className={`sk-graph-projects ${
            tier1Skills.length === 0 ? "is-top" : ""
          }`}
        >
          {GRAPH_PROJECTS.map((proj) => {
            const isLit =
              (hasSkillFocus && activeProjectsSet.has(proj.id)) ||
              (hasProjectFocus && hoveredProjectId === proj.id);
            const isDim =
              (hasSkillFocus && !activeProjectsSet.has(proj.id)) ||
              (hasProjectFocus && hoveredProjectId !== proj.id);

            return (
              <button
                key={proj.id}
                type="button"
                ref={(el) => {
                  projRefs.current[proj.id] = el;
                }}
                className={`sk-proj-box ${isLit ? "is-lit" : ""} ${
                  isDim ? "is-dimmed" : ""
                }`}
                style={
                  isLit && hasSkillFocus
                    ? { "--lit-c": activeSkill.color }
                    : undefined
                }
                onMouseEnter={() => {
                  setActiveSkill(null);
                  setPopoverPos(null);
                  setHoveredProjectId(proj.id);
                }}
                onMouseLeave={() => setHoveredProjectId(null)}
                onFocus={() => {
                  setActiveSkill(null);
                  setPopoverPos(null);
                  setHoveredProjectId(proj.id);
                }}
                onBlur={() => setHoveredProjectId(null)}
              >
                <span
                  className={`sk-proj-dot ${
                    proj.status === "live" ? "is-live" : "is-done"
                  }`}
                  aria-hidden="true"
                />
                <span className="sk-proj-title">{proj.title}</span>
              </button>
            );
          })}
        </div>

        {/* Tier 3: Hub nodes wired down to unmapped skills */}
        {visibleHubGroups.length > 0 && (
          <div
            className={`sk-graph-tier3 ${
              visibleHubGroups.length === 1 ? "is-single" : ""
            }`}
          >
            {visibleHubGroups.map((hub) => {
              const isHubLit =
                hasSkillFocus && activeSkill.hub === hub.id;
              const isHubDim = hasAnyFocus && !isHubLit;

              return (
                <div key={hub.id} className="sk-hub-col">
                  <div
                    ref={(el) => {
                      hubRefs.current[hub.id] = el;
                    }}
                    className={`sk-hub-pill ${isHubLit ? "is-lit" : ""} ${
                      isHubDim ? "is-dimmed" : ""
                    }`}
                    style={{ "--hc": hub.color }}
                  >
                    <span className="sk-hub-dot" aria-hidden="true" />
                    <span>{hub.label}</span>
                  </div>

                  <div className="sk-hub-skills">
                    {hub.skills.map((skill, idx) => {
                      const isAct = hasSkillFocus && activeSkill.id === skill.id;
                      const isDim = hasAnyFocus && !isAct;
                      return (
                        <SkillPill
                          key={skill.id}
                          skill={skill}
                          index={tier1Skills.length + idx}
                          tier={3}
                          isExiting={exitingIds.has(skill.id)}
                          isActive={isAct}
                          isDimmed={isDim}
                          pillRef={(el) => {
                            pillRefs.current[skill.id] = el;
                          }}
                          onEnter={handleDesktopEnter}
                          onLeave={handleDesktopLeave}
                          onClick={handlePillClick}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Popover: Tier 1 opens ABOVE (arrow down); Tier 3 opens BELOW (arrow up) */}
        {activeSkill && popoverPos && (
          <div
            className={`sk-popover-anchor ${
              popoverPos.placeBelow ? "is-below" : "is-above"
            }`}
            style={{
              "--c": activeSkill.color,
              "--arrow-x": `${popoverPos.arrowX}px`,
              left: `${popoverPos.left}px`,
              top: `${popoverPos.top}px`,
            }}
            data-tier={activeTier}
          >
            <div
              ref={popoverRef}
              className="sk-popover"
              role="status"
              aria-live="polite"
            >
              <div className="sk-popover-head">
                <span className="sk-pill-tile" aria-hidden="true">
                  <SkillLogo skill={activeSkill} size={15} animate={false} />
                </span>
                <div>
                  <p className="sk-popover-title">{activeSkill.name}</p>
                  <span className="sk-popover-cat">{activeSkill.category}</span>
                </div>
              </div>
              <SkillUsedContent skill={activeSkill} headingMode="count" />
              <span className="sk-popover-arrow" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>

      {/* Mobile (<768px): grouped pills list + bottom sheet */}
      <div className="sk-mobile-groups">
        {mobileGroups.map((group) => (
          <div key={group.category} className="sk-mobile-group">
            <h3 className="sk-mobile-group-title">{group.category}</h3>
            <div className="sk-mobile-pills">
              {group.skills.map((skill, idx) => (
                <button
                  key={skill.id}
                  type="button"
                  className={`sk-pill sk-pill--mobile ${
                    exitingIds.has(skill.id) ? "is-exiting" : ""
                  }`}
                  style={{ "--c": skill.color }}
                  title={skill.label !== skill.name ? skill.name : undefined}
                  onClick={() => setSheetSkill(skill)}
                >
                  <span className="sk-pill-tile" aria-hidden="true">
                    <SkillLogo skill={skill} size={15} delayIndex={idx} />
                  </span>
                  <span className="sk-pill-name">{skill.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {sheetSkill && (
        <MobileSkillSheet
          skill={sheetSkill}
          onClose={() => setSheetSkill(null)}
        />
      )}
    </div>
  );
}
