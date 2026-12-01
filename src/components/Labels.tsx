import type { Ref } from "react";
import styles from "./Labels.module.css";

interface LabelsProps {
  ref: Ref<HTMLDivElement>;
}

const LAYER_LABELS = [
  { layer: "caps", title: "Graphic design", note: "Posters, campaigns, brand & print" },
  { layer: "switch", title: "Video & motion", note: "Premiere Pro · After Effects · CapCut" },
  { layer: "plate", title: "Web development", note: "React · TypeScript · Next.js · Astro" },
  { layer: "foam", title: "Meno Pixels", note: "My independent creative studio" },
  { layer: "pcb", title: "AI & automation", note: "Python · Groq API · Supabase" },
  { layer: "battery", title: "NSBM Green University", note: "BSc (Hons) Computer Science" },
  { layer: "base", title: "Sri Lanka", note: "Open for freelance & team roles" },
] as const;

const PART_LABELS = [
  { part: "cap", title: "Graphic Design", note: "12 visual, poster & print works" },
  { part: "switch", title: "Video & Motion", note: "9 promos & vector motion edits" },
  { part: "spring", title: "Web & Digital", note: "5 React, Next.js & Astro builds" },
  { part: "pad", title: "Full Archive", note: "26 projects ready below" },
] as const;

export function Labels({ ref }: LabelsProps) {
  return (
    <div ref={ref} className={styles.labels} aria-hidden="true">
      {LAYER_LABELS.map((item) => (
        <div key={item.layer} className={`${styles.label} ${styles.left}`} data-layer={item.layer}>
          <div className={styles.box}>
            <b>{item.title}</b>
            <span>{item.note}</span>
          </div>
        </div>
      ))}
      {PART_LABELS.map((item) => (
        <div key={item.part} className={`${styles.label} ${styles.right}`} data-part={item.part}>
          <div className={styles.box}>
            <b>{item.title}</b>
            <span>{item.note}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
