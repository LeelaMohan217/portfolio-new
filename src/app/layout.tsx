import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PageTransition } from "@/components/page-transition";
import { SmoothScroll } from "@/components/smooth-scroll";
import { site } from "@/content/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = `${site.name} | ${site.headline}`;

export const metadata: Metadata = {
  // Project pages fill the template, e.g. "PA Spend Cube | Leela Mohan Nethala".
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.linkedin }],
  creator: site.name,
  keywords: [
    site.name,
    "Java Full Stack Developer",
    "Software Engineer",
    "Java",
    "Spring Boot",
    "Microservices",
    "REST APIs",
    "React",
    "PostgreSQL",
    "Portfolio",
    site.location,
  ],
  openGraph: {
    type: "profile",
    title,
    description: site.description,
    siteName: site.name,
    locale: "en_IN",
    firstName: site.firstName,
    lastName: site.lastName,
  },
  twitter: { card: "summary", title, description: site.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

/** Marks JS as available before first paint so intro elements can start hidden. */
const initScript = "document.documentElement.classList.add('js')";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      className={`dark ${geistSans.variable} ${geistMono.variable} antialiased`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="min-h-full">
        <SmoothScroll />
        {children}
        <PageTransition />
      </body>
    </html>
  );
}
