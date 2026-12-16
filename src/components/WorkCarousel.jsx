import { useCallback, useEffect, useRef, useState } from "react";
import { formatProjectNumber } from "../data/projects";
import useInView from "../hooks/useInView";
import useTilt from "../hooks/useTilt";
import { ProjectMockupWindow } from "./ProjectMockups";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";
import {
  WorkActionButtons,
  WorkBadges,
  WorkTechChips,
} from "./WorkShared";

function getCircularOffset(idx, activeIdx, total) {
  if (total <= 1) return 0;
  let diff = idx - activeIdx;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

function CarouselCard({
  project,
  index,
  offset,
  isSingle,
  isExiting,
  onSelect,
  onViewDetails,
}) {
  const { onMove, onLeave } = useTilt({ maxDeg: 4, cssVarsOnly: true });
  const [hoverTick, setHoverTick] = useState(0);
  const isActive = offset === 0;

  let slotClass = "is-hidden";
  if (isActive) slotClass = "is-center";
  else if (offset === -1) slotClass = "is-left";
  else if (offset === 1) slotClass = "is-right";

  return (
    <article
      id={`project-${project.id}`}
      className={`wk-car-card ${slotClass} ${isSingle ? "is-single" : ""} ${
        isExiting ? "is-exiting" : ""
      }`}
      aria-hidden={!isActive && !isSingle && slotClass === "is-hidden"}
      onMouseMove={isActive ? onMove : undefined}
      onMouseEnter={() => {
        if (isActive) setHoverTick((n) => n + 1);
      }}
      onMouseLeave={isActive ? onLeave : undefined}
      onClick={() => {
        if (!isActive) onSelect(index);
      }}
    >
      <span className="card-hairline" aria-hidden="true" />
      <span className="card-spotlight-glare" aria-hidden="true" />

      <div className="wk-car-card-content">
        <div className="wk-car-top">
          <span className="wk-car-num" aria-hidden="true">
            {formatProjectNumber(index)}
          </span>
          <WorkBadges project={project} />
        </div>

        <h3 className="wk-card-title wk-card-title--car">
          <span className="wk-card-title-text">{project.title}</span>
        </h3>

        <p className="wk-card-tagline wk-card-tagline--car">{project.tagline}</p>
        <p className="wk-card-desc wk-card-desc--car">{project.summary}</p>
        {project.teamNote && (
          <p className="wk-card-role wk-card-role--car">{project.teamNote}</p>
        )}

        <WorkTechChips tech={project.tech} maxVisible={5} />

        <div className="wk-car-mockup">
          <ProjectMockupWindow
            project={project}
            cardHoverCount={hoverTick}
            compact
            interactive={isActive}
            tilt={isActive}
          />
        </div>
      </div>

      <div className="wk-car-footer">
        <div
          className={`wk-car-footer-actions ${!isActive ? "is-inert" : ""}`}
          inert={!isActive}
          aria-hidden={!isActive}
        >
          <WorkActionButtons project={project} onViewDetails={onViewDetails} />
        </div>
        {!isActive && (
          <div className="wk-car-click-hint">Click to preview</div>
        )}
      </div>
    </article>
  );
}

export default function WorkCarousel({
  projects,
  exitingIds,
  filterKey,
  onViewDetails,
}) {
  const [sectionRef, inView] = useInView(0.1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  const dragStartRef = useRef(null);

  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setActiveIndex(0);
  }

  const total = projects.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const isSingle = total === 1;

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const handlePointerDown = (e) => {
    if (total <= 1) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e) => {
    if (!dragStartRef.current || total <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  // Clamp index cleanly if array shrinks
  useEffect(() => {
    if (activeIndex >= total && total > 0) {
      const id = requestAnimationFrame(() => setActiveIndex(0));
      return () => cancelAnimationFrame(id);
    }
  }, [activeIndex, total]);

  if (total === 0) return null;

  return (
    <div
      ref={sectionRef}
      className={`wk-carousel ${isSingle ? "is-single-result" : ""} ${
        inView ? "is-in-view" : ""
      }`}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects carousel"
      onKeyDown={handleKeyDown}
    >
      <div
        className="wk-car-stage"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartRef.current = null;
        }}
      >
        {projects.map((project, idx) => (
          <CarouselCard
            key={project.id}
            project={project}
            index={idx}
            offset={getCircularOffset(idx, safeIndex, total)}
            isSingle={isSingle}
            isExiting={exitingIds.has(project.id)}
            onSelect={setActiveIndex}
            onViewDetails={onViewDetails}
          />
        ))}
      </div>

      {/* Controls & Progress Dock */}
      <div className="wk-car-dock">
        {!isSingle && (
          <button
            type="button"
            className="wk-car-arrow"
            onClick={goPrev}
            aria-label="Previous project"
          >
            <ChevronLeftIcon size={18} />
          </button>
        )}

        <div className="wk-car-segments" role="group" aria-label="Choose slide">
          {projects.map((project, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={project.id}
                type="button"
                className={`wk-car-seg ${isActive ? "is-active" : ""}`}
                aria-label={`Show ${project.title}`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => setActiveIndex(idx)}
              >
                <span className="wk-car-seg-pill" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <span className="wk-car-counter">
          {formatProjectNumber(safeIndex)} / {formatProjectNumber(total - 1)}
        </span>

        {!isSingle && (
          <button
            type="button"
            className="wk-car-arrow"
            onClick={goNext}
            aria-label="Next project"
          >
            <ChevronRightIcon size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
