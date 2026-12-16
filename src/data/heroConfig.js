import PROJECTS from "./projects";
import SKILLS from "./skills";

export const PROFILE_FACTS = {
  firstName: "Krashnkant",
  lastName: "Chaurasia",
  statusText: "Available for internships",
  statusEyebrow: "OPEN TO INTERNSHIPS",
  roleLine: "Software Developer & CSE Student",
  educationLine: "B.TECH CSE / SISTEC-R, BHOPAL / 3RD YEAR / CGPA 8.23",
  githubUrl: "https://github.com/MrChaurasiaJi",
  linkedinUrl: "https://www.linkedin.com/in/krashnkantchaurasia",
  emailAddress: "krashnkantxchauraia123@gmail.com",
  resumeUrl: "/resume.pdf",
  resumeFilename: "Krashnkant_Chaurasia_Resume.pdf",
};

export function toProjectSlug(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const skillNames = new Set(SKILLS.map((s) => s.name));

function pickExistingSkills(candidates) {
  return candidates.filter((name) => skillNames.has(name));
}

export const TECH_COLOR_MAP = {
  Java: {
    key: "java",
    cssVar: "var(--tech-java)",
    dark: "#f0b35a",
    light: "#b45309",
  },
  JavaFX: {
    key: "javafx",
    cssVar: "var(--tech-javafx)",
    dark: "#3ddcc0",
    light: "#0b7f60",
  },
  MySQL: {
    key: "mysql",
    cssVar: "var(--tech-mysql)",
    dark: "#60a5fa",
    light: "#1d6fd6",
  },
  PostgreSQL: {
    key: "postgresql",
    cssVar: "var(--tech-postgresql)",
    dark: "#60a5fa",
    light: "#1d6fd6",
  },
  "Next.js": {
    key: "nextjs",
    cssVar: "var(--tech-nextjs)",
    dark: "#61dafb",
    light: "#0369a1",
  },
  TypeScript: {
    key: "typescript",
    cssVar: "var(--tech-typescript)",
    dark: "#7aa2ff",
    light: "#3b5bdb",
  },
  "Tailwind CSS": {
    key: "tailwind-css",
    cssVar: "var(--tech-tailwind)",
    dark: "#38bdf8",
    light: "#0369a1",
  },
  "REST APIs": {
    key: "rest-apis",
    cssVar: "var(--tech-rest-apis)",
    dark: "#a78bfa",
    light: "#6d3fd8",
  },
  Firebase: {
    key: "firebase",
    cssVar: "var(--tech-firebase)",
    dark: "#fbbf24",
    light: "#b45309",
  },
  "Email SMTP": {
    key: "email-smtp",
    cssVar: "var(--tech-email-smtp)",
    dark: "#f472b6",
    light: "#c2306f",
  },
  GitHub: {
    key: "github",
    cssVar: "var(--tech-github)",
    dark: "#c4b5fd",
    light: "#4c3a8a",
  },
  Git: {
    key: "git",
    cssVar: "var(--tech-git)",
    dark: "#fb923c",
    light: "#c2410c",
  },
  Python: {
    key: "python",
    cssVar: "var(--tech-python)",
    dark: "#fde047",
    light: "#a16207",
  },
  FastAPI: {
    key: "fastapi",
    cssVar: "var(--tech-fastapi)",
    dark: "#5eead4",
    light: "#0f766e",
  },
  "Node JS": {
    key: "node-js",
    cssVar: "var(--tech-node-js)",
    dark: "#86efac",
    light: "#15803d",
  },
  "Express js": {
    key: "express-js",
    cssVar: "var(--tech-express-js)",
    dark: "#d8b4fe",
    light: "#6b21a8",
  },
  MongoDB: {
    key: "mongodb",
    cssVar: "var(--tech-mongodb)",
    dark: "#6ee7b7",
    light: "#047857",
  },
  "File Handling": {
    key: "file-handling",
    cssVar: "var(--tech-file-handling)",
    dark: "#f09abf",
    light: "#c2306f",
  },
  HTML: {
    key: "html",
    cssVar: "var(--tech-html)",
    dark: "#fb923c",
    light: "#c2410c",
  },
  CSS: {
    key: "css",
    cssVar: "var(--tech-css)",
    dark: "#38bdf8",
    light: "#0369a1",
  },
  JavaScript: {
    key: "javascript",
    cssVar: "var(--tech-javascript)",
    dark: "#facc15",
    light: "#a16207",
  },
  "Spring Boot": {
    key: "spring-boot",
    cssVar: "var(--tech-spring-boot)",
    dark: "#6ee7a8",
    light: "#15803d",
  },
  React: {
    key: "react",
    cssVar: "var(--tech-react)",
    dark: "#61dafb",
    light: "#0369a1",
  },
  "React JS": {
    key: "react-js",
    cssVar: "var(--tech-react)",
    dark: "#61dafb",
    light: "#0369a1",
  },
  "C++": {
    key: "cpp",
    cssVar: "var(--tech-cpp)",
    dark: "#93b4ff",
    light: "#1d4ed8",
  },
  OOPs: {
    key: "oops",
    cssVar: "var(--tech-oops)",
    dark: "#f0abfc",
    light: "#a21caf",
  },
  DSA: {
    key: "dsa",
    cssVar: "var(--tech-dsa)",
    dark: "#fcd34d",
    light: "#a16207",
  },
  JDBC: {
    key: "jdbc",
    cssVar: "var(--tech-jdbc)",
    dark: "#f0b35a",
    light: "#b45309",
  },
  Maven: {
    key: "maven",
    cssVar: "var(--tech-maven)",
    dark: "#f87171",
    light: "#b91c1c",
  },
  "Apache POI": {
    key: "apache-poi",
    cssVar: "var(--tech-apache-poi)",
    dark: "#fb923c",
    light: "#c2410c",
  },
  PDFBox: {
    key: "pdfbox",
    cssVar: "var(--tech-pdfbox)",
    dark: "#f09abf",
    light: "#c2306f",
  },
  "Third Year": {
    key: "third-year",
    cssVar: "var(--accent)",
  },
  "Software Engineer": {
    key: "software-engineer",
    cssVar: "var(--amber-soft)",
  },
};

export function getTechColorVar(name) {
  const entry = TECH_COLOR_MAP[name?.trim()];
  return entry ? entry.cssVar : "var(--accent)";
}

// Tech chips read strictly from src/data/skills.js
export const HERO_STACK_TECH_CHIPS = pickExistingSkills([
  "Java",
  "JavaFX",
  "Spring Boot",
  "React JS",
  "MySQL",
]);

function buildFloatingChips() {
  const specs = [
    { pair: ["Java", "JavaFX"], tone: "accent", duration: "6s", delay: "0s" },
    {
      pair: ["Spring Boot", "React JS"],
      tone: "violet",
      duration: "6.8s",
      delay: "0.7s",
    },
    { pair: ["MySQL", "JDBC"], tone: "pink", duration: "7.5s", delay: "1.4s" },
  ];

  return specs
    .map((spec) => {
      const valid = spec.pair.filter((name) => skillNames.has(name));
      if (valid.length === 0) return null;
      return {
        label: valid.join(" + "),
        tone: spec.tone,
        techColor: getTechColorVar(valid[0]),
        duration: spec.duration,
        delay: spec.delay,
      };
    })
    .filter(Boolean);
}

export const HERO_FLOATING_CHIPS = buildFloatingChips();

// Normalized project records preserving src/data/projects.js as single source of truth
export const HERO_PROJECTS = PROJECTS.map((project) => ({
  ...project,
  name: project.title,
  slug: project.id,
  cleanStack: project.tech.map((tech) => tech.trim()),
}));

// Graph layout coordinates (percentages of graph area) spaced >= 90px at 1440px
const PROJECT_POSITIONS = {
  ashraya: { x: 20, y: 10, tooltipSide: "below" },
  campussetu: { x: 80, y: 10, tooltipSide: "below" },
  esap: { x: 22, y: 58, tooltipSide: "below" },
  "bank-management-system": { x: 78, y: 58, tooltipSide: "below" },
};

const TECH_POSITIONS = {
  "Next.js": { x: 10, y: 36 },
  TypeScript: { x: 35, y: 31 },
  "Tailwind CSS": { x: 52, y: 14 },
  React: { x: 86, y: 38 },
  "React JS": { x: 16, y: 89 },
  "Node JS": { x: 42, y: 84 },
  "Express js": { x: 55, y: 58 },
  Java: { x: 64, y: 34 },
  JavaFX: { x: 65, y: 84 },
  "File Handling": { x: 88, y: 89 },
  "Spring Boot": { x: 52, y: 20 },
  PostgreSQL: { x: 64, y: 31 },
};

export function buildGraphData() {
  const projectNodes = HERO_PROJECTS.map((project, idx) => {
    const pos = PROJECT_POSITIONS[project.id] || {
      x: 25 + (idx % 2) * 50,
      y: 20 + Math.floor(idx / 2) * 45,
      tooltipSide: "below-right",
    };
    return {
      ...project,
      graphTech: project.cleanStack.slice(0, 3),
      x: pos.x,
      y: pos.y,
      tooltipSide: pos.tooltipSide,
      floatDelay: `${(idx * 0.65).toFixed(2)}s`,
      floatDuration: `${6 + (idx % 3) * 0.7}s`,
    };
  });

  const techMap = new Map();
  projectNodes.forEach((project) => {
    project.graphTech.forEach((tech) => {
      if (!techMap.has(tech)) {
        const pos = TECH_POSITIONS[tech] || { x: 50, y: 50 };
        techMap.set(tech, {
          name: tech,
          x: pos.x,
          y: pos.y,
          projectIds: [],
        });
      }
      techMap.get(tech).projectIds.push(project.id);
    });
  });

  const techNodes = Array.from(techMap.values()).map((node, idx) => ({
    ...node,
    floatDelay: `${(0.3 + idx * 0.35).toFixed(2)}s`,
    floatDuration: `${6.2 + (idx % 4) * 0.45}s`,
  }));

  const edges = [];
  projectNodes.forEach((project) => {
    project.graphTech.forEach((tech) => {
      const target = techMap.get(tech);
      if (!target) return;
      edges.push({
        id: `${project.id}__${tech}`,
        projectId: project.id,
        tech,
        x1: project.x,
        y1: project.y,
        x2: target.x,
        y2: target.y,
      });
    });
  });

  return { projectNodes, techNodes, edges };
}

export const GRAPH_DATA = buildGraphData();

// Hero 2 stack uses the first 3 projects: Ashraya (front), CampusSetu (middle), ESAP (back)
export const STACK_WINDOW_PROJECTS = [
  HERO_PROJECTS[2], // back (+5deg)
  HERO_PROJECTS[1], // middle (-4deg)
  HERO_PROJECTS[0], // front (+2deg)
].filter(Boolean);
