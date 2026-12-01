import styles from "./FeaturedSection.module.css";

export function FeaturedSection() {
  return (
    <section id="featured" className={styles.section} aria-labelledby="about-heading">
      <div className={styles.inner}>
        <div className={styles.introBand}>
          <div className={styles.introCopy}>
            <p className={styles.eyebrow}>About Menaka</p>
            <h2 id="about-heading" className={styles.introHeading}>
              A designer's eye and a <em>developer's curiosity.</em>
            </h2>
            <p className={styles.introText}>
              I am a BSc (Hons) Computer Science undergraduate at NSBM Green University, based in Bandarawela, Sri
              Lanka. Alongside university studies, I edit videos, design visual campaigns, build React and TypeScript
              websites, and run my creative studio,{" "}
              <a href="https://menopixels.studio/" target="_blank" rel="noopener noreferrer" className={styles.inlineLink}>
                Meno Pixels
              </a>
              .
            </p>
            <div className={styles.metaRow}>
              <span className={styles.status}>
                <span className={styles.dot} aria-hidden="true" /> Open to opportunities
              </span>
              <span className={styles.metaText}>NSBM Green University · Meno Pixels</span>
            </div>
          </div>

          <figure className={styles.portraitFigure}>
            <img
              src="/assets/images/personal/menaka-perera.png"
              alt="Menaka Perera portrait"
              width={1254}
              height={1254}
              loading="lazy"
              decoding="async"
              className={styles.portrait}
            />
            <figcaption className={styles.caption}>Designer · Video Editor · Developer</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
