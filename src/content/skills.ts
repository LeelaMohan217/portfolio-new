/** Skills, from Leela Mohan's resume. */
export interface Skill {
  name: string;
  /** One line on how the skill is used, shown as a tooltip on hover. */
  note: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  summary: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "backend",
    title: "Backend",
    summary: "Where most of my work lives.",
    skills: [
      { name: "Java", note: "Primary language for services and tooling" },
      { name: "Spring Boot", note: "Enterprise services, security, data access" },
      { name: "Spring Data JPA", note: "Repositories and dynamic JPA Specifications" },
      { name: "Hibernate", note: "ORM mapping for relational data" },
      { name: "Microservices", note: "Independently deployable services behind a gateway" },
      { name: "REST APIs", note: "Paginated, validated, secured endpoints" },
    ],
  },
  {
    id: "database",
    title: "Database",
    summary: "Data models that age well.",
    skills: [
      { name: "PostgreSQL", note: "Schemas, migrations (Liquibase), multi-schema data" },
      { name: "MySQL", note: "Relational data for enterprise services" },
      { name: "Redis", note: "Caching and fast lookups" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    summary: "The interfaces on top.",
    skills: [
      { name: "React", note: "Component-driven UIs" },
      { name: "JavaScript", note: "Browser and tooling scripts" },
      { name: "Tailwind CSS", note: "Utility-first styling" },
      { name: "HTML", note: "Semantic, accessible markup" },
      { name: "CSS", note: "Responsive layouts" },
    ],
  },
  {
    id: "cloud",
    title: "Cloud & DevOps",
    summary: "Ship it and keep it running.",
    skills: [
      { name: "Azure", note: "Azure Containers, Blob Storage, Azure AD, Artifacts" },
      { name: "Jenkins", note: "Continuous integration and automated deployment" },
      { name: "CI/CD", note: "Automated build, test and release pipelines" },
      { name: "Docker", note: "Familiar: containerised local and deploy environments" },
      { name: "Kubernetes", note: "Familiar: container orchestration" },
    ],
  },
  {
    id: "tools",
    title: "Tools & concepts",
    summary: "How the work gets done.",
    skills: [
      { name: "Git", note: "Branching, reviews, clean history" },
      { name: "Maven", note: "Builds and dependency management" },
      { name: "Postman", note: "API exploration and collections" },
      { name: "JIRA", note: "Agile Scrum delivery" },
      { name: "OAuth2", note: "Azure AD OAuth2/OIDC with role-based access" },
      { name: "API Gateway", note: "Gateway proxy pattern for internal services" },
    ],
  },
];
