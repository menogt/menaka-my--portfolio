import { useMemo, useState } from "react";
import { ORDERED_PROJECTS, getOptimizedUrl, getSrcSet, type ProjectItem, type ProjectKind } from "../data/projects";
import styles from "./WorkArchive.module.css";

interface WorkArchiveProps {
  onOpenProject: (id: number, visibleSequence: ProjectItem[]) => void;
}

type FilterKey = "all" | ProjectKind;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All sections" },
  { key: "design", label: "Graphic Design" },
  { key: "video", label: "Video & Motion" },
  { key: "digital", label: "Web & Digital" },
];

const WORK_SECTIONS: { key: ProjectKind; num: string; title: string; subtitle: string }[] = [
  {
    key: "design",
    num: "01",
    title: "Graphic Design",
    subtitle: "Posters, event campaigns, apparel mockups, banners and print layouts.",
  },
  {
    key: "video",
    num: "02",
    title: "Video & Motion",
    subtitle: "Promotional edits, vector motion graphics and short-form content.",
  },
  {
    key: "digital",
    num: "03",
    title: "Web & Digital",
    subtitle: "Web applications, platforms and studio websites built with modern stacks.",
  },
];

export function WorkArchive({ onOpenProject }: WorkArchiveProps) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const [listView, setListView] = useState(false);

  const counts = useMemo(
    () => ({
      all: ORDERED_PROJECTS.length,
      design: ORDERED_PROJECTS.filter((p) => p.kind === "design").length,
      video: ORDERED_PROJECTS.filter((p) => p.kind === "video").length,
      digital: ORDERED_PROJECTS.filter((p) => p.kind === "digital").length,
    }),
    [],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return ORDERED_PROJECTS.filter((p) => {
      if (filter !== "all" && p.kind !== filter) return false;
      if (!term) return true;
      const haystack = `${p.title} ${p.displayTitle} ${p.category} ${p.description} ${(p.tags ?? []).join(" ")}`.toLowerCase();
      return haystack.includes(term);
    });
  }, [filter, query]);

  const groupedSections = useMemo(() => {
    return WORK_SECTIONS.filter((sec) => filter === "all" || sec.key === filter)
      .map((sec) => ({
        ...sec,
        items: filtered.filter((item) => item.kind === sec.key),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [filter, filtered]);

  const resetAll = () => {
    setFilter("all");
    setQuery("");
  };

  return (
    <section id="work" className={styles.section} aria-labelledby="work-heading">
      <div className={styles.inner}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Portfolio archive</p>
            <h2 id="work-heading" className={styles.heading}>
              Selected <em>works.</em>
            </h2>
          </div>
          <p className={styles.subtitle}>
            Organized across Graphic Design, Video &amp; Motion, and Web &amp; Digital. Click any project to view full details.
          </p>
        </div>

        <div className={styles.controls}>
          <div className={styles.filters} role="group" aria-label="Filter projects by section">
            {FILTERS.map((item) => {
              const active = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={active ? styles.filterActive : styles.filterBtn}
                  aria-pressed={active}
                  onClick={() => setFilter(item.key)}
                >
                  {item.label} <span className={styles.count}>{counts[item.key]}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={styles.viewBtn}
            aria-pressed={listView}
            aria-label={listView ? "Switch to gallery grid view" : "Switch to compact list view"}
            onClick={() => setListView((v) => !v)}
          >
            {listView ? "Gallery view" : "List view"}
          </button>
        </div>

        <div className={styles.searchRow}>
          <label className={styles.searchLabel} htmlFor="archive-search">
            <span className="sr-only">Search projects</span>
            <input
              id="archive-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, tool or category"
              className={styles.searchInput}
              autoComplete="off"
            />
          </label>
          <p className={styles.resultCount} aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "project" : "projects"} across {groupedSections.length}{" "}
            {groupedSections.length === 1 ? "section" : "sections"}
          </p>
        </div>

        {groupedSections.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>No matching projects for "{query.trim()}".</p>
            <button type="button" className={styles.resetBtn} onClick={resetAll}>
              Reset filters
            </button>
          </div>
        ) : (
          <div className={styles.sectionsStack}>
            {groupedSections.map((group) => (
              <div key={group.key} id={`work-${group.key}`} className={styles.categorySection}>
                <div className={styles.categoryHeader}>
                  <div className={styles.categoryTitleWrap}>
                    <span className={styles.categoryNum}>{group.num}</span>
                    <div>
                      <h3 className={styles.categoryHeading}>{group.title}</h3>
                      <p className={styles.categorySub}>{group.subtitle}</p>
                    </div>
                  </div>
                  <span className={styles.categoryCount}>
                    {group.items.length} {group.items.length === 1 ? "work" : "works"}
                  </span>
                </div>

                <div
                  className={
                    listView
                      ? styles.list
                      : group.key === "digital"
                        ? styles.digitalGrid
                        : styles.grid
                  }
                >
                  {group.items.map((project, idx) => (
                    <article key={project.id} className={listView ? styles.listItem : styles.card}>
                      <button
                        type="button"
                        className={`${styles.coverBtn} ${
                          project.kind === "video"
                            ? styles.ratioVideo
                            : project.kind === "digital"
                              ? styles.ratioDigital
                              : styles.ratioDesign
                        }`}
                        onClick={() => onOpenProject(project.id, group.items)}
                        aria-label={`${project.kind === "video" ? "Play" : "Inspect"} ${project.displayTitle}`}
                      >
                        {project.kind === "digital" ? (
                          <div
                            className={`${styles.digitalCover} ${styles[`digital_${project.style ?? "studio"}`]}`}
                            aria-hidden="true"
                          >
                            <span className={styles.digitalEyebrow}>{project.eyebrow}</span>
                            <span className={styles.digitalTitle}>{project.displayTitle}</span>
                            <span className={styles.digitalTagline}>{project.tagline}</span>
                          </div>
                        ) : (
                          <img
                            src={getOptimizedUrl(project, 800)}
                            srcSet={getSrcSet(project)}
                            sizes="(max-width: 760px) 100vw, 33vw"
                            alt={project.title}
                            width={project.width ?? 800}
                            height={project.height ?? 600}
                            loading="lazy"
                            decoding="async"
                            className={project.kind === "design" ? styles.designImg : styles.coverImg}
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (img.dataset.fallback || !project.thumbnail) return;
                              img.dataset.fallback = "1";
                              img.removeAttribute("srcset");
                              img.src = project.thumbnail;
                            }}
                          />
                        )}
                        <span className={styles.badgeNum}>{String(idx + 1).padStart(2, "0")}</span>
                        {project.kind === "video" && (
                          <span className={styles.playPill} aria-hidden="true">
                            ▶
                          </span>
                        )}
                      </button>

                      <div className={styles.cardBody}>
                        <div className={styles.cardTop}>
                          <h4 className={styles.cardTitle}>
                            <button
                              type="button"
                              className={styles.titleBtn}
                              onClick={() => onOpenProject(project.id, group.items)}
                            >
                              {project.displayTitle}
                            </button>
                          </h4>
                          <span className={styles.kindTag}>{project.category}</span>
                        </div>
                        {(listView || project.kind === "digital") && (
                          <p className={styles.listDesc}>{project.description}</p>
                        )}
                        {project.kind === "digital" && (
                          <div className={styles.digitalLinks}>
                            <a
                              href={project.media}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.liveLink}
                            >
                              {project.demo ? "Visit concept" : "Visit live site"}
                            </a>
                            {project.github && (
                              <a
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.sourceLink}
                              >
                                GitHub
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
