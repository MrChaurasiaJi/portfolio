// 25 fixed star positions (deterministic — zero Math.random in render)
const STARS = [
  { x: 6, y: 12, s: 2, d: 3.4, delay: 0.2 },
  { x: 14, y: 28, s: 1.5, d: 4.8, delay: 1.1 },
  { x: 22, y: 8, s: 2, d: 5.2, delay: 2.3 },
  { x: 31, y: 42, s: 1.5, d: 3.9, delay: 0.7 },
  { x: 11, y: 66, s: 2, d: 5.6, delay: 1.9 },
  { x: 19, y: 84, s: 1.5, d: 4.1, delay: 0.4 },
  { x: 28, y: 74, s: 2, d: 3.6, delay: 2.8 },
  { x: 38, y: 18, s: 1.5, d: 5.0, delay: 1.5 },
  { x: 44, y: 88, s: 2, d: 4.4, delay: 0.9 },
  { x: 52, y: 11, s: 1.5, d: 3.3, delay: 2.1 },
  { x: 57, y: 31, s: 2, d: 5.8, delay: 0.6 },
  { x: 64, y: 9, s: 1.5, d: 4.3, delay: 1.7 },
  { x: 72, y: 22, s: 2.5, d: 3.8, delay: 0.3 },
  { x: 81, y: 14, s: 1.5, d: 5.1, delay: 2.5 },
  { x: 91, y: 26, s: 2, d: 4.6, delay: 1.2 },
  { x: 94, y: 52, s: 1.5, d: 3.7, delay: 0.8 },
  { x: 88, y: 78, s: 2, d: 5.4, delay: 2.0 },
  { x: 77, y: 86, s: 1.5, d: 4.0, delay: 1.4 },
  { x: 66, y: 72, s: 2, d: 5.9, delay: 0.5 },
  { x: 48, y: 64, s: 1.5, d: 3.5, delay: 2.6 },
  { x: 35, y: 56, s: 1.5, d: 4.7, delay: 1.8 },
  { x: 83, y: 44, s: 2, d: 4.9, delay: 0.1 },
  { x: 7, y: 46, s: 1.5, d: 5.3, delay: 2.4 },
  { x: 95, y: 88, s: 1.5, d: 3.2, delay: 1.0 },
  { x: 42, y: 36, s: 1.5, d: 4.5, delay: 2.2 },
];

export default function SolarSystemBackground({ paused = false }) {
  return (
    <div
      className={`ct-solar-bg ${paused ? "is-paused" : ""}`}
      aria-hidden="true"
    >
      {/* 2 blurred ambient glows (violet top-left, pink bottom-right) */}
      <div className="ct-ambient ct-ambient--violet" />
      <div className="ct-ambient ct-ambient--pink" />

      {/* 25 twinkling star dots with subtle opposite parallax */}
      <div className="ct-stars-layer">
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="ct-star"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: `${st.s}px`,
              height: `${st.s}px`,
              animationDuration: `${st.d}s`,
              animationDelay: `${st.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Solar system centered behind the gap between columns (~60% x, 55% y) */}
      <div className="ct-solar-anchor">
        <div className="ct-solar-scale">
          {/* 4 concentric orbit rings (2nd and 4th dashed) */}
          <div className="ct-orbit-ring ct-orbit-ring--1" />
          <div className="ct-orbit-ring ct-orbit-ring--2 is-dashed" />
          <div className="ct-orbit-ring ct-orbit-ring--3" />
          <div className="ct-orbit-ring ct-orbit-ring--4 is-dashed" />

          {/* Sun (90px) */}
          <div className="ct-sun" />

          {/* Ring 1 (300px, 28s): Blue planet 26px */}
          <div className="ct-orbit ct-orbit--1">
            <div className="ct-planet-slot ct-slot--top">
              <div className="ct-planet ct-planet--blue" />
            </div>
          </div>

          {/* Ring 2 (520px, 46s): Orange ringed planet 44px & Green 34px opposite */}
          <div className="ct-orbit ct-orbit--2">
            <div className="ct-planet-slot ct-slot--right">
              <div className="ct-planet ct-planet--orange is-ringed" />
            </div>
            <div className="ct-planet-slot ct-slot--left">
              <div className="ct-planet ct-planet--green" />
            </div>
          </div>

          {/* Ring 3 (760px, 70s, reverse): Violet 30px & Pink ringed 38px opposite */}
          <div className="ct-orbit ct-orbit--3">
            <div className="ct-planet-slot ct-slot--top-left">
              <div className="ct-planet ct-planet--violet" />
            </div>
            <div className="ct-planet-slot ct-slot--bottom-right">
              <div className="ct-planet ct-planet--pink is-ringed" />
            </div>
          </div>

          {/* Ring 4 (1020px, 110s): Small pale-yellow dot 18px */}
          <div className="ct-orbit ct-orbit--4">
            <div className="ct-planet-slot ct-slot--bottom">
              <div className="ct-planet ct-planet--pale" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
