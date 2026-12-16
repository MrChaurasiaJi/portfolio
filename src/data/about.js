import PROJECTS from "./projects";
import { getTechColorVar } from "./heroConfig";

export const ABOUT_SKILLS = [
  "Java",
  "Spring Boot",
  "React",
  "MySQL",
  "C++",
  "OOPs",
  "DSA",
  "JavaScript",
  "JavaFX",
];

// Longest aliases first so "Spring Boot", "JavaScript", "JavaFX" never split on "Java"
const SKILL_TERM_MATCHERS = [
  { regex: /Spring Boot/g, skill: "Spring Boot" },
  { regex: /JavaScript/g, skill: "JavaScript" },
  { regex: /JavaFX/g, skill: "JavaFX" },
  { regex: /Database Management/g, skill: "MySQL" },
  { regex: /\bMySQL\b/g, skill: "MySQL" },
  { regex: /\bReact\b/g, skill: "React" },
  { regex: /\bOOPs?\b/g, skill: "OOPs" },
  { regex: /\bDSA\b/g, skill: "DSA" },
  { regex: /\bJava\b/g, skill: "Java" },
  { regex: /(^|[\s,(])C\+\+(?=[\s,.)]|$)/g, skill: "C++", preservePrefix: true },
];

function tokenizeRichText(text, boldTerms = []) {
  // First mark bold segments cleanly, then mark skill segments inside each piece
  let segments = [{ text, bold: false, skill: null }];

  boldTerms.forEach((term) => {
    const next = [];
    segments.forEach((seg) => {
      if (seg.bold || !seg.text.includes(term)) {
        next.push(seg);
        return;
      }
      const parts = seg.text.split(term);
      parts.forEach((part, idx) => {
        if (part) next.push({ text: part, bold: false, skill: null });
        if (idx < parts.length - 1) {
          next.push({ text: term, bold: true, skill: null });
        }
      });
    });
    segments = next;
  });

  SKILL_TERM_MATCHERS.forEach(({ regex, skill, preservePrefix }) => {
    const next = [];
    segments.forEach((seg) => {
      if (seg.skill) {
        next.push(seg);
        return;
      }
      let lastIndex = 0;
      const localRegex = new RegExp(regex.source, regex.flags);
      let match;
      while ((match = localRegex.exec(seg.text)) !== null) {
        let start = match.index;
        let matchedText = match[0];
        if (preservePrefix && match[1]) {
          start += match[1].length;
          matchedText = matchedText.slice(match[1].length);
        }
        if (start > lastIndex) {
          next.push({
            text: seg.text.slice(lastIndex, start),
            bold: seg.bold,
            skill: null,
          });
        }
        next.push({
          text: matchedText,
          bold: seg.bold,
          skill,
        });
        lastIndex = start + matchedText.length;
      }
      if (lastIndex < seg.text.length) {
        next.push({
          text: seg.text.slice(lastIndex),
          bold: seg.bold,
          skill: null,
        });
      }
    });
    segments = next;
  });

  return segments;
}

const RAW_PARAGRAPHS = [
  {
    id: "01",
    title: "Who I am",
    colorVar: "var(--accent)",
    text: "I'm Krashnkant Chaurasia, a Third-Year B.Tech Computer Science and Engineering student at Sagar Institute of Science Technology and Research, Bhopal, passionate about technology and software development.",
    boldTerms: [
      "Krashnkant Chaurasia",
      "B.Tech Computer Science and Engineering",
      "Sagar Institute of Science Technology and Research, Bhopal",
    ],
  },
  {
    id: "02",
    title: "What I do",
    colorVar: "var(--sky)",
    text: "I enjoy building applications, solving problems, and learning how modern software systems work. My goal is to create solutions that are both practical and impactful.",
    boldTerms: [],
  },
  {
    id: "03",
    title: "What I work with",
    colorVar: "var(--accent-2)",
    text: "I work with Java, Spring Boot, React, MySQL, and C++, and I enjoy exploring both frontend and backend development to build complete, user-friendly applications.",
    boldTerms: ["Java", "Spring Boot", "React", "MySQL", "C++"],
  },
  {
    id: "04",
    title: "What is next",
    colorVar: "var(--amber-soft)",
    text: "Currently, I am expanding my knowledge in Artificial Intelligence, Machine Learning, Cloud Computing, and Full-Stack Development, while continuously improving my technical and problem-solving skills.",
    boldTerms: [
      "Artificial Intelligence",
      "Machine Learning",
      "Cloud Computing",
      "Full-Stack Development",
    ],
  },
];

const RAW_MILESTONES = [
  {
    id: "01",
    icon: "book-open",
    colorVar: "var(--accent)",
    title: "Education",
    text: "B.Tech in Computer Science & Engineering, Third Year student at SISTec-R, Bhopal.",
    chips: ["Third Year"],
    factLabel: "EDUCATION",
    factValue: "B.Tech CSE, Third Year",
    relatedSkills: [],
  },
  {
    id: "02",
    icon: "code",
    colorVar: "var(--sky)",
    title: "Core Expertise",
    text: "Java Development, Object-Oriented Programming, Database Management.",
    chips: ["Java", "OOPs", "MySQL"],
    factLabel: "CORE EXPERTISE",
    factValue: "Java, OOP, Database Management",
    relatedSkills: ["Java", "OOPs", "MySQL"],
  },
  {
    id: "03",
    icon: "zap",
    colorVar: "var(--accent-2)",
    title: "Current Focus",
    text: "Building Full-Stack Applications with React, Spring Boot, and Modern Web Technologies.",
    chips: ["React", "Spring Boot"],
    status: "NOW",
    factLabel: "CURRENT FOCUS",
    factValue: "Full-stack with React and Spring Boot",
    relatedSkills: ["React", "Spring Boot"],
  },
  {
    id: "04",
    icon: "compass",
    colorVar: "var(--amber-soft)",
    title: "Career Vision",
    text: "Aspiring Software Engineer passionate about creating scalable and impactful solutions.",
    chips: ["Software Engineer"],
    status: "NEXT",
    factLabel: "CAREER VISION",
    factValue: "Aspiring Software Engineer",
    relatedSkills: [],
  },
];

export const ABOUT_CHAPTERS = RAW_PARAGRAPHS.map((p) => ({
  ...p,
  tokens: tokenizeRichText(p.text, p.boldTerms),
}));

export const ABOUT_MILESTONES = RAW_MILESTONES.map((m) => ({
  ...m,
  factTokens: tokenizeRichText(m.factValue, []),
  chipItems: m.chips.map((label) => ({
    label,
    colorVar: getTechColorVar(label),
  })),
}));

export const ABOUT_SKILL_ITEMS = ABOUT_SKILLS.map((name) => {
  const normalized = name.trim().toLowerCase();
  const matchedProjects = PROJECTS.filter((project) =>
    project.tech.some((tech) => {
      const t = tech.trim().toLowerCase();
      if (normalized === "react") return t === "react" || t === "react js";
      return t === normalized;
    })
  ).map((project) => project.title);

  return {
    name,
    colorVar: getTechColorVar(name),
    usedIn: matchedProjects,
    caption:
      matchedProjects.length > 0
        ? `Used in: ${matchedProjects.join(", ")}`
        : "Part of my core skills",
  };
});

export const ABOUT_PROFILE = {
  monogram: "KC",
  name: "Krashnkant Chaurasia",
  role: "Software Developer",
  photoUrl: null, // No personal portrait file in assets; displays KC monogram
};
