export const PROVIDERS = [
  "Cisco",
  "NPTEL",
  "IBM",
  "Kaggle",
  "GUVI",
  "Other",
];

const NAMED_PROVIDERS = new Set(PROVIDERS.slice(0, 5));

export const CERT_COLORS = [
  "var(--cert-0)",
  "var(--cert-1)",
  "var(--cert-2)",
  "var(--cert-3)",
  "var(--cert-4)",
  "var(--cert-5)",
  "var(--cert-6)",
  "var(--cert-7)",
];

export function normalizeProvider(provider) {
  return NAMED_PROVIDERS.has(provider) ? provider : "Other";
}

/**
 * Sample certificates (16 total: Cisco 4, NPTEL 3, IBM 2, Kaggle 3, GUVI 2, Other 2).
 * Replace entries and drop image/pdf files into /public/certificates/<provider-lowercase>/
 * — missing images automatically render the built-in CSS certificate placeholder.
 */
const RAW_CERTIFICATES = [
  /* Cisco (4) */
  {
    id: "cisco-networking-basics",
    provider: "Cisco",
    title: "Networking Basics",
    date: "Jan 2025",
    credentialId: "CSCO-NB-2401",
    verifyUrl: "https://www.netacad.com/",
    image: "/certificates/cisco/networking-basics.jpg",
    pdf: "",
    skills: ["Networking", "TCP/IP", "Routing"],
  },
  {
    id: "cisco-intro-cybersecurity",
    provider: "Cisco",
    title: "Introduction to Cybersecurity",
    date: "Feb 2025",
    credentialId: "CSCO-CYB-2418",
    verifyUrl: "https://www.netacad.com/",
    image: "/certificates/cisco/intro-cybersecurity.jpg",
    pdf: "",
    skills: ["Cybersecurity", "Threat Analysis", "Network Security"],
  },
  {
    id: "cisco-python-essentials-1",
    provider: "Cisco",
    title: "Python Essentials 1",
    date: "Nov 2024",
    credentialId: "CSCO-PY1-1904",
    verifyUrl: "",
    image: "/certificates/cisco/python-essentials-1.jpg",
    pdf: "",
    skills: ["Python", "Problem Solving"],
  },
  {
    id: "cisco-javascript-essentials-1",
    provider: "Cisco",
    title: "JavaScript Essentials 1",
    date: "Oct 2024",
    credentialId: "CSCO-JS1-1782",
    verifyUrl: "",
    image: "/certificates/cisco/javascript-essentials-1.jpg",
    pdf: "",
    skills: ["JavaScript", "ES6+", "DOM"],
  },

  /* NPTEL (3) */
  {
    id: "nptel-programming-in-java",
    provider: "NPTEL",
    title: "Programming in Java",
    date: "Nov 2024",
    credentialId: "NPTEL24CS105S3124",
    verifyUrl: "https://nptel.ac.in/",
    image: "/certificates/nptel/programming-in-java.jpg",
    pdf: "",
    skills: ["Java", "OOP", "JavaFX"],
  },
  {
    id: "nptel-dbms",
    provider: "NPTEL",
    title: "Data Base Management System",
    date: "Apr 2025",
    credentialId: "NPTEL25CS18S4089",
    verifyUrl: "https://nptel.ac.in/",
    image: "/certificates/nptel/dbms.jpg",
    pdf: "",
    skills: ["MySQL", "SQL", "Normalization"],
  },
  {
    id: "nptel-dsa-cpp",
    provider: "NPTEL",
    title: "Data Structures and Algorithms",
    date: "May 2025",
    credentialId: "NPTEL25CS29S5140",
    verifyUrl: "",
    image: "/certificates/nptel/dsa-cpp.jpg",
    pdf: "",
    skills: ["DSA", "C++", "Problem Solving"],
  },

  /* IBM (2) */
  {
    id: "ibm-web-dev-fundamentals",
    provider: "IBM",
    title: "Web Development Fundamentals",
    date: "Dec 2024",
    credentialId: "IBM-WDF-8842",
    verifyUrl: "https://skillsbuild.org/",
    image: "/certificates/ibm/web-dev-fundamentals.jpg",
    pdf: "",
    skills: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: "ibm-cloud-essentials",
    provider: "IBM",
    title: "Cloud Computing Fundamentals",
    date: "Mar 2025",
    credentialId: "IBM-CCF-9127",
    verifyUrl: "",
    image: "/certificates/ibm/cloud-essentials.jpg",
    pdf: "",
    skills: ["Cloud Computing", "Docker", "REST APIs"],
  },

  /* Kaggle (3) */
  {
    id: "kaggle-python",
    provider: "Kaggle",
    title: "Python",
    date: "Jan 2025",
    credentialId: "",
    verifyUrl: "https://www.kaggle.com/learn",
    image: "/certificates/kaggle/python.jpg",
    pdf: "",
    skills: ["Python", "Data Handling"],
  },
  {
    id: "kaggle-intro-ml",
    provider: "Kaggle",
    title: "Intro to Machine Learning",
    date: "Feb 2025",
    credentialId: "",
    verifyUrl: "https://www.kaggle.com/learn",
    image: "/certificates/kaggle/intro-ml.jpg",
    pdf: "",
    skills: ["AI / ML Basics", "Python"],
  },
  {
    id: "kaggle-pandas",
    provider: "Kaggle",
    title: "Pandas & Data Analysis",
    date: "Mar 2025",
    credentialId: "KGL-PD-5012",
    verifyUrl: "",
    image: "/certificates/kaggle/pandas.jpg",
    pdf: "",
    skills: ["Data Science Foundations", "Data Analytics"],
  },

  /* GUVI (2) */
  {
    id: "guvi-java-bootcamp",
    provider: "GUVI",
    title: "Java Zero to Hero",
    date: "Sep 2024",
    credentialId: "GUVI-JV-7731",
    verifyUrl: "",
    image: "/certificates/guvi/java-zero-to-hero.jpg",
    pdf: "",
    skills: ["Java", "OOP", "JDBC"],
  },
  {
    id: "guvi-python-ai",
    provider: "GUVI",
    title: "Python & AI Foundation",
    date: "Apr 2025",
    credentialId: "GUVI-AI-8215",
    verifyUrl: "",
    image: "/certificates/guvi/python-ai-foundation.jpg",
    pdf: "",
    skills: ["Python", "AI / ML Basics"],
  },

  /* Other (2 — providers outside the first five automatically group under "Other") */
  {
    id: "aws-cloud-practitioner-essentials",
    provider: "AWS Academy",
    title: "Cloud Foundations Graduate",
    date: "May 2025",
    credentialId: "AWS-CF-3310",
    verifyUrl: "",
    image: "/certificates/other/aws-cloud-foundations.jpg",
    pdf: "",
    skills: ["Cloud Computing", "Docker"],
  },
  {
    id: "hackerrank-java-basic",
    provider: "HackerRank",
    title: "Java (Basic) Skill Certification",
    date: "Aug 2024",
    credentialId: "HR-JV-4812",
    verifyUrl: "",
    image: "/certificates/other/hackerrank-java-basic.jpg",
    pdf: "",
    skills: ["Java", "OOP", "DSA"],
  },
];

export const certificates = RAW_CERTIFICATES.map((cert, index) => ({
  ...cert,
  bucket: normalizeProvider(cert.provider),
  color: CERT_COLORS[index % CERT_COLORS.length],
}));

export const providers = PROVIDERS;

export function getProviderTabs() {
  const counts = {};
  certificates.forEach((cert) => {
    counts[cert.bucket] = (counts[cert.bucket] || 0) + 1;
  });

  const tabs = [{ id: "All", label: "All", count: certificates.length }];
  PROVIDERS.forEach((provider) => {
    const count = counts[provider] || 0;
    if (count > 0) {
      tabs.push({ id: provider, label: provider, count });
    }
  });
  return tabs;
}

export function filterCertificates(provider) {
  if (!provider || provider === "All") return certificates;
  return certificates.filter((cert) => cert.bucket === provider);
}

export function getCertYear(dateStr) {
  const match = String(dateStr || "").match(/\b(20\d{2})\b/);
  return match ? match[1] : "";
}

export default certificates;
