import { useState, useEffect, useRef, useCallback } from "react";
import useInView from "../hooks/useInView";
import useTilt from "../hooks/useTilt";
import {
  HERO_STACK_TECH_CHIPS,
  PROFILE_FACTS,
  STACK_WINDOW_PROJECTS,
  getTechColorVar,
} from "../data/heroConfig";
import {
  prefersReducedMotion,
  scrollToProject,
  useMagneticButton,
} from "../hooks/useHeroShared";
import AnimatedName from "./AnimatedName";
import ProjectMockupBody from "./ProjectMockups";
import {
  ArrowRightIcon,
  DownloadIcon,
  GithubIcon,
  LinkedinIcon,
} from "./Icons";

function formatOrdinal(num) {
  if (num === 1) return "1st";
  if (num === 2) return "2nd";
  return `${num}rd`;
}

const SLOT_POSITIONS = ["back", "middle", "front"];

function HeroStatsRow() {
  const [statsRef, statsInView] = useInView(0.1);
  const projectsRef = useRef(null);
  const yearRef = useRef(null);
  const cgpaRef = useRef(null);
  const rafRef = useRef(0);

  const runCountUp = useCallback((onlyTarget) => {
    if (prefersReducedMotion()) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    let lastTick = 0;
    const duration = 760;
    const start = performance.now();

    const step = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      if (elapsed < 1 && now - lastTick < 28) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }
      lastTick = now;
      const eased = 1 - Math.pow(1 - elapsed, 3);

      if ((!onlyTarget || onlyTarget === "projects") && projectsRef.current) {
        projectsRef.current.textContent = `${Math.round(4 * eased)}+`;
      }
      if ((!onlyTarget || onlyTarget === "year") && yearRef.current) {
        yearRef.current.textContent = formatOrdinal(
          Math.max(1, Math.round(1 + 2 * eased))
        );
      }
      if ((!onlyTarget || onlyTarget === "cgpa") && cgpaRef.current) {
        cgpaRef.current.textContent = (8.23 * eased).toFixed(2);
      }
      if (elapsed < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (!statsInView) return;
    runCountUp(null);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [statsInView, runCountUp]);

  return (
    <div
      className="hero-stagger hero2-stats-wrap"
      style={{ "--stagger": 6 }}
      ref={statsRef}
    >
      <div className="hero2-stats">
        <div
          className="hero2-stat"
          onMouseEnter={() => runCountUp("projects")}
        >
          <span ref={projectsRef} className="hero2-stat-num">
            4+
          </span>
          <span className="hero2-stat-label">Shipped projects</span>
        </div>
        <div className="hero2-stat-divider" aria-hidden="true" />
        <div className="hero2-stat" onMouseEnter={() => runCountUp("year")}>
          <span ref={yearRef} className="hero2-stat-num">
            3rd
          </span>
          <span className="hero2-stat-label">Year, B.Tech CSE</span>
        </div>
        <div className="hero2-stat-divider" aria-hidden="true" />
        <div className="hero2-stat" onMouseEnter={() => runCountUp("cgpa")}>
          <span ref={cgpaRef} className="hero2-stat-num">
            8.23
          </span>
          <span className="hero2-stat-label">CGPA</span>
        </div>
      </div>
    </div>
  );
}

function StackWindowCard({ project, slot, idx, onWindowClick }) {
  const { onMove, onLeave } = useTilt({ maxDeg: 5, cssVarsOnly: true });

  return (
    <div
      className={`stack-slot stack-slot--${slot}`}
      style={{ "--stack-i": idx }}
    >
      <div className="stack-entrance">
        <div className="stack-float">
          <a
            href={`#project-${project.id}`}
            onClick={(e) => onWindowClick(e, project.id)}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            className="stack-window"
            aria-label={`${project.slug} — Open ${project.name} in Selected Work`}
          >
            <span className="stack-window-topline" aria-hidden="true" />
            <span className="card-spotlight-glare" aria-hidden="true" />
            <div className="win-chrome">
              <div className="win-dots" aria-hidden="true">
                <span className="win-dot win-dot--1" />
                <span className="win-dot win-dot--2" />
                <span className="win-dot win-dot--3" />
              </div>
              <span className="win-slug">{project.slug}</span>
            </div>
            <div className="win-body">
              <ProjectMockupBody mockup={project.mockup} compact />
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function HeroStack() {
  const { onPointerMove: magMove, onPointerLeave: magLeave } =
    useMagneticButton();

  const [fannedOnTap, setFannedOnTap] = useState(false);

  const handleWindowClick = (e, projectId) => {
    e.preventDefault();
    const isTouch =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(hover: none)").matches;

    if (isTouch && !fannedOnTap) {
      setFannedOnTap(true);
      return;
    }
    scrollToProject(projectId);
  };

  return (
    <div className="hero-grid hero-grid--stack">
      {/* LEFT COLUMN */}
      <div className="hero-copy hero2-copy">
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
            className="hero2-title"
            lineClassName="hero2-title-line"
          />
        </div>

        <div className="hero-stagger" style={{ "--stagger": 2 }}>
          <p className="hero-role-line">{PROFILE_FACTS.roleLine}</p>
        </div>

        <div className="hero-stagger" style={{ "--stagger": 3 }}>
          <div className="hero2-chips" aria-label="Core technologies">
            {HERO_STACK_TECH_CHIPS.map((chip) => (
              <span
                key={chip}
                className="hero2-chip"
                style={{ "--tech-color": getTechColorVar(chip) }}
              >
                <span className="hero2-chip-dot" aria-hidden="true" />
                <span>{chip}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="hero-stagger" style={{ "--stagger": 4 }}>
          <p className="hero2-bio">
            I turn everyday problems into clean, useful software, from desktop
            apps to responsive web experiences.
          </p>
        </div>

        <div className="hero-stagger" style={{ "--stagger": 5 }}>
          <div className="hero-actions">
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

        <HeroStatsRow />
      </div>

      {/* RIGHT COLUMN: STACK OF THREE WINDOWS */}
      <div className="hero2-stack-col">
        <div
          className={`stack-stage ${fannedOnTap ? "is-fanned" : ""}`}
          aria-label="Featured project windows"
        >
          {STACK_WINDOW_PROJECTS.map((project, idx) => (
            <StackWindowCard
              key={project.id}
              project={project}
              slot={SLOT_POSITIONS[idx] || "front"}
              idx={idx}
              onWindowClick={handleWindowClick}
            />
          ))}
        </div>

        <button
          type="button"
          className="stack-touch-hint"
          onClick={() => setFannedOnTap((prev) => !prev)}
        >
          {fannedOnTap ? "Collapse stack" : "Fan out projects"}
        </button>
      </div>
    </div>
  );
}
