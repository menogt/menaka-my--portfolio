import { useEffect, useRef, useState } from "react";
import { getOptimizedUrl, getYoutubeId, type ProjectItem } from "../data/projects";
import styles from "./ProjectModal.module.css";

interface ProjectModalProps {
  project: ProjectItem | null;
  sequence: ProjectItem[];
  onClose: () => void;
  onSelect: (project: ProjectItem) => void;
}

export function ProjectModal({ project, sequence, onClose, onSelect }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const index = project ? sequence.findIndex((p) => p.id === project.id) : -1;
  const canNav = sequence.length > 1 && index >= 0;

  const navigate = (dir: -1 | 1) => {
    if (!canNav) return;
    const next = sequence[(index + dir + sequence.length) % sequence.length];
    onSelect(next);
  };

  useEffect(() => {
    setPlaying(false);
    setIframeLoaded(false);
    setTimedOut(false);
  }, [project?.id]);

  useEffect(() => {
    if (!playing || iframeLoaded) return;
    const timer = window.setTimeout(() => setTimedOut(true), 9000);
    return () => window.clearTimeout(timer);
  }, [playing, iframeLoaded]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (project) {
      if (!dialog.open) {
        dialog.showModal();
        document.body.classList.add("dialog-open");
        closeBtnRef.current?.focus({ preventScroll: true });
      }
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
      document.body.classList.remove("dialog-open");
    }
    return () => {
      document.body.classList.remove("dialog-open");
    };
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "IFRAME") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigate(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigate(1);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const videoId = project && project.kind === "video" ? getYoutubeId(project.media) : null;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="modal-project-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {project && (
        <div className={styles.panel}>
          <div className={styles.toolbar}>
            <span className={styles.category}>
              {project.category}
              {project.client ? ` · ${project.client}` : ""}
            </span>
            <button ref={closeBtnRef} type="button" className={styles.closeBtn} onClick={onClose}>
              Close <span aria-hidden="true">×</span>
            </button>
          </div>

          <div className={styles.body}>
            {project.kind === "video" ? (
              <div className={styles.videoBox}>
                {!playing || timedOut ? (
                  <>
                    <img
                      src={getOptimizedUrl(project, 1280)}
                      alt={project.title}
                      width={project.width ?? 1280}
                      height={project.height ?? 720}
                      className={styles.videoPoster}
                    />
                    {timedOut ? (
                      <a
                        href={project.media}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.playOverlayBtn}
                      >
                        Watch on YouTube
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={styles.playOverlayBtn}
                        onClick={() => videoId && setPlaying(true)}
                      >
                        <span aria-hidden="true">▶</span> Play film
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    {!iframeLoaded && (
                      <div className={styles.loadingState} role="status">
                        Loading player...
                      </div>
                    )}
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
                      title={project.title}
                      width={1280}
                      height={720}
                      className={styles.iframe}
                      allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      onLoad={() => setIframeLoaded(true)}
                    />
                  </>
                )}
              </div>
            ) : project.kind === "digital" ? (
              <div className={styles.digitalHero}>
                <span className={styles.digitalEyebrow}>{project.eyebrow}</span>
                <p className={styles.digitalName}>{project.displayTitle}</p>
                <span className={styles.digitalSub}>{project.tagline}</span>
              </div>
            ) : (
              <div className={styles.artworkWrap}>
                <img
                  src={project.media}
                  alt={project.title}
                  width={project.width ?? 1024}
                  height={project.height ?? 1024}
                  className={styles.artwork}
                />
              </div>
            )}

            <div className={styles.details}>
              <h2 id="modal-project-title" className={styles.title}>
                {project.displayTitle}
              </h2>
              <p className={styles.description}>{project.description}</p>

              {project.tags && project.tags.length > 0 && (
                <div className={styles.tags}>
                  {project.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className={styles.links}>
                <a href={project.media} target="_blank" rel="noopener noreferrer" className={styles.primaryLink}>
                  {project.kind === "video"
                    ? "Watch on YouTube"
                    : project.kind === "digital"
                      ? project.demo
                        ? "Visit live concept"
                        : "Visit live project"
                      : "Open full-resolution artwork"}
                </a>
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className={styles.secondaryLink}>
                    View source on GitHub
                  </a>
                )}
              </div>

              {project.kind === "digital" && (
                <p className={styles.note}>
                  Cover treatment is editorial artwork. Open the live project link to inspect the deployed application.
                </p>
              )}
            </div>
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.navBtn} disabled={!canNav} onClick={() => navigate(-1)}>
              Previous
            </button>
            <span className={styles.counter}>
              {String(index + 1).padStart(2, "0")} / {String(sequence.length).padStart(2, "0")}
            </span>
            <button type="button" className={styles.navBtn} disabled={!canNav} onClick={() => navigate(1)}>
              Next
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
