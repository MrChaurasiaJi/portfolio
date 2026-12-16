import { useCallback, useLayoutEffect, useRef } from "react";
import { getTechColorVar } from "../data/heroConfig";
import { prefersReducedMotion } from "../hooks/useHeroShared";
import {
  getTeamTypeBadge,
  getTechBadgeCode,
  isOwnerMember,
} from "../utils/projectHelpers";
import { FeatureIcon, MemberAvatarRing } from "./ProjectDetailShared";
import { ProjectMockupWindow } from "./ProjectMockups";
import { ArrowUpRightIcon, CloseIcon, GithubIcon } from "./Icons";

export default function ProjectDetailShowcase({
  projects,
  activeProject,
  activeIndex,
  direction,
  closeBtnRef,
  scrollAreaRef,
  onSelectProject,
  onClose,
}) {
  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const capsuleRef = useRef(null);
  const mockWrapRef = useRef(null);

  const syncCapsule = useCallback(() => {
    const capsule = capsuleRef.current;
    const activeTab = tabRefs.current[activeProject.id];
    if (!capsule || !activeTab) return;
    capsule.style.width = `${activeTab.offsetWidth}px`;
    capsule.style.transform = `translateX(${activeTab.offsetLeft}px)`;
    capsule.style.opacity = "1";
  }, [activeProject.id]);

  useLayoutEffect(() => {
    syncCapsule();
    window.addEventListener("resize", syncCapsule);
    return () => window.removeEventListener("resize", syncCapsule);
  }, [syncCapsule]);

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % projects.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + projects.length) % projects.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = projects.length - 1;

    if (nextIdx !== -1) {
      e.preventDefault();
      const target = projects[nextIdx];
      onSelectProject(target.id, nextIdx >= idx ? "next" : "prev");
      tabRefs.current[target.id]?.focus();
    }
  };

  const handleMockMove = (e) => {
    if (prefersReducedMotion()) return;
    if (
      !window.matchMedia ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const el = mockWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty("--pd-ry", `${(-7 + dx * 6).toFixed(2)}deg`);
    el.style.setProperty("--pd-rx", `${(3 - dy * 6).toFixed(2)}deg`);
  };

  const handleMockLeave = () => {
    const el = mockWrapRef.current;
    if (!el) return;
    el.style.setProperty("--pd-ry", "-7deg");
    el.style.setProperty("--pd-rx", "3deg");
  };

  const isLive = activeProject.status === "live";
  const hasFeatures = activeProject.features?.length > 0;
  const hasRoles = activeProject.roles?.length > 0;
  const hasTech = activeProject.tech?.length > 0;
  const hasLive = Boolean(activeProject.links?.live);
  const hasSource = Boolean(activeProject.links?.source);

  return (
    <div className="pd-sc">
      {/* Top Row */}
      <div className="pd-sc-topbar">
        <div
          ref={tabListRef}
          className="pd-sc-tabs"
          role="tablist"
          aria-label="Switch project"
        >
          <span
            ref={capsuleRef}
            className="pd-sc-capsule"
            aria-hidden="true"
          />
          {projects.map((proj, idx) => {
            const selected = proj.id === activeProject.id;
            const shortName =
              proj.id === "esap"
                ? "ESAP"
                : proj.id === "bank-management-system"
                ? "Bank System"
                : proj.title;
            return (
              <button
                key={proj.id}
                ref={(el) => {
                  tabRefs.current[proj.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                className={`pd-sc-tab ${selected ? "is-active" : ""}`}
                onClick={() =>
                  onSelectProject(
                    proj.id,
                    idx >= activeIndex ? "next" : "prev"
                  )
                }
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                {shortName}
              </button>
            );
          })}
        </div>

        <div className="pd-sc-top-actions">
          <span className="pd-hint" aria-hidden="true">
            ← / → to switch · esc to close
          </span>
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
        {/* Animated Project Body */}
        <div
          key={activeProject.id}
          className={`pd-sc-body pd-slide-${direction}`}
        >
        {/* Hero Split */}
        <div className="pd-sc-hero pd-rise" style={{ "--pd-i": 0 }}>
          <div className="pd-sc-hero-copy">
            <div className="wk-badges">
              <span
                className={`wk-status-badge ${
                  isLive ? "is-live" : "is-completed"
                }`}
              >
                <span className="wk-status-dot" aria-hidden="true" />
                <span>{isLive ? "LIVE" : "COMPLETED"}</span>
              </span>
              <span className="wk-type-badge">
                {getTeamTypeBadge(activeProject)}
              </span>
            </div>

            <h2 id="pd-dialog-title" className="pd-sc-title">
              {activeProject.title}
            </h2>

            {activeProject.highlight && (
              <p className="pd-sc-highlight">{activeProject.highlight}</p>
            )}

            <p className="pd-sc-summary">{activeProject.summary}</p>

            {(hasLive || hasSource) && (
              <div className="pd-sc-ctas">
                {hasLive && (
                  <a
                    href={activeProject.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-cta-primary"
                    aria-label={`Open live demo for ${activeProject.title} in a new tab`}
                  >
                    <span>Live demo</span>
                    <span className="wk-btn-arrow" aria-hidden="true">
                      <ArrowUpRightIcon size={16} />
                    </span>
                  </a>
                )}
                {hasSource && (
                  <a
                    href={activeProject.links.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wk-btn wk-btn--secondary"
                    aria-label={`View source code for ${activeProject.title} on GitHub in a new tab`}
                  >
                    <GithubIcon size={16} />
                    <span>View source</span>
                    <span className="wk-btn-arrow" aria-hidden="true">
                      <ArrowUpRightIcon size={14} />
                    </span>
                  </a>
                )}
              </div>
            )}
          </div>

          <div
            className="pd-sc-hero-media"
            onMouseMove={handleMockMove}
            onMouseLeave={handleMockLeave}
          >
            <div className="pd-sc-media-glow" aria-hidden="true" />
            <div ref={mockWrapRef} className="pd-sc-mock-tilt">
              <ProjectMockupWindow project={activeProject} tilt={false} />
            </div>
          </div>
        </div>

        {/* Features Section */}
        {hasFeatures && (
          <section
            className="pd-section pd-rise"
            style={{ "--pd-i": 1 }}
            aria-label="Project features"
          >
            <h3 className="pd-eyebrow">FEATURES</h3>
            <div className="pd-feat-grid">
              {activeProject.features.map((feat) => (
                <div key={feat} className="pd-feat-card">
                  <span className="pd-feat-icon" aria-hidden="true">
                    <FeatureIcon text={feat} size={18} />
                  </span>
                  <p className="pd-feat-text">{feat}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Team Section */}
        {hasRoles && (
          <section
            className="pd-section pd-rise"
            style={{ "--pd-i": 2 }}
            aria-label={activeProject.teamNote}
          >
            <h3 className="pd-eyebrow">
              {activeProject.teamNote.toUpperCase()}
            </h3>
            <div className="pd-team-grid">
              {activeProject.roles.map((member) => {
                const isYou = isOwnerMember(member.name);
                return (
                  <div
                    key={member.name}
                    className={`pd-member-card ${isYou ? "is-you" : ""}`}
                  >
                    <MemberAvatarRing
                      name={member.name}
                      size={56}
                      animKey={`${activeProject.id}-${member.name}`}
                    />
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
                        <GithubIcon size={16} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Tech Used Section */}
        {hasTech && (
          <section
            className="pd-section pd-rise"
            style={{ "--pd-i": 3 }}
            aria-label="Technologies used"
          >
            <h3 className="pd-eyebrow">TECH USED</h3>
            <div className="pd-tech-grid">
              {activeProject.tech.map((tech) => (
                <span
                  key={tech}
                  className="pd-tech-chip"
                  style={{ "--chip-color": getTechColorVar(tech) }}
                >
                  <span className="pd-tech-badge" aria-hidden="true">
                    {getTechBadgeCode(tech)}
                  </span>
                  <span className="pd-tech-label">{tech}</span>
                </span>
              ))}
            </div>
          </section>
        )}
        </div>
      </div>
    </div>
  );
}
