import {
  SiCplusplus,
  SiDocker,
  SiJavascript,
  SiJson,
  SiMysql,
  SiNodedotjs,
  SiPython,
  SiReact,
  SiSpringboot,
} from "react-icons/si";

const SI_ICON_MAP = {
  cpp: SiCplusplus,
  javascript: SiJavascript,
  python: SiPython,
  "spring-boot": SiSpringboot,
  "react-js": SiReact,
  "node-js": SiNodedotjs,
  mysql: SiMysql,
  json: SiJson,
  docker: SiDocker,
};

function renderCustomSvg(iconKey, size) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "sk-logo-svg",
  };

  switch (iconKey) {
    case "java":
      return (
        <svg {...common}>
          <path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4z" />
          <path d="M16 11h1.8a2.2 2.2 0 0 1 0 4.4H16" />
          <path d="M4 21h13" />
          <path d="M8.5 7c0-1.2 1.2-1.6 1.2-2.8S8.5 2.7 8.5 2" />
          <path d="M12.5 7c0-1.2 1.2-1.6 1.2-2.8s-1.2-1.5-1.2-2.2" />
        </svg>
      );
    case "javafx":
      return (
        <svg {...common}>
          <path d="M5 10.5h10.5v3.8a4.7 4.7 0 0 1-4.7 4.7H9.7A4.7 4.7 0 0 1 5 14.3v-3.8z" />
          <path d="M15.5 11.5h1.7a2.1 2.1 0 0 1 0 4.2h-1.7" />
          <path d="M4 21h12.5" />
          <path d="M9.5 6.8c0-1.2 1.1-1.6 1.1-2.8" />
          <path d="M18.8 3.5l-2.6 4.2" />
        </svg>
      );
    case "dsa":
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2.2" />
          <circle cx="6.5" cy="12" r="2.2" />
          <circle cx="17.5" cy="12" r="2.2" />
          <circle cx="4" cy="19" r="1.8" />
          <circle cx="9.5" cy="19" r="1.8" />
          <circle cx="14.5" cy="19" r="1.8" />
          <circle cx="20" cy="19" r="1.8" />
          <path d="M10.4 6.6L8 10.3" />
          <path d="M13.6 6.6L16 10.3" />
          <path d="M5.5 14l-1 3.3" />
          <path d="M7.5 14l1.2 3.3" />
          <path d="M16.5 14l-1.2 3.3" />
          <path d="M18.5 14l1 3.3" />
        </svg>
      );
    case "oop":
      return (
        <svg {...common}>
          <path d="M12 2.8L20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8z" />
          <path d="M4 7.4L12 12l8-4.6" />
          <path d="M12 12v9.2" />
        </svg>
      );
    case "os-basics":
      return (
        <svg {...common}>
          <rect x="6" y="6" width="12" height="12" rx="2.5" />
          <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
          <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3" />
          <path d="M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
        </svg>
      );
    case "jdbc":
      return (
        <svg {...common}>
          <path d="M9 3v5M15 3v5" />
          <path d="M6.5 8h11v3.2a5.5 5.5 0 0 1-11 0V8z" />
          <path d="M12 16.7V21" />
        </svg>
      );
    case "ai-ml":
      return (
        <svg {...common}>
          <path d="M12 3l1.9 5.3L19.2 10l-5.3 1.9L12 17.2l-1.9-5.3L4.8 10l5.3-1.7L12 3z" />
          <path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" />
          <path d="M5 3.5l.6 1.5L7.1 5.6 5.6 6.2 5 7.7l-.6-1.5-1.5-.6 1.5-.6L5 3.5z" />
        </svg>
      );
    case "data-science":
      return (
        <svg {...common}>
          <path d="M9.5 3h5" />
          <path d="M10.5 3v5.5L5.2 18a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3l-5.3-9.5V3" />
          <path d="M7.6 15h8.8" />
          <circle cx="10.2" cy="17.8" r="0.9" />
          <circle cx="14" cy="16.8" r="0.7" />
        </svg>
      );
    case "data-analytics":
    default:
      return (
        <svg {...common}>
          <path d="M4 20h16" />
          <rect x="6" y="12.5" width="3" height="7.5" rx="0.9" />
          <rect x="10.5" y="8" width="3" height="12" rx="0.9" />
          <rect x="15" y="4.5" width="3" height="15.5" rx="0.9" />
        </svg>
      );
  }
}

export default function SkillLogo({
  skill,
  size = 52,
  delayIndex = 0,
  animate = true,
}) {
  const BrandIcon = SI_ICON_MAP[skill.iconKey];
  const colorClass =
    skill.iconKey === "java"
      ? "is-java"
      : skill.iconKey === "javafx"
      ? "is-javafx"
      : skill.iconKey === "json"
      ? "is-json"
      : "";

  const delayStyle = animate
    ? { "--flip-delay": `${(delayIndex * 0.35).toFixed(2)}s` }
    : undefined;

  return (
    <span
      className={`sk-logo-shell ${colorClass} ${animate ? "" : "is-static"}`}
      style={{ width: size, height: size, ...delayStyle }}
      aria-hidden="true"
    >
      <span className="sk-logo-glow" aria-hidden="true" />
      <span className="sk-logo-scale">
        <span className="sk-logo-flip">
          {BrandIcon ? (
            <BrandIcon
              size={Math.round(size * 0.72)}
              className="sk-logo-svg"
            />
          ) : (
            renderCustomSvg(skill.iconKey, Math.round(size * 0.76))
          )}
        </span>
      </span>
    </span>
  );
}
