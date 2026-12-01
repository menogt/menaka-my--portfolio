import type { MouseEvent, Ref } from "react";
import { Button } from "./Button";
import styles from "./Final.module.css";

interface FinalProps {
  ref: Ref<HTMLElement>;
  onGo: (name: string) => void;
}

export function Final({ ref, onGo }: FinalProps) {
  const go = (target: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onGo(target);
  };

  return (
    <section ref={ref} className={styles.final}>
      <h2 className={styles.heading}>
        Ready to see
        <br />
        <em>the work?</em>
      </h2>
      <p className={styles.closer}>26 projects organized across Graphic Design, Video &amp; Motion, and Web &amp; Digital.</p>
      <div className={styles.buttons}>
        <Button href="#work" onClick={go("work")}>
          Browse all works
        </Button>
        <Button href="#contact" ghost onClick={go("contact")}>
          Get in touch
        </Button>
      </div>
      <small className={styles.footnote}>Scroll down to browse by category ↓</small>
    </section>
  );
}
