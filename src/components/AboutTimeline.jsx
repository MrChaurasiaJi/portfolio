import { useState, useEffect } from "react";
import { ABOUT_CHAPTERS, ABOUT_MILESTONES } from "../data/about";
import useInView from "../hooks/useInView";
import useTilt from "../hooks/useTilt";
import { MilestoneIcon, RichTextTokens } from "./AboutShared";

export default function AboutTimeline() {
  const [tlRef, inView] = useInView(0.15);
  const { onMove, onLeave } = useTilt({ maxDeg: 5 });
  const [hoveredId, setHoveredId] = useState(null);
  const [canHover, setCanHover] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onChange = (e) => {
      setCanHover(e.matches);
      if (!e.matches) setHoveredId(null);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const leftChapters = ABOUT_CHAPTERS.slice(0, 2);
  const rightChapters = ABOUT_CHAPTERS.slice(2, 4);

  return (
    <div className="about-v1">
      {/* Two-column narrative paragraphs */}
      <div className="about-v1-prose">
        <div className="about-v1-col">
          {leftChapters.map((ch) => (
            <p key={ch.id} className="about-v1-p">
              <RichTextTokens tokens={ch.tokens} />
            </p>
          ))}
        </div>
        <div className="about-v1-col">
          {rightChapters.map((ch) => (
            <p key={ch.id} className="about-v1-p">
              <RichTextTokens tokens={ch.tokens} />
            </p>
          ))}
        </div>
      </div>

      {/* Horizontal (desktop) / Vertical (mobile <900px) Timeline */}
      <div
        ref={tlRef}
        className={`about-tl ${inView ? "is-in-view" : ""}`}
        aria-label="Education and career timeline"
      >
        {/* Horizontal tracks (desktop) */}
        <div className="about-tl-track about-tl-track--horiz" aria-hidden="true">
          <div className="about-tl-base" />
          <div className="about-tl-progress" />
          <svg
            className="about-tl-next-svg"
            viewBox="0 0 100 4"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="2"
              x2="100"
              y2="2"
              vectorEffect="non-scaling-stroke"
              className="about-tl-next-line"
            />
          </svg>
        </div>

        {/* Vertical tracks (mobile <900px) */}
        <div className="about-tl-track about-tl-track--vert" aria-hidden="true">
          <div className="about-tl-base" />
          <div className="about-tl-progress" />
          <svg
            className="about-tl-next-svg"
            viewBox="0 0 4 100"
            preserveAspectRatio="none"
          >
            <line
              x1="2"
              y1="0"
              x2="2"
              y2="100"
              vectorEffect="non-scaling-stroke"
              className="about-tl-next-line"
            />
          </svg>
        </div>

        <div className="about-tl-grid">
          {ABOUT_MILESTONES.map((item, idx) => {
            const isNow = item.status === "NOW";
            const isNext = item.status === "NEXT";
            const isHovered = canHover && hoveredId === item.id;

            return (
              <div
                key={item.id}
                className={`about-tl-item ${isNow ? "is-now" : ""} ${
                  isNext ? "is-next" : ""
                } ${isHovered ? "is-hovered" : ""}`}
                style={{
                  "--ms-color": item.colorVar,
                  "--tl-i": idx,
                }}
                onMouseEnter={() => {
                  if (canHover) setHoveredId(item.id);
                }}
                onMouseLeave={() => {
                  if (canHover) setHoveredId(null);
                }}
              >
                <div className="about-tl-node-wrap">
                  {item.status && (
                    <span
                      className={`about-tl-badge ${
                        isNow ? "about-tl-badge--now" : "about-tl-badge--next"
                      }`}
                    >
                      {item.status}
                    </span>
                  )}
                  <div
                    className={`about-tl-node ${isNow ? "is-now" : ""} ${
                      isNext ? "is-next" : ""
                    }`}
                    aria-hidden="true"
                  >
                    <span className="about-tl-node-num">{item.id}</span>
                  </div>
                </div>

                <span className="about-tl-connector" aria-hidden="true" />

                <article
                  tabIndex={0}
                  className={`about-tl-card ${isNow ? "is-now" : ""} ${
                    isNext ? "is-next" : ""
                  }`}
                  onMouseMove={onMove}
                  onMouseLeave={onLeave}
                  aria-label={`${item.id} ${item.title}: ${item.text}`}
                >
                  <span className="card-spotlight-glare" aria-hidden="true" />
                  <span className="card-hairline" aria-hidden="true" />

                  <div className="about-tl-icon" aria-hidden="true">
                    <MilestoneIcon icon={item.icon} size={20} />
                  </div>

                  <h3 className="about-tl-card-title">{item.title}</h3>
                  <p className="about-tl-card-text">{item.text}</p>

                  <div className="about-tl-chips">
                    {item.chipItems.map((chip) => (
                      <span
                        key={chip.label}
                        className="about-tl-chip"
                        style={{ "--chip-color": chip.colorVar }}
                      >
                        {chip.label}
                      </span>
                    ))}
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
