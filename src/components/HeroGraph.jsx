import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import {
  GRAPH_DATA,
  PROFILE_FACTS,
  getTechColorVar,
} from "../data/heroConfig";
import {
  prefersReducedMotion,
  scrollToProject,
  useMagneticButton,
} from "../hooks/useHeroShared";
import AnimatedName from "./AnimatedName";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  DownloadIcon,
  GridIcon,
  LayersIcon,
  BuildingIcon,
  BankIcon,
} from "./Icons";

const DEFAULT_PROJECT_ID = GRAPH_DATA.projectNodes[0]?.id || "ashraya";

function renderProjectIcon(mockup) {
  switch (mockup) {
    case "ashraya":
      return <LayersIcon size={17} />;
    case "campussetu":
      return <BuildingIcon size={17} />;
    case "esap":
      return <GridIcon size={17} />;
    case "bank":
    default:
      return <BankIcon size={17} />;
  }
}

function rectOverlapArea(a, b, margin = 6) {
  const xOverlap = Math.max(
    0,
    Math.min(a.right, b.right + margin) - Math.max(a.left, b.left - margin)
  );
  const yOverlap = Math.max(
    0,
    Math.min(a.bottom, b.bottom + margin) - Math.max(a.top, b.top - margin)
  );
  return xOverlap * yOverlap;
}

