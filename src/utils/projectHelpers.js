export const OWNER_NAME = "Krashnkant Chaurasia";

const TECH_BADGE_MAP = {
  "Next.js": "N",
  React: "R",
  "React JS": "R",
  TypeScript: "TS",
  "Tailwind CSS": "Tw",
  Java: "Jv",
  "Spring Boot": "SB",
  PostgreSQL: "Pg",
  "REST APIs": "API",
  Firebase: "Fb",
  "Email SMTP": "EM",
  GitHub: "GH",
  Git: "Git",
  Maven: "Mv",
  Python: "Py",
  FastAPI: "FA",
  JDBC: "DB",
  "Node JS": "Nd",
  "Express js": "Ex",
  MongoDB: "Mg",
  "Apache POI": "POI",
  PDFBox: "PDF",
  JavaFX: "FX",
  "File Handling": "FH",
};

export function getTechBadgeCode(name) {
  if (TECH_BADGE_MAP[name]) return TECH_BADGE_MAP[name];
  const letters = String(name || "")
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 2);
  return letters || "•";
}

export function getMemberInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getFeatureIconKey(text) {
  const lower = String(text || "").toLowerCase();
  if (/dashboard|portal/.test(lower)) return "grid";
  if (/lost|search|find/.test(lower)) return "search";
  if (/approval|role|access/.test(lower)) return "shield";
  if (/integration|recommendation|architecture/.test(lower)) return "layers";
  if (/email|notification|calendar/.test(lower)) return "mail";
  if (/payment/.test(lower)) return "credit-card";
  if (/document|pdf/.test(lower)) return "file";
  if (/database|records/.test(lower)) return "database";
  return "sparkle";
}

export function getTeamCount(project) {
  if (project.roles && project.roles.length > 0) return project.roles.length;
  return project.type === "single" ? 1 : 0;
}

export function getTeamTypeBadge(project) {
  if (project.type === "single") return "SOLO";
  const count = getTeamCount(project);
  return count > 0 ? `TEAM OF ${count}` : "TEAM PROJECT";
}

export function getSecondStat(project) {
  for (const feat of project.features || []) {
    const match = feat.match(/(\d+)\s+user\s+roles/i);
    if (match) {
      return { value: Number(match[1]), label: "User roles" };
    }
  }
  return { value: (project.tech || []).length, label: "Technologies" };
}

export function formatShortUrl(url) {
  if (!url) return "";
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export function isOwnerMember(name) {
  return String(name || "").trim().toLowerCase() === OWNER_NAME.toLowerCase();
}
