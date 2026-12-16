import PROJECTS from "./projects";

export const SKILL_CATEGORIES = [
  "Languages",
  "Frameworks",
  "Core CS",
  "Data",
  "Exploring",
];

export const CATEGORY_BADGES = {
  Languages: "LANG",
  Frameworks: "FW",
  "Core CS": "CS",
  Data: "DATA",
  Exploring: "EXP",
};

export const CATEGORY_COLORS = {
  Languages: "var(--sk-java)",
  Frameworks: "var(--sk-react-js)",
  "Core CS": "var(--sk-oop)",
  Data: "var(--sk-mysql)",
  Exploring: "var(--sk-ai-ml)",
};

const PROJECT_SHORT_LABELS = {
  ashraya: "Ashraya",
  campussetu: "CampusSetu",
  esap: "ESAP",
  "bank-management-system": "Bank Management System",
};

export const GRAPH_PROJECTS = PROJECTS.map((project) => ({
  id: project.id,
  title: PROJECT_SHORT_LABELS[project.id] || project.title,
  fullTitle: project.title,
  status: project.status,
}));

export const CORE_SKILL_NOTE = "CORE SKILL - coursework and practice";
export const LEARNING_SKILL_NOTE = "CURRENTLY LEARNING";

export const GRAPH_HUBS = [
  {
    id: "coursework",
    label: "Coursework and practice",
    color: "var(--accent)",
    statusNote: CORE_SKILL_NOTE,
  },
  {
    id: "learning",
    label: "Currently learning",
    color: "var(--accent-2)",
    statusNote: LEARNING_SKILL_NOTE,
  },
];

/**
 * 18 skills across 5 categories, each with its own unique color token (--sk-*).
 * Zero percentages or proficiency levels.
 * Project mappings reference IDs from src/data/projects.js.
 */
