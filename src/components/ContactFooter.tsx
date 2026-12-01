import type { MouseEvent } from "react";
import styles from "./ContactFooter.module.css";

interface ContactFooterProps {
  onGo: (name: string) => void;
}

export function ContactFooter({ onGo }: ContactFooterProps) {
  const goTop = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onGo("overview");
  };

  return (
    <>
      <section id="contact" className={styles.contact} aria-labelledby="contact-heading">
        <div className={styles.inner}>
          <p className={styles.eyebrow}>Good things start with a conversation</p>
          <a href="mailto:menakaperera903@gmail.com" className={styles.bigLink}>
            <h2 id="contact-heading" className={styles.heading}>
              Let's make
              <br />
              something <em>good.</em>
            </h2>
          </a>

          <div className={styles.channels}>
            <a href="mailto:menakaperera903@gmail.com" className={styles.channel}>
              <span className={styles.channelLabel}>Email</span>
              <span className={styles.channelValue}>menakaperera903@gmail.com</span>
            </a>
            <a
              href="https://wa.me/94773268999"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.channel}
            >
              <span className={styles.channelLabel}>Direct message</span>
              <span className={styles.channelValue}>WhatsApp</span>
            </a>
            <a
              href="https://github.com/menogt"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.channel}
            >
              <span className={styles.channelLabel}>Code</span>
              <span className={styles.channelValue}>github.com/menogt</span>
            </a>
            <a
              href="https://menopixels.studio/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.channel}
            >
              <span className={styles.channelLabel}>Studio</span>
              <span className={styles.channelValue}>menopixels.studio</span>
            </a>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <a href="#overview" className={styles.brand} onClick={goTop}>
            <span>menaka</span>perera
          </a>
          <p className={styles.copy}>© 2026 Menaka Perera · Made in Sri Lanka.</p>
          <a href="#overview" className={styles.backTop} onClick={goTop}>
            Back to top ↑
          </a>
        </div>
      </footer>
    </>
  );
}
