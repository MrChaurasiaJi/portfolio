import { useEffect, useRef, useState } from "react";
import useInView from "../hooks/useInView";
import useTilt from "../hooks/useTilt";
import { prefersReducedMotion } from "../hooks/useHeroShared";

const ESAP_ROWS = [
  ["0187CS211110", "0187EC211307", "0187CS211116", "0187EC211313", "0187CS211122"],
  ["0187EC211304", "0187CS211113", "0187EC211310", "0187CS211119", "0187EC211316"],
  ["0187CS211111", "0187EC211308", "0187CS211117", "0187EC211314", "0187CS211123"],
  ["0187EC211305", "0187CS211114", "0187EC211311", "0187CS211120", "0187EC211317"],
  ["0187CS211112", "0187EC211309", "0187CS211118", "0187EC211315", "0187CS211124"],
];

const ESAP_CELLS = ESAP_ROWS.flat().map((roll, idx) => ({
  roll,
  seat: idx + 1,
  row: Math.floor(idx / 5),
  col: idx % 5,
  branch: roll.includes("EC") ? "EC" : "CS",
  // Alternating deterministic horizontal/vertical nudge deltas for shuffle visual
  dx: idx % 2 === 0 ? "18%" : "-18%",
  dy: (idx % 5) % 2 === 0 ? "16%" : "-16%",
}));

const CAMPUS_TILES = [
  { label: "Attendance", active: false },
  { label: "No Dues", active: true },
  { label: "Coursework", active: false },
  { label: "Project", active: false },
  { label: "Class Schedule", active: false },
  { label: "Notice", active: false },
  { label: "Event", active: false },
  { label: "Club", active: false },
  { label: "Venue", active: true },
  { label: "Request", active: false },
  { label: "Lost and found", active: true },
  { label: "Appointments", active: false },
];

const ASHRAYA_STATS = [
  { label: "Cases", value: 248, tone: "accent" },
  { label: "Eligible", value: 186, tone: "accent-2" },
  { label: "Housed", value: 132, tone: "sky" },
  { label: "Resolved", value: 94, tone: "green" },
];

const ASHRAYA_ROWS = [
  { w1: "58%", w2: "34%", tone: "green" },
  { w1: "72%", w2: "26%", tone: "accent" },
  { w1: "48%", w2: "40%", tone: "accent-2" },
  { w1: "64%", w2: "28%", tone: "sky" },
];

const BANK_TX = [
  { amount: "+₹12,400", tone: "green", w: "62%" },
  { amount: "-₹2,850", tone: "accent-2", w: "48%" },
  { amount: "+₹8,000", tone: "accent", w: "70%" },
];

const BANK_BARS = [
  { h: 42, tone: "accent" },
  { h: 68, tone: "sky" },
  { h: 52, tone: "accent-2" },
  { h: 86, tone: "accent" },
  { h: 60, tone: "sky" },
  { h: 94, tone: "accent-2" },
];

const MOCKUP_WINDOW_TITLES = {
  ashraya: "ashraya.defaulters.dev",
  campussetu: "CampusSetu",
  esap: "ESAP (Exam Seating Arrangement Planner)",
  bank: "Bank Management System",
};

