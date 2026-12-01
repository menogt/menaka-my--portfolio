import { useCallback, useEffect, useRef, useState } from "react";
import type { Experience } from "./lib/stage";
import type { NavSection } from "./lib/ui";
import { ORDERED_PROJECTS, PROJECTS, type ProjectItem } from "./data/projects";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Panel } from "./components/Panel";
import { Labels } from "./components/Labels";
import { Final } from "./components/Final";
import { FeaturedSection } from "./components/FeaturedSection";
import { WorkArchive } from "./components/WorkArchive";
import { CapabilitiesAndResume } from "./components/CapabilitiesAndResume";
import { ContactFooter } from "./components/ContactFooter";
import { ProjectModal } from "./components/ProjectModal";
import styles from "./App.module.css";

const INSIDE = {
  eyebrow: "Behind the portfolio",
  title: (
    <>
      Seven layers of <br />
      <em>my craft.</em>
    </>
  ),
};

const VIBE_ROW = {
  eyebrow: "Four disciplines",
  title: (
    <>
      Design, film, web <br />
      and <em>studio work.</em>
    </>
  ),
};

const ACCEPT = {
  eyebrow: "How I work",
  title: (
    <>
      Sharp visuals, <br />
      clean code, <br />
      <em>shipped right.</em>
    </>
  ),
  body: "Every poster, promo cut and web app combines clear visual hierarchy, responsive motion and practical engineering.",
};

export function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const stageUi = useRef<HTMLDivElement>(null);
  const stageTrack = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const cue = useRef<HTMLSpanElement>(null);
  const inside = useRef<HTMLElement>(null);
  const vibe = useRef<HTMLElement>(null);
  const key = useRef<HTMLElement>(null);
  const final = useRef<HTMLElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const experience = useRef<Experience | null>(null);

  const [active, setActive] = useState<NavSection | null>("overview");
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [modalSequence, setModalSequence] = useState<ProjectItem[]>(ORDERED_PROJECTS);

  useEffect(() => {
    const cancelled = new AbortController();
    import("./lib/stage")
      .then(({ startExperience }) =>
        startExperience({
          canvas: canvas.current!,
          ui: {
            veil: veil.current!,
            nav: nav.current!,
            stageUi: stageUi.current!,
            stageTrack: stageTrack.current!,
            hero: hero.current!,
            scrollCue: cue.current!,
            inside: inside.current!,
            vibeCopy: vibe.current!,
            keyCopy: key.current!,
            final: final.current!,
            labels: labels.current!,
          },
          onSection: setActive,
          cancelled: cancelled.signal,
        }),
      )
      .then((exp) => {
        if (cancelled.signal.aborted) exp?.dispose();
        else experience.current = exp;
      })
      .catch(() => {
        // Fallback: unlock scrolling and show portfolio cleanly if WebGL is unavailable
        document.body.classList.remove("is-locked");
        if (veil.current) veil.current.style.display = "none";
        if (nav.current) nav.current.style.opacity = "1";
        if (hero.current) hero.current.style.opacity = "1";
      });
    return () => {
      cancelled.abort();
      experience.current?.dispose();
      experience.current = null;
    };
  }, []);

  // Support direct project links via #project=<slug>
  useEffect(() => {
    const syncHash = () => {
      const match = location.hash.match(/^#project=(.+)$/);
      if (match) {
        const found = PROJECTS.find((p) => p.slug === match[1]);
        if (found) {
          setModalSequence(ORDERED_PROJECTS);
          setModalProject(found);
        }
      }
    };
    syncHash();
    addEventListener("hashchange", syncHash);
    return () => removeEventListener("hashchange", syncHash);
  }, []);

  const handleGo = useCallback((name: string) => {
    if (experience.current) {
      experience.current.goToSection(name);
    } else {
      document.body.classList.remove("is-locked");
      document.getElementById(name)?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const openProject = useCallback((id: number, sequence: ProjectItem[] = ORDERED_PROJECTS) => {
    const found = PROJECTS[id];
    if (!found) return;
    setModalSequence(sequence);
    setModalProject(found);
    history.replaceState(null, "", `#project=${found.slug}`);
  }, []);

  const closeProject = useCallback(() => {
    setModalProject(null);
    if (location.hash.startsWith("#project=")) {
      history.replaceState(null, "", "#work");
    }
  }, []);

  const selectModalProject = useCallback((next: ProjectItem) => {
    setModalProject(next);
    history.replaceState(null, "", `#project=${next.slug}`);
  }, []);

  return (
    <>
      <canvas ref={canvas} className={styles.gl} aria-hidden="true" />
      <Nav ref={nav} active={active} onGo={handleGo} />

      <div ref={stageUi} className={styles.ui}>
        <div ref={veil} className={styles.veil} />
        <Hero ref={hero} cueRef={cue} onGo={handleGo} />
        <Panel ref={inside} place="inside" {...INSIDE} />
        <Panel ref={vibe} place="vibe" {...VIBE_ROW} />
        <Labels ref={labels} />
        <Panel ref={key} place="key" {...ACCEPT} />
        <Final ref={final} onGo={handleGo} />
      </div>

      {/* Scroll track driving the 3D keyboard timeline */}
      <div ref={stageTrack} className={styles.stageTrack} aria-hidden="true" />

      {/* Structured Homebrew portfolio content rising smoothly over the 3D showcase */}
      <main className={styles.portfolioBody} aria-label="Menaka Perera Portfolio">
        <div className={styles.transitionEdge} aria-hidden="true" />
        <FeaturedSection />
        <WorkArchive onOpenProject={openProject} />
        <CapabilitiesAndResume />
        <ContactFooter onGo={handleGo} />
      </main>

      <ProjectModal
        project={modalProject}
        sequence={modalSequence}
        onClose={closeProject}
        onSelect={selectModalProject}
      />
    </>
  );
}
