export const CONTACT_EMAIL = "krashnkantxchauraia2007@gmail.com";

export const CONTACT_SUBLINE =
  "Collaborations, new projects or just a hello. I reply within a day.";

export const CONTACT_ITEMS = [
  {
    id: "email",
    label: "EMAIL",
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    actionLabel: "Copy email",
    iconKey: "mail",
    external: false,
    isEmail: true,
    accentVar: "var(--ct-email-c)",
    gradientVar: "var(--ct-email-grad)",
  },
  {
    id: "linkedin",
    label: "LINKEDIN",
    value: "krashnkantchaurasia",
    href: "https://www.linkedin.com/in/krashnkantchaurasia",
    actionLabel: "Open profile",
    iconKey: "linkedin",
    external: true,
    isEmail: false,
    accentVar: "var(--ct-linkedin-c)",
    gradientVar: "var(--ct-linkedin-grad)",
  },
  {
    id: "github",
    label: "GITHUB",
    value: "MrChaurasiaJi",
    href: "https://github.com/MrChaurasiaJi",
    actionLabel: "Open profile",
    iconKey: "github",
    external: true,
    isEmail: false,
    accentVar: "var(--ct-github-c)",
    gradientVar: "var(--ct-github-grad)",
  },
];

export const LIVE_DEMOS = [
  { id: "esap", label: "ESAP", href: "https://esap.sistecr.ac.in/" },
  { id: "ashraya", label: "Ashraya", href: "https://ashraya.defaulters.dev/" },
  {
    id: "campussetu",
    label: "CampusSetu",
    href: "https://campussetu.defaulters.dev/",
  },
];
