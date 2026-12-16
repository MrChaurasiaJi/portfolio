import { useCallback, useLayoutEffect, useRef } from "react";
import { getTechColorVar } from "../data/heroConfig";
import { useMagneticButton } from "../hooks/useHeroShared";
import { STATUS_META, TYPE_LABELS } from "../hooks/useFlipList";
import { ArrowRightIcon, ArrowUpRightIcon, GithubIcon } from "./Icons";

export function WorkFilterBar({ filters, activeFilter, onChange }) {
  const listRef = useRef(null);
  const tabRefs = useRef({});
  const capsuleRef = useRef(null);

  const syncCapsule = useCallback(() => {
    const listEl = listRef.current;
    const capsuleEl = capsuleRef.current;
    const activeEl = tabRefs.current[activeFilter];
    if (!listEl || !capsuleEl || !activeEl) return;

    const x = activeEl.offsetLeft;
    const w = activeEl.offsetWidth;
    capsuleEl.style.width = `${w}px`;
    capsuleEl.style.transform = `translateX(${x}px)`;
    capsuleEl.style.opacity = "1";
  }, [activeFilter]);

  useLayoutEffect(() => {
    syncCapsule();
    window.addEventListener("resize", syncCapsule);
    return () => window.removeEventListener("resize", syncCapsule);
  }, [syncCapsule]);

  const handleKeyDown = (e, idx) => {
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % filters.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + filters.length) % filters.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = filters.length - 1;

    if (nextIdx !== -1) {
      e.preventDefault();
      const targetFilter = filters[nextIdx];
      onChange(targetFilter.id);
      tabRefs.current[targetFilter.id]?.focus();
    }
  };

  return (
    <div
      ref={listRef}
      className="wk-filter-bar"
      role="tablist"
      aria-label="Filter projects by team size"
    >
      <span ref={capsuleRef} className="wk-filter-capsule" aria-hidden="true" />
      {filters.map((f, idx) => {
        const selected = activeFilter === f.id;
        return (
          <button
            key={f.id}
            ref={(el) => {
              tabRefs.current[f.id] = el;
            }}
            type="button"
            role="tab"
            id={`wk-tab-${f.id}`}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className={`wk-filter-tab ${selected ? "is-active" : ""}`}
            onClick={() => onChange(f.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          >
            <span>{f.label}</span>
            <span className="wk-filter-count">{f.count}</span>
          </button>
        );
      })}
    </div>
  );
}

export function WorkBadges({ project }) {
  const status = STATUS_META[project.status] || STATUS_META.completed;
  const typeLabel = TYPE_LABELS[project.type] || TYPE_LABELS.group;

  return (
    <div className="wk-badges">
      <span className={`wk-status-badge ${status.className}`}>
        <span className="wk-status-dot" aria-hidden="true" />
        <span>{status.label}</span>
      </span>
      <span className="wk-type-badge">{typeLabel}</span>
      {project.highlight && (
        <span className="wk-extra-badge">{project.highlight}</span>
      )}
    </div>
  );
}

export function WorkTechChips({ tech, maxVisible = 0 }) {
  if (!tech || tech.length === 0) return null;

  const limit = maxVisible > 0 && tech.length > maxVisible ? maxVisible : tech.length;
  const visible = tech.slice(0, limit);
  const remaining = tech.length - visible.length;

  return (
    <div className="wk-tech-list">
      {visible.map((item) => (
        <span
          key={item}
          className="wk-chip"
          style={{ "--chip-color": getTechColorVar(item) }}
        >
          <span className="wk-chip-dot" aria-hidden="true" />
          <span>{item}</span>
        </span>
      ))}
      {remaining > 0 && (
        <span
          className="wk-chip wk-chip--more"
          title={tech.slice(limit).join(", ")}
        >
          +{remaining}
        </span>
      )}
    </div>
  );
}

export function WorkActionButtons({ project, onViewDetails }) {
  const { onPointerMove, onPointerLeave } = useMagneticButton();
  const hasLive = Boolean(project.links?.live);
  const hasSource = Boolean(project.links?.source);

  return (
    <div className="wk-actions">
      {onViewDetails && (
        <button
          type="button"
          className="wk-btn wk-btn--details"
          aria-haspopup="dialog"
          aria-label={`View details for ${project.title}`}
          onClick={(e) => {
            const cardEl = e.currentTarget.closest("article") || e.currentTarget;
            onViewDetails(project.id, e.currentTarget, cardEl);
          }}
        >
          <span>View details</span>
          <span className="wk-btn-arrow-x" aria-hidden="true">
            <ArrowRightIcon size={15} />
          </span>
        </button>
      )}

      {hasLive && (
        <a
          href={project.links.live}
          target="_blank"
          rel="noopener noreferrer"
          className="wk-btn wk-btn--primary"
          aria-label={`Open live site for ${project.title} in a new tab`}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        >
          <span className="wk-btn-label">Live site</span>
          <span className="wk-btn-arrow" aria-hidden="true">
            <ArrowUpRightIcon size={16} />
          </span>
        </a>
      )}

      {hasSource && (
        <a
          href={project.links.source}
          target="_blank"
          rel="noopener noreferrer"
          className={`wk-btn ${
            !hasLive ? "wk-btn--primary" : "wk-btn--secondary"
          }`}
          aria-label={`View source code for ${project.title} on GitHub in a new tab`}
          onPointerMove={!hasLive ? onPointerMove : undefined}
          onPointerLeave={!hasLive ? onPointerLeave : undefined}
        >
          <GithubIcon size={16} />
          <span>View source</span>
          <span className="wk-btn-arrow" aria-hidden="true">
            <ArrowUpRightIcon size={14} />
          </span>
        </a>
      )}
    </div>
  );
}