const SKILLS = [
  /* Languages (4) */
  {
    id: "java",
    name: "Java",
    label: "Java",
    category: "Languages",
    color: "var(--sk-java)",
    iconKey: "java",
    note: "Main language for backend and desktop applications.",
    usedIn: ["ashraya", "campussetu", "bank-management-system"],
    hub: null,
  },
  {
    id: "cpp",
    name: "C++",
    label: "C++",
    category: "Languages",
    color: "var(--sk-cpp)",
    iconKey: "cpp",
    note: "Used for problem solving and DSA practice.",
    usedIn: [],
    hub: "coursework",
    statusNote: CORE_SKILL_NOTE,
  },
  {
    id: "javascript",
    name: "JavaScript",
    label: "JavaScript",
    category: "Languages",
    color: "var(--sk-javascript)",
    iconKey: "javascript",
    note: "Powers frontend interfaces and Node based services.",
    usedIn: ["ashraya", "campussetu", "esap"],
    hub: null,
  },
  {
    id: "python",
    name: "Python",
    label: "Python",
    category: "Languages",
    color: "var(--sk-python)",
    iconKey: "python",
    note: "Scripting and backend tasks.",
    usedIn: ["campussetu"],
    hub: null,
  },

  /* Frameworks (4) */
  {
    id: "javafx",
    name: "JavaFX",
    label: "JavaFX",
    category: "Frameworks",
    color: "var(--sk-javafx)",
    iconKey: "javafx",
    note: "Desktop UI toolkit used for the Bank Management System.",
    usedIn: ["bank-management-system"],
    hub: null,
  },
  {
    id: "spring-boot",
    name: "Spring Boot",
    label: "Spring Boot",
    category: "Frameworks",
    color: "var(--sk-spring-boot)",
    iconKey: "spring-boot",
    note: "REST APIs and backend services.",
    usedIn: ["ashraya", "campussetu"],
    hub: null,
  },
  {
    id: "react-js",
    name: "React JS",
    label: "React JS",
    category: "Frameworks",
    color: "var(--sk-react-js)",
    iconKey: "react-js",
    note: "Component based web interfaces.",
    usedIn: ["campussetu", "esap"],
    hub: null,
  },
  {
    id: "node-js",
    name: "Node JS",
    label: "Node JS",
    category: "Frameworks",
    color: "var(--sk-node-js)",
    iconKey: "node-js",
    note: "JavaScript runtime behind the ESAP backend.",
    usedIn: ["esap"],
    hub: null,
  },

  /* Core CS (3) */
  {
    id: "dsa",
    name: "Data Structures & Algorithms",
    label: "DSA",
    category: "Core CS",
    color: "var(--sk-dsa)",
    iconKey: "dsa",
    note: "Foundation for problem solving and interviews.",
    usedIn: [],
    hub: "coursework",
    statusNote: CORE_SKILL_NOTE,
  },
  {
    id: "oop",
    name: "Object-Oriented Programming",
    label: "OOP",
    category: "Core CS",
    color: "var(--sk-oop)",
    iconKey: "oop",
    note: "Classes, inheritance, encapsulation and clean design.",
    usedIn: ["bank-management-system"],
    hub: null,
  },
  {
    id: "os-basics",
    name: "Operating Systems basics",
    label: "OS basics",
    category: "Core CS",
    color: "var(--sk-os-basics)",
    iconKey: "os-basics",
    note: "Processes, memory and scheduling concepts.",
    usedIn: [],
    hub: "coursework",
    statusNote: CORE_SKILL_NOTE,
  },

  /* Data (3) */
  {
    id: "mysql",
    name: "MySQL",
    label: "MySQL",
    category: "Data",
    color: "var(--sk-mysql)",
    iconKey: "mysql",
    note: "Relational database design and queries.",
    usedIn: [],
    hub: "coursework",
    statusNote: CORE_SKILL_NOTE,
  },
  {
    id: "jdbc",
    name: "JDBC",
    label: "JDBC",
    category: "Data",
    color: "var(--sk-jdbc)",
    iconKey: "jdbc",
    note: "Connects Java applications to databases.",
    usedIn: ["campussetu"],
    hub: null,
  },
  {
    id: "json",
    name: "JSON",
    label: "JSON",
    category: "Data",
    color: "var(--sk-json)",
    iconKey: "json",
    note: "Data exchange between frontend and backend.",
    usedIn: ["ashraya", "campussetu", "esap"],
    hub: null,
  },

  /* Exploring (4) */
  {
    id: "ai-ml",
    name: "AI / ML Basics",
    label: "AI / ML Basics",
    category: "Exploring",
    color: "var(--sk-ai-ml)",
    iconKey: "ai-ml",
    note: "Learning the basics of machine learning models.",
    usedIn: [],
    hub: "learning",
    statusNote: LEARNING_SKILL_NOTE,
  },
  {
    id: "data-science",
    name: "Data Science Foundations",
    label: "Data Science Foundations",
    category: "Exploring",
    color: "var(--sk-data-science)",
    iconKey: "data-science",
    note: "Statistics and data handling fundamentals.",
    usedIn: [],
    hub: "learning",
    statusNote: LEARNING_SKILL_NOTE,
  },
  {
    id: "docker",
    name: "Docker",
    label: "Docker",
    category: "Exploring",
    color: "var(--sk-docker)",
    iconKey: "docker",
    note: "Learning to containerize applications.",
    usedIn: [],
    hub: "learning",
    statusNote: LEARNING_SKILL_NOTE,
  },
  {
    id: "data-analytics",
    name: "Data Analytics",
    label: "Data Analytics",
    category: "Exploring",
    color: "var(--sk-data-analytics)",
    iconKey: "data-analytics",
    note: "Learning to explore and visualize data.",
    usedIn: [],
    hub: "learning",
    statusNote: LEARNING_SKILL_NOTE,
  },
];

export const SKILL_FILTER_OPTIONS = ["All", ...SKILL_CATEGORIES];

export function getSkillProjects(skill) {
  if (!skill?.usedIn?.length) return [];
  return skill.usedIn
    .map((id) => GRAPH_PROJECTS.find((p) => p.id === id))
    .filter(Boolean);
}

export function getProjectSkills(projectId) {
  return SKILLS.filter((s) => s.usedIn.includes(projectId));
}

export function getRelatedSkills(skill) {
  if (!skill) return [];
  return SKILLS.filter(
    (s) => s.category === skill.category && s.id !== skill.id
  );
}

export function getCategoryCounts() {
  const counts = {};
  SKILL_CATEGORIES.forEach((cat) => {
    counts[cat] = SKILLS.filter((s) => s.category === cat).length;
  });
  return counts;
}

export function filterSkills(category) {
  if (!category || category === "All") return SKILLS;
  return SKILLS.filter((s) => s.category === category);
}

export default SKILLS;
