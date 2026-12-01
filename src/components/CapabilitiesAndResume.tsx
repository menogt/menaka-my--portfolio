import styles from "./CapabilitiesAndResume.module.css";

const CAPABILITIES = [
  {
    title: "Graphic design",
    summary:
      "Event campaign posters, printable certificates, social media systems, brand visuals, menus and promotional graphics.",
    tools: "Photoshop · Canva",
    open: true,
  },
  {
    title: "Video & motion",
    summary:
      "Long-form cuts, short-form reels and vector motion graphics, from story pacing through final export.",
    tools: "Premiere Pro · After Effects · CapCut",
  },
  {
    title: "Websites & online stores",
    summary:
      "Custom web applications, interactive portfolio builds, Shopify store setup and WordPress customisation.",
    tools: "React · TypeScript · Next.js · Astro · Shopify · WordPress",
  },
  {
    title: "Digital tools & automation",
    summary:
      "Meta Ads setup and campaign management, Python scripting and AI-backed web workflows.",
    tools: "Meta Ads · Python · Groq API · Supabase",
  },
];

const EXPERIENCE = [
  {
    role: "Operations Officer",
    org: "Modern Mark Development",
    period: "Feb to Apr 2026",
  },
  {
    role: "Video Editor & Graphic Designer",
    org: "Freelance & Meno Pixels",
    period: "March 2023 - Present",
    detail:
      "Editing long-form and short-form video content, including short videos and motion graphics for Sunstar.lk, and designing social media posts and promotional visuals for local and online brands.",
  },
];

const EDUCATION = [
  {
    role: "BSc (Hons) Computer Science",
    org: "NSBM Green University",
    period: "2026 to Present",
  },
  {
    role: "G.C.E. Advanced Level",
    org: "Bandarawela Central College",
    period: "2022 to 2024",
    detail: "Commerce stream, English medium. Economics A · ICT B · Accounting C.",
  },
  {
    role: "G.C.E. Ordinary Level",
    org: "Sri Dewananda National College",
    period: "2011 to 2022",
    detail: "Bilingual medium. A passes in ICT, English, Buddhism and Mathematics.",
  },
];

export function CapabilitiesAndResume() {
  return (
    <>
      <section id="capabilities" className={styles.section} aria-labelledby="capabilities-heading">
        <div className={styles.inner}>
          <div className={styles.splitLayout}>
            <div className={styles.stickyCol}>
              <p className={styles.eyebrow}>What I bring to the table</p>
              <h2 id="capabilities-heading" className={styles.heading}>
                Creative work.
                <br />
                <em>Practical skills.</em>
              </h2>
            </div>

            <div className={styles.accordionList}>
              {CAPABILITIES.map((cap, idx) => (
                <details key={cap.title} className={styles.accordionItem} open={cap.open}>
                  <summary className={styles.summary}>
                    <span className={styles.summaryLeft}>
                      <span className={styles.summaryNum}>{String(idx + 1).padStart(2, "0")}</span>
                      <span>{cap.title}</span>
                    </span>
                    <span className={styles.plus} aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <div className={styles.summaryBody}>
                    <p className={styles.summaryText}>{cap.summary}</p>
                    <p className={styles.tools}>{cap.tools}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="experience" className={styles.section} aria-labelledby="experience-heading">
        <div className={styles.inner}>
          <div className={styles.resumeHeader}>
            <div>
              <p className={styles.eyebrow}>The path so far</p>
              <h2 id="experience-heading" className={styles.heading}>
                Learning. Making.
                <br />
                <em>Growing.</em>
              </h2>
            </div>
            <p className={styles.personalNote}>
              From Bandarawela, Sri Lanka.
              <br />
              Fluent in English &amp; Sinhala.
            </p>
          </div>

          <div className={styles.resumeGrid}>
            <div className={styles.resumeGroup}>
              <h3 className={styles.groupTitle}>Experience</h3>
              <div className={styles.timeline}>
                {EXPERIENCE.map((item) => (
                  <article key={item.role} className={styles.entry}>
                    <div className={styles.entryTop}>
                      <h4 className={styles.entryRole}>{item.role}</h4>
                      <span className={styles.period}>{item.period}</span>
                    </div>
                    <p className={styles.org}>{item.org}</p>
                    {item.detail && <p className={styles.entryDetail}>{item.detail}</p>}
                  </article>
                ))}
              </div>
            </div>

            <div className={styles.resumeGroup}>
              <h3 className={styles.groupTitle}>Education</h3>
              <div className={styles.timeline}>
                {EDUCATION.map((item) => (
                  <article key={item.role} className={styles.entry}>
                    <div className={styles.entryTop}>
                      <h4 className={styles.entryRole}>{item.role}</h4>
                      <span className={styles.period}>{item.period}</span>
                    </div>
                    <p className={styles.org}>{item.org}</p>
                    {item.detail && <p className={styles.entryDetail}>{item.detail}</p>}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
