"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import posthog from "posthog-js";
import { TitleReveal } from "@/components/ui/title-reveal";
import { attachElasticScroll, atBottom } from "../site/elastic-scroll";
import { ButtonLabel } from "../site/button-label";
import { RobotConcept } from "../site/robot-concept";
import { projectSlug } from "../site/projects";
import { showcase } from "./showcase";
import styles from "./showcase.module.css";

function Cover({ project, priority }) {
  if (project.device === "robot") return <RobotConcept />;
  return (
    <img className={styles.cover} src={project.cover} alt={project.coverAlt ?? ""}
      srcSet={project.fullCover ? `${project.cover} 2400w, ${project.fullCover} 6000w` : undefined}
      sizes={project.fullCover ? "(min-width: 1024px) 50vw, 100vw" : undefined}
      width="2400" height="1800" data-device={project.device}
      style={{ "--backdrop": project.backdrop }}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
      draggable="false" />
  );
}

function ScrollPercent({ value }) {
  const output = useRef(null);
  const reduced = useReducedMotion();
  const count = useSpring(0, { stiffness: 650, damping: 46, mass: .55 });
  useMotionValueEvent(count, "change", current => {
    if (output.current) output.current.textContent = String(Math.round(current)).padStart(2, "0") + "%";
  });
  useLayoutEffect(() => {
    if (reduced) count.jump(value);
    else count.set(value);
  }, [count, reduced, value]);
  return <span ref={output} className={styles.percent} aria-hidden="true">00%</span>;
}

function expandProject(element, hero, origin) {
  if (!origin || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = hero.getBoundingClientRect();
  const x = origin.left - target.left;
  const y = origin.top - target.top;
  const clip = [origin.top, innerWidth - origin.right, innerHeight - origin.bottom, origin.left]
    .map(distance => Math.max(0, distance) + "px").join(" ");
  const timing = { duration: 490, easing: "cubic-bezier(.22, 1, .36, 1)" };
  const reveal = element.animate([
    { clipPath: `inset(${clip} round 12px)` }, { clipPath: "inset(0 round 0px)" },
  ], timing);
  const cover = hero.animate([
    { transform: `translate(${x}px, ${y}px) scale(${origin.width / target.width}, ${origin.height / target.height})` },
    { transform: "none" },
  ], timing);
  return () => {
    reveal.cancel();
    cover.cancel();
  };
}

function ProjectDetails({ index, origin, onClose }) {
  const project = showcase[index];
  const dialog = useRef(null);
  const hero = useRef(null);
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const closeTimer = useRef(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    document.dispatchEvent(new CustomEvent("portfolio:project-open", { detail: { preservePosition: !!origin } }));
    const stopExpansion = expandProject(element, hero.current, origin);
    if (stopExpansion) element.addEventListener("scroll", stopExpansion, { once: true });
    const detach = attachElasticScroll(element, closeWithAnimation);
    return () => {
      if (stopExpansion) element.removeEventListener("scroll", stopExpansion);
      stopExpansion?.();
      detach();
      window.clearTimeout(closeTimer.current);
      element.close();
    };
  }, []);

  function closeWithAnimation() {
    if (closingRef.current) return;
    closingRef.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 760);
    return () => {
      window.clearTimeout(closeTimer.current);
      closingRef.current = false;
      setClosing(false);
    };
  }

  function finishClose(event) {
    if (!closingRef.current || event.target !== event.currentTarget || event.propertyName !== "clip-path") return;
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
      onTransitionEnd={finishClose}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" && !event.altKey && !event.metaKey) {
          event.preventDefault();
          onClose();
        }
      }}
      onScroll={({ currentTarget: el }) => {
        const distance = el.scrollHeight - el.clientHeight;
        setProgress(atBottom(el) ? 100 : Math.max(0, Math.floor(el.scrollTop / distance * 100)));
      }}
    >
      <div className={styles.breadcrumb}>
        <button type="button" onClick={onClose}>Projects</button>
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
            <TitleReveal as="h2" id="project-title" entrance>{project.title}</TitleReveal>
            <a href={project.href} target="_blank" rel="noopener noreferrer" className="btn"
              onClick={() => posthog.capture("project_link_clicked", { project_title: project.title, project_label: project.label, destination: project.href })}>
              <ButtonLabel>{project.linkLabel ?? (project.href.includes("/case-studies/") ? "Case study" : "Visit site")}</ButtonLabel>
            </a>
          </div>
        </div>
        <div className={styles.gallery} role="group" aria-label={`${project.title} images`}>
          <div ref={hero} data-from-card={origin ? "" : undefined} data-project-preview="" className={styles.hero}>
            <Cover project={project} priority />
          </div>
          <div data-project-preview="" className={styles.capture}>
            <img src={project.image} {...project.imageSize} alt={project.alt ?? `${project.title} homepage`} />
          </div>
          {project.gallery.map(({ src, alt, width, height }) => (
            <img key={src} data-project-preview="" src={src} alt={alt} width={width} height={height} loading="lazy" />
          ))}
        </div>
      </div>
      <button className={styles.close} type="button" onClick={onClose}>Close</button>
      <ScrollPercent value={progress} />
      {(progress === 0 || progress === 100) && (
        progress === 0
          ? <span className={styles.hint} aria-hidden="true">Scroll for images ↓</span>
          : <span className={styles.hint} data-end="true" aria-hidden="true">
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
  const [origin, setOrigin] = useState(null);

  function open(index, slide) {
    const art = slide.querySelector(`.${styles.art}`).getBoundingClientRect();
    setOrigin(art.bottom > 0 && art.top < innerHeight ? art : slide.getBoundingClientRect());
    const url = new URL(location.href);
    url.searchParams.set("project", projectSlug(showcase[index]));
    history.pushState({ fromShowcase: true }, "", url);
    posthog.capture("project_opened", { project_title: showcase[index].title, project_label: showcase[index].label, project_position: index + 1 });
    posthog.logger?.info("project details opened", { project_title: showcase[index].title, project_position: index + 1 });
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
      setOrigin(null);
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
              open(index, event.currentTarget);
            }}>
            <span className={styles.panel}>
              <span data-project-preview="" className={styles.preview}>
                <img src={project.image} {...project.imageSize} alt="" loading={index === 0 ? "eager" : "lazy"} draggable="false" />
              </span>
              <span className={styles.caption}>
                <TitleReveal as="span">{project.title}</TitleReveal>
                <TitleReveal as="span">
                  {String(index + 1).padStart(2, "0")}
                </TitleReveal>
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
      {selected >= 0 && <ProjectDetails key={selected} index={selected} origin={origin} onClose={close} />}
    </div>
  );
}
