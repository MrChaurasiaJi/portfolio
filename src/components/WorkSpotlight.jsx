import { useEffect, useRef, useState } from "react";
import { formatProjectNumber } from "../data/projects";
import useInView from "../hooks/useInView";
import useTilt from "../hooks/useTilt";
import { ProjectMockupWindow } from "./ProjectMockups";
import { STATUS_META, useFlipList } from "../hooks/useFlipList";
import {
  WorkActionButtons,
  WorkBadges,
  WorkTechChips,
} from "./WorkShared";

export default function WorkSpotlight({
  projects,
  exitingIds,
  filterKey,
  onViewDetails,
}) {
  const [sectionRef, inView] = useInView(0.1);
  const listRef = useRef(null);
  const { onMove: panelMove, onLeave: panelLeave } = useTilt({
    maxDeg: 4,
    cssVarsOnly: true,
  });

  const [pinnedId, setPinnedId] = useState(projects[0]?.id || null);
  const [hoverId, setHoverId] = useState(null);
  const [panelHoverTick, setPanelHoverTick] = useState(0);
  const [mobileOpenId, setMobileOpenId] = useState(projects[0]?.id || null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(max-width: 900px)").matches
  );

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 900px)");
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const flipDeps = `${filterKey}:${projects.map((p) => p.id).join(",")}`;
  useFlipList(listRef, flipDeps);

  const visibleIds = new Set(projects.map((p) => p.id));
  const resolvedPinnedId =
    pinnedId && visibleIds.has(pinnedId) ? pinnedId : projects[0]?.id || null;
  const resolvedActiveId =
    hoverId && visibleIds.has(hoverId) ? hoverId : resolvedPinnedId;

  const activeIndex = Math.max(
    0,
    projects.findIndex((p) => p.id === resolvedActiveId)
  );
  const activeProject = projects[activeIndex] || projects[0];
  const isSingle = projects.length === 1;

  if (!activeProject) return null;

  // Mobile accordion layout (<900px)
  if (isMobile) {
    return (
      <div
        ref={sectionRef}
        className={`wk-spotlight-mobile ${inView ? "is-in-view" : ""}`}
      >
        {projects.map((project, idx) => {
          const isOpen = isSingle || mobileOpenId === project.id;
          const status = STATUS_META[project.status] || STATUS_META.completed;
          return (
            <article
              key={project.id}
              id={`project-${project.id}`}
              className={`wk-acc-item ${isOpen ? "is-open" : ""} ${
                exitingIds.has(project.id) ? "is-exiting" : ""
              }`}
            >
              <button
                type="button"
                className="wk-acc-trigger"
                aria-expanded={isOpen}
                onClick={() =>
                  setMobileOpenId((prev) =>
                    prev === project.id && !isSingle ? null : project.id
                  )
                }
              >
                <span className="wk-spot-num">{formatProjectNumber(idx)}</span>
                <span className="wk-acc-head-copy">
                  <span className="wk-acc-title">{project.title}</span>
                  <span className="wk-acc-tagline">{project.tagline}</span>
                </span>
                <span className={`wk-status-badge ${status.className}`}>
                  <span className="wk-status-dot" aria-hidden="true" />
                  <span>{status.label}</span>
                </span>
              </button>

              {isOpen && (
                <div className="wk-acc-panel">
                  <WorkBadges project={project} />
                  <p className="wk-card-desc">{project.summary}</p>
                  {project.teamNote && (
                    <p className="wk-card-role">{project.teamNote}</p>
                  )}
                  <WorkTechChips tech={project.tech} />
                  <ProjectMockupWindow project={project} tilt={false} />
                  <WorkActionButtons
                    project={project}
                    onViewDetails={onViewDetails}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    );
  }

  // Desktop Spotlight layout
  return (
    <div
      ref={sectionRef}
      className={`wk-spotlight ${isSingle ? "is-single-result" : ""} ${
        inView ? "is-in-view" : ""
      }`}
    >
      {!isSingle && (
        <div
          ref={listRef}
          className="wk-spot-list"
          role="listbox"
          aria-label="Select a project to preview"
          onMouseLeave={() => setHoverId(null)}
        >
          {projects.map((project, idx) => {
            const isSelected = project.id === resolvedPinnedId;
            const isActive = project.id === resolvedActiveId;
            const status = STATUS_META[project.status] || STATUS_META.completed;
            const isExiting = exitingIds.has(project.id);

            return (
              <button
                key={project.id}
                id={`project-${project.id}`}
                data-flip-id={project.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`wk-spot-item ${isActive ? "is-active" : ""} ${
                  isExiting ? "is-exiting" : ""
                }`}
                style={{ "--wk-i": idx }}
                onMouseEnter={() => setHoverId(project.id)}
                onFocus={() => setHoverId(project.id)}
                onClick={() => setPinnedId(project.id)}
              >
                <div className="wk-spot-item-top">
                  <span className="wk-spot-num">
                    {formatProjectNumber(idx)}
                  </span>
                  <span className={`wk-status-badge ${status.className}`}>
                    <span className="wk-status-dot" aria-hidden="true" />
                    <span>{status.label}</span>
                  </span>
                </div>
                <div className="wk-spot-title">{project.title}</div>
                <div className="wk-spot-tagline">{project.tagline}</div>
              </button>
            );
          })}
        </div>
      )}

      <article
        id={isSingle ? `project-${activeProject.id}` : undefined}
        className={`wk-spot-preview ${
          exitingIds.has(activeProject.id) ? "is-exiting" : ""
        }`}
        onMouseMove={panelMove}
        onMouseEnter={() => setPanelHoverTick((n) => n + 1)}
        onMouseLeave={panelLeave}
      >
        <span className="card-hairline" aria-hidden="true" />
        <span className="card-spotlight-glare" aria-hidden="true" />

        <div key={activeProject.id} className="wk-spot-panel-inner">
          <div className="wk-spot-panel-head">
            <span className="wk-spot-panel-num" aria-hidden="true">
              {formatProjectNumber(activeIndex)}
            </span>
            <WorkBadges project={activeProject} />
          </div>

          <h3 className="wk-card-title wk-card-title--lg">
            <span className="wk-card-title-text">{activeProject.title}</span>
          </h3>

          <p className="wk-card-tagline">{activeProject.tagline}</p>
          <p className="wk-card-desc">{activeProject.summary}</p>
          {activeProject.teamNote && (
            <p className="wk-card-role">{activeProject.teamNote}</p>
          )}

          <WorkTechChips tech={activeProject.tech} />

          <div className="wk-spot-mockup">
            <ProjectMockupWindow
              project={activeProject}
              cardHoverCount={panelHoverTick}
              tilt
            />
          </div>

          <WorkActionButtons
            project={activeProject}
            onViewDetails={onViewDetails}
          />
        </div>
      </article>
    </div>
  );
}