function AshrayaMockup({ compact = false, interactive = true }) {
  const [wrapRef, inView] = useInView(0.2);
  const numRefs = useRef([]);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    if (prefersReducedMotion()) {
      ASHRAYA_STATS.forEach((stat, idx) => {
        if (numRefs.current[idx]) {
          numRefs.current[idx].textContent = String(stat.value);
        }
      });
      return;
    }

    let rafId = 0;
    const duration = 760;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      ASHRAYA_STATS.forEach((stat, idx) => {
        const el = numRefs.current[idx];
        if (el) el.textContent = String(Math.round(stat.value * eased));
      });
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [inView]);

  return (
    <div
      ref={wrapRef}
      className={`wk-mock wk-mock--ashraya ${compact ? "is-compact" : ""}`}
    >
      <aside className="wk-ash-sidebar" aria-hidden="true">
        <span className="wk-skel wk-skel--brand" />
        <span className="wk-skel wk-skel--nav is-active" />
        <span className="wk-skel wk-skel--nav" />
        <span className="wk-skel wk-skel--nav" />
        <span className="wk-skel wk-skel--nav" />
      </aside>

      <div className="wk-ash-main">
        <div className="wk-ash-stats">
          {ASHRAYA_STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`wk-ash-stat wk-ash-stat--${stat.tone}`}
            >
              <span className="wk-ash-stat-label">{stat.label}</span>
              <span
                className="wk-ash-stat-num"
                ref={(el) => {
                  numRefs.current[idx] = el;
                }}
              >
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        <div className="wk-ash-rows">
          {ASHRAYA_ROWS.slice(0, compact ? 3 : 4).map((row, idx) => (
            <div key={idx} className="wk-ash-row" tabIndex={compact || !interactive ? -1 : 0}>
              <span className={`wk-ash-dot wk-ash-dot--${row.tone}`} aria-hidden="true" />
              <span className="wk-skel" style={{ width: row.w1 }} aria-hidden="true" />
              <span className="wk-skel wk-skel--short" style={{ width: row.w2 }} aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CampusSetuMockup({ compact = false, shuffleKey = 0 }) {
  const [wrapRef, inView] = useInView(0.2);

  const handleTileMove = (e) => {
    if (compact || prefersReducedMotion()) return;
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

  return (
    <div
      ref={wrapRef}
      key={compact ? "compact" : shuffleKey}
      className={`wk-mock wk-mock--campus ${compact ? "is-compact" : ""} ${
        inView ? "is-in-view" : ""
      } ${shuffleKey > 0 ? "is-rippling" : ""}`}
    >
      <div className="wk-campus-grid">
        {CAMPUS_TILES.map((tile, idx) => (
          <div
            key={tile.label}
            className={`wk-campus-tile ${tile.active ? "is-active" : ""}`}
            style={{ "--tile-i": idx }}
            onMouseMove={handleTileMove}
          >
            <span className="wk-campus-spotlight" aria-hidden="true" />
            <span className="wk-campus-label">{tile.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EsapMockup({ compact = false, interactive = true, shuffleKey = 0 }) {
  const [hoveredCell, setHoveredCell] = useState(null);
  const gridRef = useRef(null);

  if (compact) {
    return (
      <div className="wk-mock wk-mock--esap is-compact">
        <div className="wk-esap-grid is-compact" aria-hidden="true">
          {ESAP_CELLS.map((cell) => (
            <span
              key={cell.roll}
              className={`wk-esap-cell ${
                cell.branch === "EC" ? "is-ec" : "is-cs"
              }`}
            >
              {cell.roll.slice(-4)}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const activeBranch = hoveredCell?.branch || null;
  const tooltipAlign =
    hoveredCell && hoveredCell.col >= 3 ? "align-right" : "align-left";
  const tooltipVert =
    hoveredCell && hoveredCell.row === 0 ? "is-below" : "is-above";

  return (
    <div className={`wk-mock wk-mock--esap ${shuffleKey > 0 ? "is-shuffling" : ""}`}>
      <div
        ref={gridRef}
        className="wk-esap-grid"
        role="grid"
        aria-label="Exam seating arrangement grid"
        onMouseLeave={() => setHoveredCell(null)}
      >
        {[0, 1, 2, 3, 4].map((rowIdx) => (
          <div key={rowIdx} className="wk-esap-row" role="row">
            {ESAP_CELLS.slice(rowIdx * 5, rowIdx * 5 + 5).map((cell, colOffset) => {
              const idx = rowIdx * 5 + colOffset;
              const isHovered = hoveredCell?.seat === cell.seat;
              const isSameBranch =
                activeBranch && activeBranch === cell.branch && !isHovered;

              return (
                <div
                  key={`${cell.roll}-${shuffleKey}`}
                  role="gridcell"
                  tabIndex={interactive ? 0 : -1}
                  className={`wk-esap-cell ${
                    cell.branch === "EC" ? "is-ec" : "is-cs"
                  } ${isHovered ? "is-hovered" : ""} ${
                    isSameBranch ? "is-branch-match" : ""
                  }`}
                  style={{
                    "--cell-i": idx,
                    "--shuf-x": cell.dx,
                    "--shuf-y": cell.dy,
                  }}
                  onMouseEnter={() => setHoveredCell(cell)}
                  onFocus={() => setHoveredCell(cell)}
                  onBlur={() => setHoveredCell(null)}
                >
                  <span className="wk-esap-roll">{cell.roll}</span>
                  {isHovered && (
                    <span
                      className={`wk-esap-tooltip ${tooltipAlign} ${tooltipVert}`}
                      role="tooltip"
                    >
                      Room 1 / Seat {cell.seat}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function BankMockup({ compact = false }) {
  return (
    <div className={`wk-mock wk-mock--bank ${compact ? "is-compact" : ""}`}>
      <div className="wk-bank-balance">
        <div className="wk-bank-balance-top">
          <span className="wk-bank-label">Total balance</span>
          <span className="wk-bank-pill">Active</span>
        </div>
        <div className="wk-bank-amount">₹1,42,850</div>
        <span className="wk-bank-meta">Customer · Admin · Employee</span>
      </div>

      <div className="wk-bank-body">
        <div className="wk-bank-txs">
          {BANK_TX.slice(0, compact ? 2 : 3).map((tx, idx) => (
            <div key={idx} className="wk-bank-tx">
              <span className={`wk-ash-dot wk-ash-dot--${tx.tone}`} aria-hidden="true" />
              <span className="wk-skel" style={{ width: tx.w }} aria-hidden="true" />
              <span className={`wk-bank-tx-amt is-${tx.tone}`}>{tx.amount}</span>
            </div>
          ))}
        </div>

        {!compact && (
          <div className="wk-bank-chart" aria-hidden="true">
            {BANK_BARS.map((bar, idx) => (
              <span
                key={idx}
                className={`wk-bank-bar wk-bank-bar--${bar.tone}`}
                style={{
                  "--bar-h": `${bar.h}%`,
                  "--bar-i": idx,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectMockupBody({
  mockup,
  compact = false,
  interactive = true,
  shuffleKey = 0,
}) {
  switch (mockup) {
    case "ashraya":
      return <AshrayaMockup compact={compact} interactive={interactive} />;
    case "campussetu":
      return <CampusSetuMockup compact={compact} shuffleKey={shuffleKey} />;
    case "esap":
      return (
        <EsapMockup
          compact={compact}
          interactive={interactive}
          shuffleKey={shuffleKey}
        />
      );
    case "bank":
    default:
      return <BankMockup compact={compact} />;
  }
}

export function ProjectMockupWindow({
  project,
  cardHoverCount = 0,
  compact = false,
  interactive = true,
  tilt = true,
}) {
  const { onMove, onLeave } = useTilt({ maxDeg: 6, cssVarsOnly: true });
  const title = MOCKUP_WINDOW_TITLES[project.mockup] || project.title;

  return (
    <div
      className="wk-window"
      onMouseMove={tilt ? onMove : undefined}
      onMouseLeave={tilt ? onLeave : undefined}
    >
      <div className="wk-window-head">
        <div className="wk-window-dots" aria-hidden="true">
          <span className="wk-win-dot wk-win-dot--pink" />
          <span className="wk-win-dot wk-win-dot--amber" />
          <span className="wk-win-dot wk-win-dot--green" />
        </div>
        <span className="wk-window-title">{title}</span>
      </div>
      <div className="wk-window-body">
        <ProjectMockupBody
          mockup={project.mockup}
          compact={compact}
          interactive={interactive}
          shuffleKey={cardHoverCount}
        />
      </div>
    </div>
  );
}
