import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import PROJECTS, {
  PROJECT_FILTERS,
  filterProjects,
} from "../data/projects";
import { prefersReducedMotion } from "../hooks/useHeroShared";
import { WorkFilterBar } from "./WorkShared";

const WorkShowcase = lazy(() => import("./WorkShowcase"));
const WorkSpotlight = lazy(() => import("./WorkSpotlight"));
const WorkCarousel = lazy(() => import("./WorkCarousel"));
// Lazy-loaded strictly on first "View details" click or #project=<id> hash deep link
const ProjectDetails = lazy(() => import("./ProjectDetails"));

function readInitialWorkVariant() {
  if (typeof document !== "undefined") {
    const val = document.documentElement.dataset.work;
    if (val === "1" || val === "2" || val === "3") {
      return val;
    }
  }
  return "1";
}

function readHashProjectId() {
  if (typeof window === "undefined") return null;
  const match = window.location.hash.match(/^#project=([a-z0-9-]+)$/i);
  if (!match) return null;
  const id = match[1];
  return PROJECTS.some((p) => p.id === id) ? id : null;
}

function getAnnouncement(filterId, count) {
  if (filterId === "single") {
    return `Showing ${count} single project`;
  }
  if (filterId === "group") {
    return `Showing ${count} group ${count === 1 ? "project" : "projects"}`;
  }
  return `Showing all ${count} projects`;
}

export default function Work() {
  const [variant] = useState(readInitialWorkVariant);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [renderedFilter, setRenderedFilter] = useState("all");
  const [exitingIds, setExitingIds] = useState(() => new Set());
  const [detailProjectId, setDetailProjectId] = useState(readHashProjectId);
  const [detailOriginRect, setDetailOriginRect] = useState(null);
  const triggerElRef = useRef(null);
  const filterTimerRef = useRef(0);

  useEffect(() => {
    const onHashChange = () => {
      const id = readHashProjectId();
      setDetailProjectId(id);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
    };
  }, []);

  const handleOpenDetails = useCallback((projectId, buttonEl, cardEl) => {
    triggerElRef.current = buttonEl || null;
    const rect = cardEl ? cardEl.getBoundingClientRect() : null;
    setDetailOriginRect(rect);
    setDetailProjectId(projectId);
    try {
      window.history.replaceState(null, "", `#project=${projectId}`);
    } catch {
      // Ignore history restrictions
    }
  }, []);

  const handleSelectDetailProject = useCallback((projectId) => {
    setDetailProjectId(projectId);
    try {
      window.history.replaceState(null, "", `#project=${projectId}`);
    } catch {
      // Ignore history restrictions
    }
  }, []);

  const handleCloseDetailsComplete = useCallback(() => {
    setDetailProjectId(null);
    setDetailOriginRect(null);
    try {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    } catch {
      // Ignore history restrictions
    }
    const opener = triggerElRef.current;
    triggerElRef.current = null;
    if (opener && typeof opener.focus === "function") {
      requestAnimationFrame(() => opener.focus());
    }
  }, []);

  const handleFilterChange = useCallback(
    (nextFilter) => {
      if (nextFilter === selectedFilter) return;
      if (filterTimerRef.current) {
        clearTimeout(filterTimerRef.current);
        filterTimerRef.current = 0;
      }

      setSelectedFilter(nextFilter);

      if (prefersReducedMotion()) {
        setExitingIds(new Set());
        setRenderedFilter(nextFilter);
        return;
      }

      const currentItems = filterProjects(renderedFilter);
      const nextItems = filterProjects(nextFilter);
      const nextIdSet = new Set(nextItems.map((p) => p.id));
      const leaving = new Set(
        currentItems.filter((p) => !nextIdSet.has(p.id)).map((p) => p.id)
      );

      if (leaving.size === 0) {
        setExitingIds(new Set());
        setRenderedFilter(nextFilter);
        return;
      }

      setExitingIds(leaving);
      filterTimerRef.current = setTimeout(() => {
        filterTimerRef.current = 0;
        setExitingIds(new Set());
        setRenderedFilter(nextFilter);
      }, 200);
    },
    [selectedFilter, renderedFilter]
  );

  const visibleProjects = useMemo(
    () => filterProjects(renderedFilter),
    [renderedFilter]
  );

  const liveCount = useMemo(
    () => filterProjects(selectedFilter).length,
    [selectedFilter]
  );

  const eyebrowCount = String(PROJECTS.length).padStart(2, "0");

  return (
    <section
      className={`work-section work-section--v${variant}`}
      id="work"
      aria-labelledby="work-heading"
    >
      <div className="work-bg" aria-hidden="true">
        <div className="work-blob work-blob--1" />
        <div className="work-blob work-blob--2" />
        <div className="work-bg-grid" />
      </div>

      <div className="work-container">
        <header className="work-header">
          <div className="work-header-copy">
            <p className="work-eyebrow">
              <span className="work-eyebrow-dot" aria-hidden="true" />
              <span>{eyebrowCount} builds, all running code</span>
            </p>
            <h2 className="work-title" id="work-heading">
              Selected <span className="work-title-grad">work</span>
            </h2>
          </div>

          <WorkFilterBar
            filters={PROJECT_FILTERS}
            activeFilter={selectedFilter}
            onChange={handleFilterChange}
          />
        </header>

        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {getAnnouncement(selectedFilter, liveCount)}
        </div>

        <Suspense
          fallback={<div className="work-reserve" aria-hidden="true" />}
        >
          {variant === "1" && (
            <WorkShowcase
              projects={visibleProjects}
              exitingIds={exitingIds}
              filterKey={renderedFilter}
              onViewDetails={handleOpenDetails}
            />
          )}
          {variant === "2" && (
            <WorkSpotlight
              projects={visibleProjects}
              exitingIds={exitingIds}
              filterKey={renderedFilter}
              onViewDetails={handleOpenDetails}
            />
          )}
          {variant === "3" && (
            <WorkCarousel
              projects={visibleProjects}
              exitingIds={exitingIds}
              filterKey={renderedFilter}
              onViewDetails={handleOpenDetails}
            />
          )}
        </Suspense>
      </div>

      {detailProjectId && (
        <Suspense fallback={null}>
          <ProjectDetails
            projectId={detailProjectId}
            originRect={detailOriginRect}
            onSelectProject={handleSelectDetailProject}
            onCloseComplete={handleCloseDetailsComplete}
          />
        </Suspense>
      )}
    </section>
  );
}
