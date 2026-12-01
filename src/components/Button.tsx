import type { MouseEvent, ReactNode } from "react";
import styles from "./Button.module.css";

interface ButtonProps {
  href?: string;
  small?: boolean;
  ghost?: boolean;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  target?: string;
  rel?: string;
  children: ReactNode;
}

export function Button({ href = "#work", small, ghost, onClick, target, rel, children }: ButtonProps) {
  const cls = [styles.button, small ? styles.small : "", ghost ? styles.ghost : ""].filter(Boolean).join(" ");
  return (
    <a className={cls} href={href} onClick={onClick} target={target} rel={rel}>
      {children}
    </a>
  );
}
