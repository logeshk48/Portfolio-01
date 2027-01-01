/**
 * Let's Cook Technologies. The name Logesh and his team freelance under, not a solo
 * side project. Services are the ones listed on
 * letscooktech.com. Its client numbers are deliberately not repeated
 * here: they belong to the team's own page, not to one person's
 * portfolio.
 */

export const LETSCOOK = {
  name: "Let's Cook Technologies",
  tagline: "Build Beyond Ideas",
  line: "Fresh software, served hot.",
  url: "https://letscooktech.com/",
  audience: "Businesses, startups and students",
} as const;

export interface Capability {
  title: string;
  blurb: string;
  detail: string[];
}

export const CAPABILITIES: Capability[] = [
  {
    title: "Websites",
    blurb: "Business sites and portfolios that load quickly and look sharp.",
    detail: [
      "Responsive on all devices",
      "SEO-ready structure",
      "Fast, clean code",
    ],
  },
  {
    title: "Mobile apps",
    blurb: "Android and iOS, built from one codebase.",
    detail: [
      "Real-time data",
      "Push notifications and offline mode",
      "Play Store and App Store support",
    ],
  },
  {
    title: "Applications",
    blurb: "Dashboards, portals, billing systems and internal tools.",
    detail: [
      "Role-based access",
      "APIs and integrations",
      "Built to scale",
    ],
  },
  {
    title: "UI / UX design",
    blurb: "A rough idea, turned into something clear and usable.",
    detail: [
      "Wireframes and prototypes",
      "Design systems",
      "Usability-first layouts",
    ],
  },
  {
    title: "AI ads",
    blurb: "Video and image ads made with AI and finished by people.",
    detail: [
      "AI video and image ads",
      "Copy that matches the brand",
      "Sized for Instagram, YouTube and Meta",
    ],
  },
  {
    title: "Student projects",
    blurb: "Final-year builds, with everything needed to defend them.",
    detail: [
      "Source code and documentation",
      "Live demo setup",
      "One-to-one explanation",
    ],
  },
  {
    title: "Support",
    blurb: "Still there after launch.",
    detail: [
      "Hosting and domain setup",
      "Monitoring and backups",
      "Ongoing improvements",
    ],
  },
];
