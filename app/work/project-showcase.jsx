"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BlurReveal } from "@/components/ui/blur-reveal";
import { RobotConcept } from "../site/robot-concept";
import { projectSlug } from "../site/projects";
import { showcase } from "./showcase";
import styles from "./showcase.module.css";

const CLOSE_DISTANCE = 360;
const WHEEL_GESTURE_GAP = 180;
const CLOSE_RELEASE_DELAY = 240;

function isAtGalleryEnd(element) {
  const distance = element.scrollHeight - element.clientHeight;
  return distance <= 0 || Math.round(element.scrollTop / distance * 100) === 100;
}

function Cover({ project, priority }) {
  if (project.device === "robot") return <RobotConcept />;
  return (
    <img className={styles.cover} src={project.cover} alt={project.coverAlt ?? ""}
      data-device={project.device}
      style={{ "--backdrop": project.backdrop }}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
      draggable="false" />
  );
}

function ProjectDetails({ index, onClose }) {
  const project = showcase[index];
  const dialog = useRef(null);
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);
  const [closeProgress, setCloseProgress] = useState(0);
  const closingRef = useRef(false);
  const closeTimer = useRef(null);
  const closeProgressTimer = useRef(null);
  const closeDistance = useRef(0);
  const wheelGesture = useRef({ last: 0, startedAtEnd: false });
  const touch = useRef(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    document.dispatchEvent(new Event("portfolio:project-open"));
    return () => element.close();
  }, []);

  useEffect(() => () => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(closeProgressTimer.current);
  }, []);

  function closeWithAnimation() {
    if (closingRef.current) return;
    closingRef.current = true;
    window.clearTimeout(closeProgressTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 560);
  }

  function resetCloseProgress() {
    closeDistance.current = 0;
    setCloseProgress(0);
  }

  function registerCloseIntent(delta) {
    closeDistance.current = Math.max(0, Math.min(closeDistance.current + delta, CLOSE_DISTANCE));
    setCloseProgress(closeDistance.current / CLOSE_DISTANCE * 100);
    if (closeDistance.current >= CLOSE_DISTANCE) {
      closeWithAnimation();
      return;
    }
    window.clearTimeout(closeProgressTimer.current);
    closeProgressTimer.current = window.setTimeout(resetCloseProgress, CLOSE_RELEASE_DELAY);
  }

  function handleWheel(event) {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || closingRef.current) return;
    const el = dialog.current;
    const atEnd = isAtGalleryEnd(el);
    const now = performance.now();
    const gesture = wheelGesture.current;
    if (now - gesture.last > WHEEL_GESTURE_GAP) gesture.startedAtEnd = atEnd;
    gesture.last = now;
    if (!atEnd) {
      gesture.startedAtEnd = false;
      registerCloseIntent(0);
      return;
    }
    if (event.deltaY < 0) {
      gesture.startedAtEnd = false;
      registerCloseIntent(event.deltaY);
      return;
    }
    if (!gesture.startedAtEnd) return;
    registerCloseIntent(event.deltaY);
  }

  function finishClose(event) {
    if (!closingRef.current || event.target !== event.currentTarget) return;
    window.clearTimeout(closeTimer.current);
    onClose();
  }

  return (
    <dialog
      ref={dialog}
      className={styles.details}
      data-closing={closing ? "" : undefined}
      data-lenis-prevent=""
      data-reverse={index % 2 === 1}
      aria-labelledby="project-title"
      onAnimationEnd={finishClose}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" && !event.altKey && !event.metaKey) {
          event.preventDefault();
          onClose();
        }
      }}
      onScroll={({ currentTarget: el }) => {
        const distance = el.scrollHeight - el.clientHeight;
        setProgress(distance ? Math.max(0, Math.min(100, Math.round(el.scrollTop / distance * 100))) : 0);
      }}
      onWheel={handleWheel}
      onTouchStart={({ touches }) => {
        const el = dialog.current;
        touch.current = !closingRef.current && touches.length === 1 ? { y: touches[0].clientY, top: el.scrollTop } : null;
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!touch.current) return;
        const delta = touch.current.y - changedTouches[0].clientY;
        const el = dialog.current;
        const atEnd = isAtGalleryEnd(el);
        if (atEnd && Math.abs(el.scrollTop - touch.current.top) < 5) registerCloseIntent(delta);
        else resetCloseProgress();
        touch.current = null;
      }}
    >
      <div className={styles.breadcrumb}>
        <button type="button" onClick={onClose}>Work</button>
        <span>/</span>
        <span>{project.title}</span>
      </div>
      <div className={styles.detailLayout}>
        <div className={styles.copy}>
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
        <div className={styles.gallery} role="group" aria-label={`${project.title} images`}>
          <div data-project-preview="" className={styles.hero}><Cover project={project} priority /></div>
          <div data-project-preview="" className={styles.capture}>
            <img src={project.image} alt={project.alt ?? `${project.title} homepage`} />
          </div>
          {project.gallery.map(({ src, alt, width, height }) => (
            <img key={src} data-project-preview="" src={src} alt={alt} width={width} height={height} loading="lazy" />
          ))}
        </div>
      </div>
      <button className={styles.close} type="button" onClick={onClose}>Close</button>
      <span className={styles.percent} aria-hidden="true">{String(progress).padStart(2, "0")}%</span>
      {(progress === 0 || progress === 100) && (
        progress === 0
          ? <span className={styles.hint} aria-hidden="true">Scroll for images ↓</span>
          : <span className={styles.hint} data-end="true" style={{ "--close-progress": `${closeProgress}%` }} aria-hidden="true">
            <span className={styles.hintText}>Scroll down to close</span>
            <span className={styles.hintFill}>Scroll down to close</span>
          </span>
      )}
    </dialog>
  );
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
              <span data-project-preview="" className={styles.preview}>
                <img src={project.image} alt="" loading={index === 0 ? "eager" : "lazy"} draggable="false" />
              </span>
              <span className={styles.caption}>
                <BlurReveal as="span" inView once={false} waitForPreloader>{project.title}</BlurReveal>
                <BlurReveal as="span" inView once={false} waitForPreloader delay={0.1}>
                  {String(index + 1).padStart(2, "0")}
                </BlurReveal>
              </span>
            </span>
            <span data-project-preview="" className={styles.art}>
              <Cover project={project} priority={index === 0} />
              <span className={styles.tip} aria-hidden="true">Open project <span>↗</span></span>
            </span>
          </a>
        ))}
      </div>
      <span className={styles.cursor} ref={cursor} aria-hidden="true">Open</span>
      {selected >= 0 && <ProjectDetails key={selected} index={selected} onClose={close} />}
    </div>
  );
}
