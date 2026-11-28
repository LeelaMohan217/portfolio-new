/**
 * Work history, from Leela Mohan's resume and LinkedIn profile.
 */
export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  period: string;
  location?: string;
  summary: string;
  points: string[];
  stack: string[];
  /** Shows a "placeholder" hint in development until the entry is real. */
  placeholder?: boolean;
}

export const experience: ExperienceEntry[] = [
  {
    id: "shvintech",
    company: "Shvintech India LLP",
    role: "Java Developer",
    period: "Jun 2024 to now",
    location: "Hyderabad, India",
    summary:
      "Designing, developing and deploying enterprise applications with Java, Spring Boot, microservices, PostgreSQL and Azure, working closely with cross-functional teams in Agile Scrum.",
    points: [
      "PA Spend Cube: microservices on Azure Containers for supplier classification and spend analytics",
      "Digital Invoice: middleware gateway transforming invoices between third-party systems",
      "Migrated a Cassandra database to PostgreSQL with Liquibase-managed versioning",
      "Secured services with Azure AD OAuth2/OIDC and role-based access control",
      "Automated builds and deployments with Jenkins CI/CD",
    ],
    stack: ["Java", "Spring Boot", "Microservices", "PostgreSQL", "Azure", "Liquibase", "Jenkins", "OAuth2"],
  },
];
