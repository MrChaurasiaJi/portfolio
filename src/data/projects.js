const PROJECTS = [
  {
    id: "ashraya",
    number: "01",
    title: "Ashraya",
    tagline: "Digital Rehabilitation & Resettlement platform",
    status: "live",
    type: "group",
    highlight: "SIH problem statement DT-6",
    summary:
      "Aggregated System for Habitat, Rehabilitation, Assistance, YATRA and Analytics. A digital Rehabilitation and Resettlement management system for people affected by land acquisition and development projects.",
    features: [
      "Beneficiary eligibility and history",
      "Compensation payments and housing allocation",
      "Relocation, livelihood and skill development tracking",
      "Grievance resolution and document management",
      "Role-based access for 14 user roles",
      "Dashboards, reports and automated notifications",
    ],
    tech: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Java",
      "Spring Boot",
      "PostgreSQL",
      "REST APIs",
      "Firebase",
      "Email SMTP",
      "GitHub",
      "Git",
      "Maven",
    ],
    teamNote: "Built by a team of 4",
    roles: [
      {
        name: "Jay Chaurasia",
        work: "Research, Documentation and Testing",
        github: "",
      },
      {
        name: "Kunal Soni",
        work: "Backend Developer",
        github: "",
      },
      {
        name: "Krashnkant Chaurasia",
        work: "Database Developer",
        github: "https://github.com/MrChaurasiaJi",
      },
      {
        name: "Piyush Bramhe",
        work: "Frontend and UI/UX Developer",
        github: "",
      },
    ],
    links: {
      live: "https://ashraya.defaulters.dev/",
      source: "",
    },
    mockup: "ashraya",
  },
  {
    id: "campussetu",
    number: "02",
    title: "CampusSetu",
    tagline: "Campus management platform",
    status: "live",
    type: "group",
    highlight: "Integrated campus management platform",
    summary:
      "A centralized platform that brings college operations into one digital system and reduces scattered campus processes.",
    features: [
      "Student portal: dashboard, notices, events and clubs",
      "Lost and found, requests, appointments and support",
      "Campus resource procurement with an approval workflow",
      "Recommendation assistance and ERP integration architecture",
      "Planned: campus calendar and email workflow",
    ],
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Java",
      "Spring Boot",
      "Python",
      "REST APIs",
      "FastAPI",
      "PostgreSQL",
      "Maven",
      "GitHub",
      "JDBC",
      "Git",
    ],
    teamNote: "Built by a team of 5",
    roles: [
      {
        name: "Jay Chaurasia",
        work: "Research, Documentation and Testing",
        github: "",
      },
      {
        name: "Kunal Soni",
        work: "Backend Developer",
        github: "",
      },
      {
        name: "Shiva Ahirwar",
        work: "Logic & Backend Developer",
        github: "https://github.com/MrShivaG",
      },
      {
        name: "Krashnkant Chaurasia",
        work: "Database Developer",
        github: "https://github.com/MrChaurasiaJi",
      },
      {
        name: "Piyush Bramhe",
        work: "Frontend and UI/UX Developer",
        github: "",
      },
    ],
    links: {
      live: "https://campussetu.defaulters.dev/",
      source: "",
    },
    mockup: "campussetu",
  },
  {
    id: "esap",
    number: "03",
    title: "ESAP (Exam Seating Arrangement Planner)",
    tagline: "Automated exam seating arrangement system",
    status: "live",
    type: "group",
    highlight: "Approved and used by our college",
    summary:
      "A web application that automates exam seating arrangements and room management.",
    features: [
      "Manage classrooms and allocate students to rooms",
      "Assign teachers to examination rooms",
      "Generate organized seating arrangements",
      "Import student data from Excel",
      "Create PDF documents and store records in a database",
    ],
    tech: [
      "React JS",
      "Node JS",
      "Express js",
      "TypeScript",
      "MongoDB",
      "Apache POI",
      "PDFBox",
      "GitHub",
      "Git",
    ],
    teamNote: "Built by a team of 3",
    roles: [
      {
        name: "Shiva Ahirwar",
        work: "Logic, Backend & Database",
        github: "https://github.com/MrShivaG",
      },
      {
        name: "Jay Chaurasia",
        work: "Backend, Frontend & UI/UX",
        github: "",
      },
      {
        name: "Krashnkant Chaurasia",
        work: "Database & Frontend",
        github: "https://github.com/MrChaurasiaJi",
      },
    ],
    links: {
      live: "https://esap.sistecr.ac.in/",
      source: "https://github.com/MrShivaG/Exam-Planner",
    },
    mockup: "esap",
  },
  {
    id: "bank-management-system",
    number: "04",
    title: "Bank Management System",
    tagline: "Desktop banking management application",
    status: "completed",
    type: "single",
    highlight: "",
    summary:
      "A JavaFX desktop application that simulates core banking operations with dedicated Customer, Admin, and Employee portals. It supports account creation, deposits, withdrawals, fund transfers, transaction history, and secure user authentication using file handling for persistent data storage.",
    features: [],
    tech: ["Java", "JavaFX", "File Handling"],
    teamNote: "Solo project",
    roles: [],
    links: {
      live: "",
      source: "https://github.com/MrChaurasiaJi/bankManagementSystem.git",
    },
    mockup: "bank",
  },
];

export const PROJECT_FILTERS = [
  { id: "all", label: "All", count: PROJECTS.length },
  {
    id: "single",
    label: "Single",
    count: PROJECTS.filter((p) => p.type === "single").length,
  },
  {
    id: "group",
    label: "Group",
    count: PROJECTS.filter((p) => p.type === "group").length,
  },
];

export function filterProjects(filterId) {
  if (filterId === "single" || filterId === "group") {
    return PROJECTS.filter((p) => p.type === filterId);
  }
  return PROJECTS;
}

export function formatProjectNumber(index) {
  return String(index + 1).padStart(2, "0");
}

export default PROJECTS;
