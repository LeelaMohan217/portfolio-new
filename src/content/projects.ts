/**
 * Projects, from Leela Mohan's resume. Both are internal enterprise systems
 * built at Shvintech India LLP, so there are no public repo or demo links;
 * the UI says so instead. Add `repoUrl` / `liveUrl` for any future public
 * project and the links appear automatically.
 *
 * Each project has a compact card on the home page and its own page at
 * /projects/<slug>.
 */
export type PreviewKind = "spendcube" | "middleware";

export interface Project {
  /** URL slug: /projects/<slug>. */
  slug: string;
  index: string;
  title: string;
  tagline: string;
  /** Two-line summary for the home-page card. */
  summary: string;
  /** Longer overview paragraphs for the project page. */
  overview: string[];
  /** Everything built, for the project page. */
  highlights: { title: string; body: string }[];
  stack: string[];
  role: string;
  company: string;
  year: string;
  repoUrl?: string;
  liveUrl?: string;
  /** Shown instead of links when the code isn't public. */
  privateNote: string;
  /** Selects the generated preview artwork in `project-preview.tsx`. */
  preview: PreviewKind;
  /** Card accent on the home page. */
  tone: "brand" | "raised";
}

export const projects: Project[] = [
  {
    slug: "pa-spend-cube",
    index: "01",
    title: "PA Spend Cube",
    tagline: "Supplier classification & spend analytics platform",
    summary:
      "Microservices on Azure Containers that classify suppliers and analyse spend end to end, enriching and matching suppliers against master records.",
    overview: [
      "PA Spend Cube is an enterprise platform that turns raw supplier and spend data into classified, analysable records. It runs the full pipeline, from ingesting supplier data to enriching it, matching it against master records and serving it to the web UI.",
      "I designed and deployed its microservices architecture on Azure Containers and built several of the core services: external enrichment, fuzzy supplier matching, master data management, shared logging and secure access.",
    ],
    highlights: [
      {
        title: "Microservices on Azure",
        body: "Designed and deployed a microservices architecture on Azure Containers handling end-to-end supplier classification and spend analysis pipelines.",
      },
      {
        title: "Supplier enrichment",
        body: "Built a Google Custom Search Engine integration for supplier enrichment, with throttle and retry logic to stay within API rate limits.",
      },
      {
        title: "Fuzzy supplier matching",
        body: "Implemented fuzzy string matching for supplier database lookups, enabling probabilistic matching against master supplier records.",
      },
      {
        title: "Master Data Management service",
        body: "Built an MDM service with dynamic JPA Specification filtering, paginated REST APIs and a gateway proxy pattern for internal service communication.",
      },
      {
        title: "Shared logging framework",
        body: "Developed a logging library published to Azure Artifacts: MDC-based structured JSON logs with correlation IDs propagated across async threads via a custom MdcTaskDecorator.",
      },
      {
        title: "Secure access & storage",
        body: "Integrated Azure AD OAuth2/OIDC for authentication and role-based access across the web UI, with Azure Blob Storage for files and PostgreSQL (Spring Data JPA) across multiple schemas.",
      },
    ],
    stack: [
      "Java",
      "Spring Boot",
      "Microservices",
      "Azure Containers",
      "Azure AD OAuth2",
      "Azure Blob Storage",
      "PostgreSQL",
      "Spring Data JPA",
      "JIRA",
    ],
    role: "Java Developer",
    company: "Shvintech India LLP",
    year: "2024 to now",
    privateNote: "Internal enterprise project",
    preview: "spendcube",
    tone: "brand",
  },
  {
    slug: "digital-invoice",
    index: "02",
    title: "Digital Invoice",
    tagline: "Enterprise middleware platform",
    summary:
      "A middleware gateway that transforms invoices and accrual data between two third-party systems, recovering from failures without losing data.",
    overview: [
      "Digital Invoice is a middleware system (the Gateway) that sits between two third-party systems, processing and transforming invoices and accrual data so each side receives exactly the format it expects.",
      "I developed and maintained the gateway, led its database migration from Cassandra to PostgreSQL, and made it resilient: failed calls resume where they stopped, failures alert the right systems, and releases are automated.",
    ],
    highlights: [
      {
        title: "Integration gateway",
        body: "Developed and maintained the middleware gateway that processes and transforms invoices and accrual data between two third-party systems.",
      },
      {
        title: "Cassandra to PostgreSQL",
        body: "Migrated the backend database from Cassandra to PostgreSQL, using Liquibase for database version control and migration scripts.",
      },
      {
        title: "Resumable retries",
        body: "Built a retry mechanism that resumes REST API calls from the point of failure, improving fault tolerance and minimising data loss.",
      },
      {
        title: "Failure notifications",
        body: "Implemented an email notification service that alerts source and target systems on internal server errors or processing failures.",
      },
      {
        title: "Scheduling & mapping",
        body: "Integrated a scheduler for periodic REST calls and dynamic mapping logic that transforms incoming data into each target system's format.",
      },
      {
        title: "CI/CD with Jenkins",
        body: "Used Jenkins for continuous integration and automated deployment, streamlining releases, and worked with cross-functional teams on integration challenges.",
      },
    ],
    stack: ["Java", "Spring Boot", "PostgreSQL", "Liquibase", "Cassandra", "REST APIs", "Scheduler", "Jenkins"],
    role: "Java Developer",
    company: "Shvintech India LLP",
    year: "2024 to now",
    privateNote: "Internal enterprise project",
    preview: "middleware",
    tone: "raised",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
