"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BlurReveal } from "@/components/ui/blur-reveal";
import { showcase } from "./showcase";
import styles from "./showcase.module.css";

function Cover({ project, priority }) {
  const screenshot = project.cover === project.image;
  const image = (
    <img className={screenshot ? undefined : styles.cover} src={project.cover} alt={screenshot ? project.alt : project.coverAlt ?? ""}
      data-device={project.device}
      style={{ "--backdrop": project.backdrop }}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
      draggable="false" />
  );
  return screenshot ? <span className={styles.siteCover}>{image}</span> : image;
}

function ProjectDetails({ index, onClose }) {
  const project = showcase[index];
  const hasMoreImages = project.image !== project.cover || project.gallery?.length > 0;
  const dialog = useRef(null);
  const [progress, setProgress] = useState(0);
  const lastScroll = useRef(0);
  const touch = useRef(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    document.dispatchEvent(new Event("portfolio:project-open"));
    return () => element.close();
  }, []);

  // Require a fresh gesture at an edge so momentum from the gallery
  // doesn't immediately close the project.
  function overscroll(delta) {
    const el = dialog.current;
    const atEdge = delta < 0 ? el.scrollTop <= 0 : el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
    const now = performance.now();
    const fresh = now - lastScroll.current > 180;
    if (fresh && Math.abs(delta) <= 4) return;
    lastScroll.current = now;
    if (atEdge && fresh) onClose();
  }

  return (
    <dialog
      ref={dialog}
      className={styles.details}
      data-reverse={index % 2 === 1}
      aria-labelledby="project-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === " ") {
          event.preventDefault();
          onClose();
        }
      }}
      onScroll={({ currentTarget: el }) => {
        const distance = el.scrollHeight - el.clientHeight;
        setProgress(distance ? Math.max(0, Math.min(100, Math.round(el.scrollTop / distance * 100))) : 0);
      }}
      onWheel={event => { if (!event.ctrlKey) overscroll(event.deltaY); }}
      onTouchStart={({ touches }) => {
        const el = dialog.current;
        touch.current = touches.length === 1 ? { y: touches[0].clientY, top: el.scrollTop } : null;
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!touch.current) return;
        const delta = touch.current.y - changedTouches[0].clientY;
        if (Math.abs(delta) > 65 && Math.abs(dialog.current.scrollTop - touch.current.top) < 5) overscroll(delta);
        touch.current = null;
      }}
    >
      <div className={styles.detailLayout}>
        <div className={styles.copy}>
          <div className={styles.breadcrumb}>
            <button type="button" onClick={onClose}>Index</button>
            <span>/</span>
            <span>{project.title}</span>
          </div>
          <dl className={styles.description}>
            <dt>About</dt>
            <dd>{project.summary}</dd>
            <dt>Type</dt>
            <dd>{[project.label, project.location, project.year].filter(Boolean).join(" · ")}</dd>
          </dl>
          <div className={styles.caption}>
            <BlurReveal as="h2" id="project-title">{project.title}</BlurReveal>
            <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.visit}>
              {project.linkLabel ?? (project.href.includes("/case-studies/") ? "Case study" : "Visit site")}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className={styles.gallery}>
          <div className={styles.hero}><Cover project={project} priority /></div>
          {project.image !== project.cover && (
            <div className={styles.capture}>
              <img src={project.image} alt={project.alt || project.title + " preview"} />
            </div>
          )}
          {project.gallery?.map(src => <img key={src} src={src} alt="" loading="lazy" />)}
        </div>
      </div>
      <button className={styles.close} type="button" onClick={onClose}>Close</button>
      {hasMoreImages && (
        <span className={styles.percent} aria-hidden="true">{String(progress).padStart(2, "0")}%</span>
      )}
      {hasMoreImages && (progress === 0 || progress === 100) && (
        <span className={styles.hint} data-end={progress === 100} aria-hidden="true">
          Scroll {progress === 0 ? "up" : "down"} to close
        </span>
      )}
    </dialog>
  );
}

function projectSlug(project) {
  return project.title.toLowerCase().replaceAll(" ", "-");
}

export function ProjectShowcase() {
  const cursor = useRef(null);
  const [selected, setSelected] = useState(-1);

  function open(index) {
    const url = new URL(location.href);
    url.searchParams.set("project", projectSlug(showcase[index]));
    history.pushState({ fromShowcase: true }, "", url);
    setSelected(index);
  }

  function close() {
    if (history.state?.fromShowcase) {
      history.back();
    } else {
      const url = new URL(location.href);
      url.searchParams.delete("project");
      history.replaceState(null, "", url);
      setSelected(-1);
    }
  }

  useEffect(() => {
    function syncProject() {
      const slug = new URLSearchParams(location.search).get("project");
      setSelected(showcase.findIndex(project => projectSlug(project) === slug));
    }
    syncProject();
    window.addEventListener("popstate", syncProject);
    return () => window.removeEventListener("popstate", syncProject);
  }, []);

  return (
    <div className={styles.showcase}>
      <div
        className={styles.reel} data-project-reel=""
        onPointerMove={event => {
          if (event.pointerType === "mouse") {
            cursor.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
          }
        }}
      >
        {showcase.map((project, index) => (
          <a key={project.href} href={project.href} target="_blank" rel="noopener noreferrer"
            draggable="false"
            className={styles.slide} aria-label={`Open ${project.title}, ${index + 1} of ${showcase.length}`}
            aria-haspopup="dialog" aria-expanded={selected === index}
            onClick={event => {
              if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              open(index);
            }}>
            <span className={styles.panel}>
              <span className={styles.preview}>
                <img src={project.image} alt="" loading={index === 0 ? "eager" : "lazy"} draggable="false" />
              </span>
              <span className={styles.caption}>
                <BlurReveal as="span" inView once={false} waitForPreloader>{project.title}</BlurReveal>
                <BlurReveal as="span" inView once={false} waitForPreloader delay={0.1}>
                  {String(index + 1).padStart(2, "0")}
                </BlurReveal>
              </span>
            </span>
            <span className={styles.art}>
              <Cover project={project} priority={index === 0} />
              {index === 0 && <span className={styles.tip} aria-hidden="true">Scroll down <span>↓</span></span>}
            </span>
          </a>
        ))}
      </div>
      <span className={styles.cursor} ref={cursor} aria-hidden="true">Open</span>
      {selected >= 0 && <ProjectDetails index={selected} onClose={close} />}
    </div>
  );
}
