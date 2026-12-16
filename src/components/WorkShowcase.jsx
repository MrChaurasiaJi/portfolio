import { useRef, useState } from "react";
import { formatProjectNumber } from "../data/projects";
import useInView from "../hooks/useInView";
import useTilt from "../hooks/useTilt";
import { ProjectMockupWindow } from "./ProjectMockups";
import { useFlipList } from "../hooks/useFlipList";
import {
  WorkActionButtons,
  WorkBadges,
  WorkTechChips,
} from "./WorkShared";

function ShowcaseRow({
  project,
  displayIndex,
  reversed,
  isExiting,
  isSingle,
  onViewDetails,
}) {
  const [inViewRef, inView] = useInView(0.12);
  const { onMove, onLeave } = useTilt({ maxDeg: 4, cssVarsOnly: true });
  const [hoverTick, setHoverTick] = useState(0);

  const setCardRef = (el) => {
    inViewRef.current = el;
  };

  return (
    <article
      id={`project-${project.id}`}
      data-flip-id={project.id}
      ref={setCardRef}
      onMouseMove={onMove}
      onMouseEnter={() => setHoverTick((n) => n + 1)}
      onMouseLeave={onLeave}
      onFocus={(e) => {
        if (e.target === e.currentTarget) setHoverTick((n) => n + 1);
      }}
      tabIndex={0}
      className={`wk-row ${reversed ? "is-reversed" : ""} ${
        inView ? "is-in-view" : ""
      } ${isExiting ? "is-exiting" : ""} ${isSingle ? "is-single" : ""}`}
      style={{ "--wk-i": displayIndex }}
    >
      <span className="card-hairline" aria-hidden="true" />
      <span className="card-spotlight-glare" aria-hidden="true" />

      <div className="wk-row-copy">
        <span className="wk-row-num" aria-hidden="true">
          {formatProjectNumber(displayIndex)}
        </span>

        <WorkBadges project={project} />

        <h3 className="wk-card-title">
          <span className="wk-card-title-text">{project.title}</span>
        </h3>

        <p className="wk-card-tagline">{project.tagline}</p>
        <p className="wk-card-desc">{project.summary}</p>
        {project.teamNote && <p className="wk-card-role">{project.teamNote}</p>}

        <WorkTechChips tech={project.tech} />
        <WorkActionButtons project={project} onViewDetails={onViewDetails} />
      </div>

      <div className="wk-row-media">
        <ProjectMockupWindow
          project={project}
          cardHoverCount={hoverTick}
          tilt
        />
      </div>
    </article>
  );
}

export default function WorkShowcase({
  projects,
  exitingIds,
  filterKey,
  onViewDetails,
}) {
  const listRef = useRef(null);
  const flipDeps = `${filterKey}:${projects.map((p) => p.id).join(",")}`;
  useFlipList(listRef, flipDeps);

  const isSingle = projects.length === 1;

  return (
    <div
      ref={listRef}
      className={`wk-showcase ${isSingle ? "is-single-result" : ""}`}
    >
      {projects.map((project, idx) => (
        <ShowcaseRow
          key={project.id}
          project={project}
          displayIndex={idx}
          reversed={!isSingle && idx % 2 === 1}
          isExiting={exitingIds.has(project.id)}
          isSingle={isSingle}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}
