import { useState, useEffect, useRef, useCallback } from "react";
import {
  HERO_FLOATING_CHIPS,
  HERO_PROJECTS,
  PROFILE_FACTS,
} from "../data/heroConfig";
import {
  prefersReducedMotion,
  scrollToProject,
  useMagneticButton,
} from "../hooks/useHeroShared";
import useTilt from "../hooks/useTilt";
import AnimatedName from "./AnimatedName";
import ProjectMockupBody from "./ProjectMockups";
import {
  ArrowRightIcon,
  DownloadIcon,
  GithubIcon,
  LinkedinIcon,
} from "./Icons";

export default function HeroCentered() {
  const { onPointerMove: magMove, onPointerLeave: magLeave } =
    useMagneticButton();
  const { onMove: browserTiltMove, onLeave: browserTiltLeave } = useTilt({
    maxDeg: 5,
    cssVarsOnly: true,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const stageRef = useRef(null);
  const chipRafRef = useRef(0);

  // Crossfade every 5s between all 4 projects (paused on hover/focus; off for reduced motion)
  useEffect(() => {
    if (paused || prefersReducedMotion() || HERO_PROJECTS.length < 2) {
      return;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_PROJECTS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    return () => {
      if (chipRafRef.current) cancelAnimationFrame(chipRafRef.current);
    };
  }, []);

  const handleStagePointerMove = useCallback((e) => {
    if (prefersReducedMotion() || e.pointerType === "touch") return;
    if (
      !window.matchMedia ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const clientX = e.clientX;
    const clientY = e.clientY;
    if (chipRafRef.current) return;

    chipRafRef.current = requestAnimationFrame(() => {
      chipRafRef.current = 0;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = ((clientX - rect.left) / rect.width - 0.5) * 2;
      const dy = ((clientY - rect.top) / rect.height - 0.5) * 2;
      el.style.setProperty("--chip-px", `${(-dx * 10).toFixed(2)}px`);
      el.style.setProperty("--chip-py", `${(-dy * 8).toFixed(2)}px`);
    });
  }, []);

  const handleStagePointerLeave = useCallback(() => {
    const el = stageRef.current;
    if (el) {
      el.style.setProperty("--chip-px", "0px");
      el.style.setProperty("--chip-py", "0px");
    }
    setPaused(false);
  }, []);

  const activeProject = HERO_PROJECTS[activeIndex] || HERO_PROJECTS[0];

  return (
    <div className="hero3-wrap">
      <div className="hero-stagger" style={{ "--stagger": 0 }}>
        <div className="hero-status-pill">
          <span className="status-dot" aria-hidden="true" />
          <span>{PROFILE_FACTS.statusText}</span>
        </div>
      </div>

      <div className="hero-stagger" style={{ "--stagger": 1 }}>
        <AnimatedName
          firstName={PROFILE_FACTS.firstName}
          lastName={PROFILE_FACTS.lastName}
          className="hero3-title"
          inline
        />
      </div>

      <div className="hero-stagger" style={{ "--stagger": 2 }}>
        <p className="hero-role-line">{PROFILE_FACTS.roleLine}</p>
      </div>

      <div className="hero-stagger" style={{ "--stagger": 3 }}>
        <p className="hero3-bio">
          I turn everyday problems into clean, useful software, from desktop
          apps to responsive web experiences.
        </p>
      </div>

      <div className="hero-stagger" style={{ "--stagger": 4 }}>
        <div className="hero-actions hero-actions--centered">
          <a
            href="#work"
            className="hero-btn hero-btn--primary"
            onPointerMove={magMove}
            onPointerLeave={magLeave}
          >
            <span className="hero-btn-label">View Projects</span>
            <span className="hero-btn-arrow" aria-hidden="true">
              <ArrowRightIcon size={18} />
            </span>
          </a>

          <a
            href={PROFILE_FACTS.resumeUrl}
            download={PROFILE_FACTS.resumeFilename}
            className="hero-btn hero-btn--secondary"
          >
            <span className="hero-btn-download-icon" aria-hidden="true">
              <DownloadIcon size={18} />
            </span>
            <span>Resume</span>
          </a>

          <div className="hero-icon-actions">
            <a
              href={PROFILE_FACTS.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-icon-btn"
              data-tooltip="GitHub"
              aria-label="GitHub profile"
            >
              <span className="hero-icon-glyph" aria-hidden="true">
                <GithubIcon size={20} />
              </span>
            </a>
            <a
              href={PROFILE_FACTS.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-icon-btn"
              data-tooltip="LinkedIn"
              aria-label="LinkedIn profile"
            >
              <span className="hero-icon-glyph" aria-hidden="true">
                <LinkedinIcon size={20} />
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* SPOTLIGHT BROWSER MOCKUP + FLOATING CHIPS */}
      <div
        ref={stageRef}
        className="hero3-stage hero-stagger"
        style={{ "--stagger": 5 }}
        onPointerMove={handleStagePointerMove}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={handleStagePointerLeave}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setPaused(false);
          }
        }}
      >
        {HERO_FLOATING_CHIPS.map((chip, idx) => (
          <div
            key={chip.label}
            className={`hero3-float-chip hero3-float-chip--${idx + 1}`}
            style={{
              "--tech-color": chip.techColor,
              "--parallax-mult": (0.8 + idx * 0.25).toFixed(2),
            }}
          >
            <div
              className="hero3-float-chip-inner"
              style={{
                "--float-dur": chip.duration,
                "--float-delay": chip.delay,
              }}
            >
              <span className="hero3-chip-dot" aria-hidden="true" />
              <span>{chip.label}</span>
            </div>
          </div>
        ))}

        <div className="hero3-browser-crop">
          <div className="hero3-browser-lift">
            <div
              className="hero3-browser"
              onMouseMove={browserTiltMove}
              onMouseLeave={browserTiltLeave}
            >
              <span className="card-spotlight-glare" aria-hidden="true" />
              <div className="win-chrome win-chrome--spotlight">
                <div className="win-dots" aria-hidden="true">
                  <span className="win-dot win-dot--1" />
                  <span className="win-dot win-dot--2" />
                  <span className="win-dot win-dot--3" />
                </div>
                <div className="hero3-url-pill">{activeProject?.slug}</div>
              </div>

              <div className="hero3-browser-body">
                <aside className="hero3-sidebar" aria-label="Project switcher">
                  <div className="hero3-sidebar-brand">
                    <span className="hero3-brand-mark" aria-hidden="true" />
                    <span>Projects</span>
                  </div>
                  <div className="hero3-sidebar-nav">
                    {HERO_PROJECTS.map((project, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={project.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`hero3-nav-item ${
                            isActive ? "is-active" : ""
                          }`}
                          aria-current={isActive ? "true" : undefined}
                        >
                          {project.name}
                        </button>
                      );
                    })}
                  </div>
                </aside>

                <div className="hero3-main">
                  <div className="hero3-main-top">
                    <a
                      href={`#project-${activeProject?.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        if (activeProject) scrollToProject(activeProject.id);
                      }}
                      className="hero3-project-heading"
                    >
                      {activeProject?.name}
                    </a>
                    <span className="hero3-live-pill">
                      {activeProject?.status === "live"
                        ? "Live"
                        : activeProject?.status === "in-progress"
                        ? "In progress"
                        : "Completed"}
                    </span>
                  </div>

                  <div
                    key={activeProject?.id}
                    className="hero3-crossfade"
                    aria-hidden="true"
                  >
                    <ProjectMockupBody
                      mockup={activeProject?.mockup}
                      interactive={false}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className="hero3-tab-dots"
          role="group"
          aria-label="Select featured project preview"
        >
          {HERO_PROJECTS.map((project, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`hero3-tab-dot ${isActive ? "is-active" : ""}`}
                aria-label={`Show ${project.name}`}
                aria-pressed={isActive}
              >
                <span className="hero3-tab-dot-pill" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
