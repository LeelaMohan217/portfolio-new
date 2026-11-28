/**
 * Personal details used across the site (from Leela Mohan's LinkedIn profile).
 */
export const site = {
  /** Complete name, used for the page title, footer and screen readers. */
  name: "Leela Mohan Nethala",
  /** Shown on the first line of the hero. */
  firstName: "Leela Mohan",
  /** Shown on the second line of the hero, after the pill. */
  lastName: "Nethala",
  role: "Java Full Stack Developer / Software Engineer",
  /** Short professional title for the browser tab and share cards. */
  headline: "Java Full Stack Developer",
  // Shown next to the availability indicator in the hero. Empty string hides it.
  location: "Hyderabad, India",
  // Set to false to hide the availability indicator.
  available: true,
  availabilityLabel: "Open to new opportunities",
  email: "leelamohan.nethala25@gmail.com",
  linkedin: "https://www.linkedin.com/in/leelamohan-n/",
  github: "https://github.com/LeelaMohan217",
  // Optional: link a hosted résumé PDF (e.g. /resume.pdf in /public). Empty hides it.
  resumeUrl: "",
  description:
    "Java full stack developer with 2+ years building scalable enterprise applications with Java, Spring Boot, microservices, REST APIs and PostgreSQL.",
  /** From the LinkedIn profile. */
  certifications: [
    "AWS Academy Graduate: AWS Academy Cloud Foundations",
    "Master Spring Boot 3 and Spring Framework 6 with Java",
    "Java Programming",
  ],
  education: {
    degree: "B.Tech, Computer Science",
    school: "Rajiv Gandhi University of Knowledge Technologies, Nuzvid",
    period: "2019 to 2023",
  },
} as const;

export const navItems = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];