export default function HeroGraph() {
  const { projectNodes, techNodes, edges } = GRAPH_DATA;
  const { onPointerMove: magMove, onPointerLeave: magLeave } =
    useMagneticButton();

  const [activeProjectId, setActiveProjectId] = useState(DEFAULT_PROJECT_ID);
  const [hoveredTech, setHoveredTech] = useState(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isHoverFocus, setIsHoverFocus] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [graphSize, setGraphSize] = useState({ w: 547, h: 520 });
  const [isTouchLayout, setIsTouchLayout] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(max-width: 768px)").matches
  );

  const resetTimerRef = useRef(null);
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const projectNodeRefs = useRef({});
  const techNodeRefs = useRef({});
  const parallaxRafRef = useRef(0);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (e) => setIsTouchLayout(e.matches);
    mq.addEventListener("change", onChange);

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = (e) => setReducedMotion(e.matches);
    motionMq.addEventListener("change", onMotionChange);

    return () => {
      mq.removeEventListener("change", onChange);
      motionMq.removeEventListener("change", onMotionChange);
    };
  }, []);

  // Measure graph canvas pixel size so SVG edges & packets stay proportional
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setGraphSize({
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        });
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Idle auto-cycling every 4s (paused on hover/focus; disabled for reduced motion)
  useEffect(() => {
    if (isInteracting || reducedMotion || projectNodes.length < 2) {
      return;
    }
    const timer = setInterval(() => {
      setActiveProjectId((prev) => {
        const idx = projectNodes.findIndex((p) => p.id === prev);
        const nextIdx = idx === -1 ? 0 : (idx + 1) % projectNodes.length;
        return projectNodes[nextIdx].id;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [isInteracting, reducedMotion, projectNodes]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      if (parallaxRafRef.current) cancelAnimationFrame(parallaxRafRef.current);
    };
  }, []);

  const clearResetTimer = useCallback(() => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  const scheduleResetToDefault = useCallback(() => {
    clearResetTimer();
    resetTimerRef.current = setTimeout(() => {
      setActiveProjectId(DEFAULT_PROJECT_ID);
      setHoveredTech(null);
      setIsInteracting(false);
      setIsHoverFocus(false);
    }, 600);
  }, [clearResetTimer]);

  const handleProjectActivate = useCallback(
    (projectId, fromHover = true) => {
      clearResetTimer();
      setHoveredTech(null);
      setIsInteracting(true);
      setIsHoverFocus(fromHover);
      setActiveProjectId(projectId);
    },
    [clearResetTimer]
  );

  const handleTechActivate = useCallback(
    (techName) => {
      clearResetTimer();
      setIsInteracting(true);
      setIsHoverFocus(true);
      setHoveredTech(techName);
    },
    [clearResetTimer]
  );

  const handleGraphLeave = useCallback(() => {
    setHoveredTech(null);
    setIsHoverFocus(false);
    scheduleResetToDefault();
  }, [scheduleResetToDefault]);

  const handleCanvasPointerMove = useCallback((e) => {
    if (prefersReducedMotion() || e.pointerType === "touch") return;
    if (
      !window.matchMedia ||
      !window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)")
        .matches
    ) {
      return;
    }

    const clientX = e.clientX;
    const clientY = e.clientY;
    if (parallaxRafRef.current) return;

    parallaxRafRef.current = requestAnimationFrame(() => {
      parallaxRafRef.current = 0;
      const el = canvasRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = ((clientX - rect.left) / rect.width - 0.5) * 2;
      const py = ((clientY - rect.top) / rect.height - 0.5) * 2;
      el.style.setProperty("--px", `${(px * 6).toFixed(2)}px`);
      el.style.setProperty("--py", `${(py * 6).toFixed(2)}px`);
    });
  }, []);

  const handleCanvasPointerLeave = useCallback(() => {
    const el = canvasRef.current;
    if (el) {
      el.style.setProperty("--px", "0px");
      el.style.setProperty("--py", "0px");
    }
    handleGraphLeave();
  }, [handleGraphLeave]);

  const activeProject =
    projectNodes.find((p) => p.id === activeProjectId) || projectNodes[0];

  const activeTechNode = hoveredTech
    ? techNodes.find((t) => t.name === hoveredTech)
    : null;

  // Collision-aware tooltip placement using getBoundingClientRect()
  useLayoutEffect(() => {
    if (isTouchLayout || activeTechNode || !activeProject) return;

    const canvasEl = canvasRef.current;
    const tooltipEl = tooltipRef.current;
    const activeEl = projectNodeRefs.current[activeProject.id];
    if (!canvasEl || !tooltipEl || !activeEl) return;

    const canvasRect = canvasEl.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    const ttW = tooltipEl.offsetWidth || 222;
    const ttH = tooltipEl.offsetHeight || 110;
    const cW = canvasRect.width;
    const cH = canvasRect.height;

    const aLeft = activeRect.left - canvasRect.left;
    const aRight = activeRect.right - canvasRect.left;
    const aTop = activeRect.top - canvasRect.top;
    const aBottom = activeRect.bottom - canvasRect.top;
    const aCx = (aLeft + aRight) / 2;
    const aCy = (aTop + aBottom) / 2;

    const otherRects = [];
    Object.entries(projectNodeRefs.current).forEach(([id, el]) => {
      if (id !== activeProject.id && el) {
        otherRects.push(el.getBoundingClientRect());
      }
    });
    Object.values(techNodeRefs.current).forEach((el) => {
      if (el) otherRects.push(el.getBoundingClientRect());
    });

    const gap = 10;
    const pad = 8;
    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    // Try right, left, below, above first, then aligned & clamped variants
    const candidates = [
      { side: "right", left: aRight + gap, top: aCy - ttH / 2 },
      { side: "left", left: aLeft - gap - ttW, top: aCy - ttH / 2 },
      { side: "below", left: aCx - ttW / 2, top: aBottom + gap },
      { side: "above", left: aCx - ttW / 2, top: aTop - gap - ttH },
      { side: "below", left: aLeft, top: aBottom + gap },
      { side: "below", left: aRight - ttW, top: aBottom + gap },
      { side: "above", left: aLeft, top: aTop - gap - ttH },
      { side: "above", left: aRight - ttW, top: aTop - gap - ttH },
      { side: "right", left: aRight + gap, top: aTop },
      { side: "left", left: aLeft - gap - ttW, top: aTop },
      {
        side: "right",
        left: aRight + gap,
        top: clamp(aCy - ttH / 2, pad, Math.max(pad, cH - ttH - pad)),
      },
      {
        side: "left",
        left: aLeft - gap - ttW,
        top: clamp(aCy - ttH / 2, pad, Math.max(pad, cH - ttH - pad)),
      },
      {
        side: "below",
        left: clamp(aCx - ttW / 2, pad, Math.max(pad, cW - ttW - pad)),
        top: aBottom + gap,
      },
      {
        side: "above",
        left: clamp(aCx - ttW / 2, pad, Math.max(pad, cW - ttW - pad)),
        top: aTop - gap - ttH,
      },
    ];

    const scoreCandidate = (cand) => {
      const inside =
        cand.left >= pad &&
        cand.top >= pad &&
        cand.left + ttW <= cW - pad &&
        cand.top + ttH <= cH - pad;

      const viewRect = {
        left: canvasRect.left + cand.left,
        top: canvasRect.top + cand.top,
        right: canvasRect.left + cand.left + ttW,
        bottom: canvasRect.top + cand.top + ttH,
      };

      let overlap = 0;
      for (let i = 0; i < otherRects.length; i += 1) {
        overlap += rectOverlapArea(viewRect, otherRects[i], 6);
      }

      return { inside, overlap };
    };

    let best = null;
    let bestScore = Infinity;

    for (let i = 0; i < candidates.length; i += 1) {
      const cand = candidates[i];
      const { inside, overlap } = scoreCandidate(cand);
      if (inside && overlap === 0) {
        best = cand;
        break;
      }
      const penalty = (inside ? 0 : 1_000_000) + overlap;
      if (penalty < bestScore) {
        bestScore = penalty;
        best = cand;
      }
    }

    if (best) {
      const finalLeft = clamp(best.left, pad, Math.max(pad, cW - ttW - pad));
      const finalTop = clamp(best.top, pad, Math.max(pad, cH - ttH - pad));
      tooltipEl.style.left = `${Math.round(finalLeft)}px`;
      tooltipEl.style.top = `${Math.round(finalTop)}px`;
      tooltipEl.dataset.side = best.side;
    }
  }, [activeProject, activeTechNode, isTouchLayout, graphSize.w, graphSize.h]);

  const isProjectHighlighted = (project) => {
    if (activeTechNode) {
      return activeTechNode.projectIds.includes(project.id);
    }
    return activeProject?.id === project.id;
  };

  const isTechHighlighted = (tech) => {
    if (activeTechNode) {
      return activeTechNode.name === tech.name;
    }
    return activeProject?.graphTech.includes(tech.name);
  };

  const isEdgeHighlighted = (edge) => {
    if (activeTechNode) {
      return edge.tech === activeTechNode.name;
    }
    return edge.projectId === activeProject?.id;
  };

  const onProjectClick = (e, project) => {
    e.preventDefault();
    if (isTouchLayout && activeProjectId !== project.id) {
      handleProjectActivate(project.id, false);
      return;
    }
    scrollToProject(project.id);
  };

  return (
    <div className="hero-grid hero-grid--graph">
      {/* LEFT COLUMN */}
      <div className="hero-copy hero1-copy">
        <div className="hero-stagger" style={{ "--stagger": 0 }}>
          <p className="hero1-eyebrow">
            <span className="hero1-eyebrow-line" aria-hidden="true" />
            <span className="hero1-eyebrow-dot" aria-hidden="true" />
            <span>{PROFILE_FACTS.statusEyebrow}</span>
          </p>
        </div>

        <div className="hero-stagger" style={{ "--stagger": 1 }}>
          <AnimatedName
            firstName={PROFILE_FACTS.firstName}
            lastName={PROFILE_FACTS.lastName}
            className="hero1-title"
            lineClassName="hero1-title-line"
            surnameLineClassName="hero1-title-italic"
          />
        </div>

        <div className="hero-stagger" style={{ "--stagger": 2 }}>
          <p className="hero1-bio">
            Software developer and CSE student. I build desktop and web software
            that solves everyday problems.
          </p>
        </div>

        <div className="hero-stagger" style={{ "--stagger": 3 }}>
          <div className="hero-actions">
            <a
              href="#work"
              className="hero-btn hero-btn--pill hero-btn--primary hero-btn--lg"
              onPointerMove={magMove}
              onPointerLeave={magLeave}
            >
              <span className="hero-btn-label">View projects</span>
              <span className="hero-btn-arrow" aria-hidden="true">
                <ArrowRightIcon size={18} />
              </span>
            </a>

            <a
              href={PROFILE_FACTS.resumeUrl}
              download={PROFILE_FACTS.resumeFilename}
              className="hero-btn hero-btn--pill hero-btn--secondary hero-btn--lg"
            >
              <span className="hero-btn-download-icon" aria-hidden="true">
                <DownloadIcon size={18} />
              </span>
              <span>Resume</span>
            </a>
          </div>
        </div>

        <div className="hero-stagger" style={{ "--stagger": 4 }}>
          <div className="hero1-links">
            <a
              href={PROFILE_FACTS.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero1-text-link"
            >
              <span className="hero1-text-link-label">GitHub</span>
              <span className="hero1-text-link-arrow" aria-hidden="true">
                <ArrowUpRightIcon size={13} />
              </span>
            </a>
            <a
              href={PROFILE_FACTS.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero1-text-link"
            >
              <span className="hero1-text-link-label">LinkedIn</span>
              <span className="hero1-text-link-arrow" aria-hidden="true">
                <ArrowUpRightIcon size={13} />
              </span>
            </a>
            <a
              href={`mailto:${PROFILE_FACTS.emailAddress}`}
              aria-label="Email Krashnkant"
              className="hero1-text-link"
            >
              <span className="hero1-text-link-label">Email</span>
              <span className="hero1-text-link-arrow" aria-hidden="true">
                <ArrowUpRightIcon size={13} />
              </span>
            </a>
          </div>
        </div>

        <div className="hero-stagger" style={{ "--stagger": 5 }}>
          <p className="hero1-facts">{PROFILE_FACTS.educationLine}</p>
        </div>
      </div>

      {/* RIGHT COLUMN: PROJECT / TECH GRAPH */}
      <div
        className="hero1-graph-wrap hero-stagger"
        style={{ "--stagger": 2 }}
      >
        <p className="hero1-caption">
          FIG. 01 / WHAT I HAVE BUILT AND WHAT IT RUNS ON
        </p>

        <div
          ref={canvasRef}
          className={`graph-canvas ${isHoverFocus ? "is-hover-focus" : ""}`}
          onPointerMove={handleCanvasPointerMove}
          onMouseLeave={handleCanvasPointerLeave}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              handleGraphLeave();
            }
          }}
        >
          {/* Desktop SVG Edge Layer & Percentage-Positioned Nodes */}
          {!isTouchLayout && (
            <>
              <svg
                className="graph-svg"
                viewBox={`0 0 ${graphSize.w} ${graphSize.h}`}
                aria-hidden="true"
              >
                {edges.map((edge, idx) => {
                  const highlighted = isEdgeHighlighted(edge);
                  const px1 = (edge.x1 / 100) * graphSize.w;
                  const py1 = (edge.y1 / 100) * graphSize.h;
                  const px2 = (edge.x2 / 100) * graphSize.w;
                  const py2 = (edge.y2 / 100) * graphSize.h;
                  const packetPath = activeTechNode
                    ? `M ${px2.toFixed(1)} ${py2.toFixed(1)} L ${px1.toFixed(1)} ${py1.toFixed(1)}`
                    : `M ${px1.toFixed(1)} ${py1.toFixed(1)} L ${px2.toFixed(1)} ${py2.toFixed(1)}`;

                  return (
                    <g key={edge.id}>
                      <line
                        x1={px1}
                        y1={py1}
                        x2={px2}
                        y2={py2}
                        pathLength="100"
                        className={`graph-edge ${
                          highlighted ? "is-active" : "is-dimmed"
                        }`}
                        style={{ "--edge-i": idx }}
                      />
                      {highlighted && isHoverFocus && !reducedMotion && (
                        <>
                          <line
                            x1={px1}
                            y1={py1}
                            x2={px2}
                            y2={py2}
                            className={`graph-edge-flow ${
                              activeTechNode ? "is-reverse" : ""
                            }`}
                          />
                          <circle
                            key={`${edge.id}-${activeTechNode ? "rev" : "fwd"}`}
                            r="3.1"
                            className="graph-packet"
                          >
                            <animateMotion
                              dur="1.35s"
                              repeatCount="indefinite"
                              path={packetPath}
                            />
                          </circle>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>

              <div className="graph-nodes-desktop">
                {projectNodes.map((project) => {
                  const active = isProjectHighlighted(project);
                  const isPrimaryActive =
                    !activeTechNode && activeProject?.id === project.id;
                  const isPulsing =
                    isHoverFocus && (isPrimaryActive || (activeTechNode && active));

                  return (
                    <div
                      key={project.id}
                      className="graph-node-anchor"
                      style={{ left: `${project.x}%`, top: `${project.y}%` }}
                    >
                      <div
                        className="graph-float"
                        style={{
                          "--float-delay": project.floatDelay,
                          "--float-dur": project.floatDuration,
                        }}
                      >
                        <a
                          ref={(el) => {
                            projectNodeRefs.current[project.id] = el;
                          }}
                          href={`#project-${project.id}`}
                          onClick={(e) => onProjectClick(e, project)}
                          onMouseEnter={() =>
                            handleProjectActivate(project.id, true)
                          }
                          onFocus={() => handleProjectActivate(project.id, true)}
                          className={`graph-project-node ${
                            active ? "is-active" : "is-dimmed"
                          } ${isPulsing ? "is-pulsing" : ""} ${
                            activeTechNode && active ? "is-tech-linked" : ""
                          }`}
                        >
                          <span
                            className="graph-project-icon"
                            aria-hidden="true"
                          >
                            {renderProjectIcon(project.mockup)}
                          </span>
                          <span className="graph-project-name">
                            {project.name}
                          </span>
                        </a>
                      </div>
                    </div>
                  );
                })}

                {techNodes.map((tech) => {
                  const active = isTechHighlighted(tech);
                  const isDirectTech = activeTechNode?.name === tech.name;
                  const isProjectLinked = !activeTechNode && active && isHoverFocus;
                  const techColor = getTechColorVar(tech.name);

                  return (
                    <div
                      key={tech.name}
                      className="graph-node-anchor"
                      style={{ left: `${tech.x}%`, top: `${tech.y}%` }}
                    >
                      <div
                        className="graph-float"
                        style={{
                          "--float-delay": tech.floatDelay,
                          "--float-dur": tech.floatDuration,
                        }}
                      >
                        <button
                          ref={(el) => {
                            techNodeRefs.current[tech.name] = el;
                          }}
                          type="button"
                          onMouseEnter={() => handleTechActivate(tech.name)}
                          onFocus={() => handleTechActivate(tech.name)}
                          onClick={() => handleTechActivate(tech.name)}
                          style={{ "--tech-color": techColor }}
                          className={`graph-tech-node ${
                            active ? "is-active" : "is-dimmed"
                          } ${isProjectLinked ? "is-connected" : ""} ${
                            isDirectTech ? "is-pulsing is-direct-hover" : ""
                          }`}
                        >
                          <span
                            className="graph-tech-dot"
                            aria-hidden="true"
                          />
                          <span>{tech.name}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {!activeTechNode && activeProject && (
                  <div
                    ref={tooltipRef}
                    className="graph-tooltip"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="graph-tooltip-name">
                      {activeProject.name}
                    </div>
                    <p className="graph-tooltip-desc">
                      {activeProject.tagline}
                    </p>
                    {activeProject.cleanStack.length > 0 && (
                      <div className="graph-tooltip-tech">
                        {activeProject.cleanStack.join(" · ")}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile Vertical Graph Arrangement (under 768px) */}
          {isTouchLayout && (
            <div className="graph-mobile-list">
              {projectNodes.map((project) => {
                const active = activeProject?.id === project.id;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => handleProjectActivate(project.id, false)}
                    className={`graph-mobile-item ${
                      active ? "is-active" : "is-dimmed"
                    }`}
                    aria-pressed={active}
                  >
                    <div className="graph-mobile-top">
                      <span className="graph-project-icon" aria-hidden="true">
                        {renderProjectIcon(project.mockup)}
                      </span>
                      <span className="graph-project-name">{project.name}</span>
                    </div>
                    <div className="graph-mobile-techs">
                      {project.graphTech.map((tech) => (
                        <span
                          key={tech}
                          className="graph-tech-pill-sm"
                          style={{ "--tech-color": getTechColorVar(tech) }}
                        >
                          <span
                            className="graph-tech-dot"
                            aria-hidden="true"
                          />
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Mobile Tooltip Card Below Graph */}
        {isTouchLayout && activeProject && (
          <div
            className="graph-mobile-card"
            role="status"
            aria-live="polite"
          >
            <div className="graph-mobile-card-head">
              <div className="graph-tooltip-name">{activeProject.name}</div>
              <a
                href={`#project-${activeProject.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToProject(activeProject.id);
                }}
                className="graph-mobile-jump"
              >
                Open in Work →
              </a>
            </div>
            <p className="graph-tooltip-desc">{activeProject.tagline}</p>
            {activeProject.cleanStack.length > 0 && (
              <div className="graph-tooltip-tech">
                {activeProject.cleanStack.join(" · ")}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
