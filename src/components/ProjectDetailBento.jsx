import { useState } from "react";
import { getTechColorVar } from "../data/heroConfig";
import { formatProjectNumber } from "../data/projects";
import { prefersReducedMotion } from "../hooks/useHeroShared";
import {
  formatShortUrl,
  getSecondStat,
  getTeamCount,
  isOwnerMember,
} from "../utils/projectHelpers";
import {
  CountUpNumber,
  FeatureIcon,
  MemberAvatarRing,
} from "./ProjectDetailShared";
import {
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  GithubIcon,
} from "./Icons";

export default function ProjectDetailBento({
  projects,
  activeProject,
  activeIndex,
  direction,
  closeBtnRef,
  scrollAreaRef,
  onSelectProject,
  onClose,
}) {
  const [activeFeatIdx, setActiveFeatIdx] = useState(0);
  const [prevProjId, setPrevProjId] = useState(activeProject.id);

  if (prevProjId !== activeProject.id) {
    setPrevProjId(activeProject.id);
    setActiveFeatIdx(0);
  }

  const handleTileMove = (e) => {
    if (prefersReducedMotion()) return;
    if (
      !window.matchMedia ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const total = projects.length;
  const goPrev = () => {
    const nextIdx = (activeIndex - 1 + total) % total;
    onSelectProject(projects[nextIdx].id, "prev");
  };
  const goNext = () => {
    const nextIdx = (activeIndex + 1) % total;
    onSelectProject(projects[nextIdx].id, "next");
  };

  const isLive = activeProject.status === "live";
  const hasFeatures = activeProject.features?.length > 0;
  const hasRoles = activeProject.roles?.length > 0;
  const hasTech = activeProject.tech?.length > 0;
  const hasLive = Boolean(activeProject.links?.live);
  const hasSource = Boolean(activeProject.links?.source);

  const teamCount = getTeamCount(activeProject);
  const secondStat = getSecondStat(activeProject);
  const shortTitle =
    activeProject.id === "esap" ? "ESAP" : activeProject.title;

  return (
    <div className="pd-bento">
      {/* Top Row */}
      <div className="pd-bento-topbar">
        <button
          type="button"
          className="pd-breadcrumb"
          onClick={onClose}
          aria-label="Back to Selected work"
        >
          <span aria-hidden="true">←</span>
          <span>Selected work</span>
          <span className="pd-breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <span className="pd-breadcrumb-cur">{shortTitle}</span>
        </button>

        <div className="pd-bento-controls">
          <div className="pd-bento-nav">
            <button
              type="button"
              className="pd-bento-nav-btn"
              onClick={goPrev}
              aria-label="Previous project"
            >
              <ChevronLeftIcon size={16} />
            </button>
            <span className="pd-bento-counter">
              {formatProjectNumber(activeIndex)} /{" "}
              {formatProjectNumber(total - 1)}
            </span>
            <button
              type="button"
              className="pd-bento-nav-btn"
              onClick={goNext}
              aria-label="Next project"
            >
              <ChevronRightIcon size={16} />
            </button>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="pd-close-btn"
            aria-label="Close project details"
            onClick={onClose}
          >
            <CloseIcon size={18} />
          </button>
        </div>
      </div>

      {/* Scrollable Inner Area */}
      <div ref={scrollAreaRef} className="pd-scroll-area">
        {/* 12-Column Bento Grid */}
        <div
          key={activeProject.id}
          className={`pd-bento-grid pd-slide-${direction}`}
        >
        {/* Hero Tile (8 x 4) */}
        <div
          className="pd-bento-tile pd-bento-hero pd-rise"
          style={{ "--pd-i": 0 }}
          onMouseMove={handleTileMove}
        >
          <span className="pd-bento-mesh" aria-hidden="true" />
          <span className="pd-bento-spotlight" aria-hidden="true" />
          <div className="pd-bento-tile-inner">
            {activeProject.highlight && (
              <span className="wk-extra-badge">{activeProject.highlight}</span>
            )}
            <h2 id="pd-dialog-title" className="pd-bento-title">
              {activeProject.title}
            </h2>
            <p className="pd-bento-summary">{activeProject.summary}</p>
          </div>
        </div>

        {/* Status Tile (4 x 2) */}
        <div
          className={`pd-bento-tile pd-bento-status ${
            isLive ? "is-live" : "is-done"
          } pd-rise`}
          style={{ "--pd-i": 1 }}
          onMouseMove={handleTileMove}
        >
          <span className="pd-bento-spotlight" aria-hidden="true" />
          <div className="pd-bento-tile-inner">
            <div className="pd-bento-status-row">
              <span
                className={`pd-bento-status-dot ${
                  isLive ? "is-live" : "is-done"
                }`}
                aria-hidden="true"
              />
              <span className="pd-bento-status-word">
                {isLive ? "LIVE" : "DONE"}
              </span>
            </div>

            {hasLive ? (
              <>
                <span className="pd-bento-url">
                  {formatShortUrl(activeProject.links.live)}
                </span>
                <a
                  href={activeProject.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pd-bento-link"
                  aria-label={`Open live site for ${activeProject.title} in a new tab`}
                >
                  <span>Open live site</span>
                  <span className="wk-btn-arrow" aria-hidden="true">
                    <ArrowUpRightIcon size={14} />
                  </span>
                </a>
              </>
            ) : hasSource ? (
              <a
                href={activeProject.links.source}
                target="_blank"
                rel="noopener noreferrer"
                className="pd-bento-link"
                aria-label={`View source code for ${activeProject.title} on GitHub in a new tab`}
              >
                <GithubIcon size={14} />
                <span>View source</span>
                <span className="wk-btn-arrow" aria-hidden="true">
                  <ArrowUpRightIcon size={14} />
                </span>
              </a>
            ) : null}
          </div>
        </div>

        {/* Number Tile 1: Team Count (2 x 2) */}
        <div
          className="pd-bento-tile pd-bento-stat pd-bento-stat--1 pd-rise"
          style={{ "--pd-i": 2 }}
          onMouseMove={handleTileMove}
        >
          <span className="pd-bento-spotlight" aria-hidden="true" />
          <div className="pd-bento-tile-inner">
            <CountUpNumber
              value={teamCount}
              triggerKey={`${activeProject.id}-team`}
            />
            <span className="pd-bento-stat-label">
              {teamCount === 1 ? "Solo builder" : "Team members"}
            </span>
          </div>
        </div>

        {/* Number Tile 2: User roles / Technologies (2 x 2) */}
        <div
          className="pd-bento-tile pd-bento-stat pd-bento-stat--2 pd-rise"
          style={{ "--pd-i": 3 }}
          onMouseMove={handleTileMove}
        >
          <span className="pd-bento-spotlight" aria-hidden="true" />
          <div className="pd-bento-tile-inner">
            <CountUpNumber
              value={secondStat.value}
              triggerKey={`${activeProject.id}-stat2`}
            />
            <span className="pd-bento-stat-label">{secondStat.label}</span>
          </div>
        </div>

        {/* Features Tile (7 x 4) */}
        {hasFeatures && (
          <div
            className="pd-bento-tile pd-bento-features pd-rise"
            style={{ "--pd-i": 4 }}
            onMouseMove={handleTileMove}
          >
            <span className="pd-bento-spotlight" aria-hidden="true" />
            <div className="pd-bento-tile-inner">
              <h3 className="pd-eyebrow">FEATURES</h3>
              <ol className="pd-bento-feat-list">
                {activeProject.features.map((feat, idx) => {
                  const active = idx === activeFeatIdx;
                  return (
                    <li
                      key={feat}
                      tabIndex={0}
                      className={`pd-bento-feat-row ${
                        active ? "is-active" : ""
                      }`}
                      onMouseEnter={() => setActiveFeatIdx(idx)}
                      onFocus={() => setActiveFeatIdx(idx)}
                    >
                      <span className="pd-bento-feat-num">
                        {formatProjectNumber(idx)}
                      </span>
                      <span className="pd-bento-feat-icon" aria-hidden="true">
                        <FeatureIcon text={feat} size={15} />
                      </span>
                      <span className="pd-bento-feat-text">{feat}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}

        {/* Team Tile (5 x 4) */}
        {hasRoles && (
          <div
            className="pd-bento-tile pd-bento-team pd-rise"
            style={{ "--pd-i": 5 }}
            onMouseMove={handleTileMove}
          >
            <span className="pd-bento-spotlight" aria-hidden="true" />
            <div className="pd-bento-tile-inner">
              <div className="pd-bento-team-head">
                <h3 className="pd-eyebrow">
                  {activeProject.teamNote.toUpperCase()}
                </h3>
                <div className="pd-avatar-stack" aria-hidden="true">
                  {activeProject.roles.map((member, idx) => (
                    <span
                      key={member.name}
                      className="pd-stack-item"
                      style={{ "--stack-i": idx }}
                    >
                      <MemberAvatarRing
                        name={member.name}
                        size={36}
                        compact
                        animKey={`${activeProject.id}-s-${member.name}`}
                      />
                    </span>
                  ))}
                </div>
              </div>

              <ul className="pd-bento-member-list">
                {activeProject.roles.map((member) => {
                  const isYou = isOwnerMember(member.name);
                  return (
                    <li
                      key={member.name}
                      className={`pd-bento-member-row ${isYou ? "is-you" : ""}`}
                    >
                      <div className="pd-member-copy">
                        <div className="pd-member-name-row">
                          <span className="pd-member-name">{member.name}</span>
                          {isYou && <span className="pd-you-badge">YOU</span>}
                        </div>
                        <span className="pd-member-role">{member.work}</span>
                      </div>
                      {member.github && (
                        <a
                          href={member.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pd-member-gh"
                          aria-label={`GitHub profile of ${member.name}`}
                        >
                          <GithubIcon size={15} />
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

        {/* Tech Tile (12 x 2) */}
        {hasTech && (
          <div
            className="pd-bento-tile pd-bento-tech pd-rise"
            style={{ "--pd-i": 6 }}
            onMouseMove={handleTileMove}
          >
            <span className="pd-bento-spotlight" aria-hidden="true" />
            <div className="pd-bento-tile-inner">
              <h3 className="pd-eyebrow">TECH STACK</h3>
              <div className="wk-tech-list">
                {activeProject.tech.map((item) => (
                  <span
                    key={item}
                    className="wk-chip"
                    style={{ "--chip-color": getTechColorVar(item) }}
                  >
                    <span className="wk-chip-dot" aria-hidden="true" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
