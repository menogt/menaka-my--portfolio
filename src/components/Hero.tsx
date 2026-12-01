import type { MouseEvent, Ref } from "react";
import { Button } from "./Button";
import styles from "./Hero.module.css";

interface HeroProps {
  ref: Ref<HTMLElement>;
  cueRef: Ref<HTMLSpanElement>;
  onGo: (name: string) => void;
}

export function Hero({ ref, cueRef, onGo }: HeroProps) {
  const goWork = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onGo("work");
  };

  return (
    <header ref={ref} className={styles.hero}>
      <h1 className={styles.title}>
        Design, Film
        <br />
        <em>&amp; Code.</em>
      </h1>
      <p className={styles.lede}>Menaka Perera · Graphic designer, video editor &amp; developer.</p>
      <div className={styles.cta}>
        <Button href="#work" onClick={goWork}>
          View my work
        </Button>
        <span ref={cueRef} className={styles.cue}>
          Scroll to look inside <span className={styles.arrow} aria-hidden="true">↓</span>
        </span>
      </div>
    </header>
  );
}
