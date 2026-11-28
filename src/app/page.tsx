import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";
import { ScrollCube } from "@/components/scroll-cube";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-on-base focus:px-4 focus:py-2 focus:text-(color:--color-base) focus:text-sm"
        href="#main"
      >
        Skip to content
      </a>
      <SiteHeader />
      <ScrollCube />
      {/*
       * overflow-x: clip keeps elements waiting to slide in from off-screen
       * from widening the page (iOS Safari ignores it on <body>). Unlike
       * `hidden`, clip doesn't create a scroll container, so sticky still works.
       */}
      <main className="overflow-x-clip" id="main">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
    </>
  );
}
