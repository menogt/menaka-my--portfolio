import { useState, useEffect, type MouseEvent, type Ref } from "react";
import type { NavSection } from "../lib/ui";
import { Button } from "./Button";
import styles from "./Nav.module.css";

interface NavProps {
  ref: Ref<HTMLElement>;
  active: NavSection | null;
  onGo: (name: string) => void;
}

const LINKS: { id: NavSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "craft", label: "Craft" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
];

export function Nav({ ref, active, onGo }: NavProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (innerWidth > 760) setMenuOpen(false);
    };
    addEventListener("keydown", onKey);
    addEventListener("resize", onResize);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const handleLink = (name: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMenuOpen(false);
    onGo(name);
  };

  return (
    <nav ref={ref} className={styles.nav} aria-label="Main navigation">
      <a href="#overview" className={styles.brand} onClick={handleLink("overview")} aria-label="Menaka Perera home">
        <span>menaka</span>perera
      </a>

      <div className={styles.links}>
        {LINKS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={active === item.id ? styles.active : undefined}
            aria-current={active === item.id ? "true" : undefined}
            onClick={handleLink(item.id)}
          >
            {item.label}
          </a>
        ))}
      </div>

      <div className={styles.actions}>
        <Button href="#contact" small onClick={handleLink("contact")}>
          Let's talk
        </Button>
        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className={menuOpen ? styles.barOpen : styles.bar} aria-hidden="true" />
          <span className={menuOpen ? styles.barOpen : styles.bar} aria-hidden="true" />
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-nav-drawer" className={styles.drawer} role="region" aria-label="Mobile navigation">
          {LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={active === item.id ? styles.drawerActive : styles.drawerLink}
              aria-current={active === item.id ? "true" : undefined}
              onClick={handleLink(item.id)}
            >
              {item.label}
            </a>
          ))}
          <a href="#contact" className={styles.drawerLink} onClick={handleLink("contact")}>
            Contact
          </a>
        </div>
      )}
    </nav>
  );
}
