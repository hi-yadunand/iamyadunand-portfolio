"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { scroll } from "motion";
import { Fragment, useEffect, useRef, useState } from "react";
import type React from "react";
import styles from "./blur-reveal.module.css";

const segmentClassName = "inline-block indent-0 motion-reduce:opacity-100! motion-reduce:filter-none! motion-reduce:transform-none!";

export interface BlurRevealProps {
  children: string;
  className?: string;
  delay?: number;
  speedReveal?: number;
  speedSegment?: number;
  trigger?: boolean;
  onAnimationComplete?: () => void;
  onAnimationStart?: () => void;
  as?: keyof React.JSX.IntrinsicElements;
  id?: string;
  style?: React.CSSProperties;
  inView?: boolean;
  scrollDriven?: boolean;
  once?: boolean;
  letterSpacing?: string | number;
  waitForPreloader?: boolean;
  emphasis?: string;
}

export function BlurReveal({
  children,
  className,
  delay = 0,
  speedReveal = 1.5,
  speedSegment = 0.5,
  trigger = true,
  onAnimationComplete,
  onAnimationStart,
  as = "p",
  id,
  style,
  inView = false,
  scrollDriven = false,
  once = true,
  letterSpacing,
  waitForPreloader = false,
  emphasis,
}: BlurRevealProps) {
  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div;
  const Segment = scrollDriven ? "span" : motion.span;
  const scrollTarget = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [revealing, setRevealing] = useState(false);
  const ready = !waitForPreloader || revealing;

  useEffect(() => {
    if (!waitForPreloader) return;

    const preloader = document.querySelector("[data-preloader]");
    const loaderStyle = preloader && getComputedStyle(preloader);
    if (!preloader || document.documentElement.hasAttribute("data-preloader-active") ||
        loaderStyle?.display === "none" || loaderStyle?.visibility === "hidden") {
      setRevealing(true);
      return;
    }

    const reveal = () => setRevealing(true);
    const onFallback = (event: Event) => {
      if (event.target === preloader) reveal();
    };
    document.addEventListener("portfolio:preloader-reveal", reveal, { once: true });
    preloader.addEventListener("animationstart", onFallback);
    return () => {
      document.removeEventListener("portfolio:preloader-reveal", reveal);
      preloader.removeEventListener("animationstart", onFallback);
    };
  }, [waitForPreloader]);

  useEffect(() => {
    const target = scrollTarget.current;
    if (!scrollDriven || !trigger || !ready || reduceMotion || !target) return;

    const stop = scroll(progress => target.style.setProperty("--blur-reveal-progress", String(progress)), {
      target,
      offset: ["start 90%", "end 58%"],
    });
    return () => {
      stop();
      target.style.removeProperty("--blur-reveal-progress");
    };
  }, [scrollDriven, ready, reduceMotion, trigger, as]);

  const stagger = 0.029 / speedReveal;
  const baseDuration = 0.32 / speedSegment;
  const observe = !scrollDriven && inView && ready && !reduceMotion;
  const lines = children.split("\n").map(line => line.split(" "));
  const segments = scrollDriven ? Array.from(children.replace(/[ \n]/g, "")).length : 0;
  let segmentIndex = 0;

  const containerVariants = {
    hidden: { opacity: 0 },
    instant: { opacity: 1, transition: { duration: 0 } },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.38,
        ease: "easeOut" as const,
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
    exit: {
      transition: { staggerChildren: stagger, staggerDirection: -1 },
    },
  };

  const hiddenItem = { opacity: 0, filter: "blur(12px)", y: 10 };
  const visibleItem = { opacity: 1, filter: "blur(0px)", y: 0 };
  const segmentTransition = { duration: baseDuration, ease: "easeInOut" as const };
  const itemVariants = {
    hidden: hiddenItem,
    instant: { ...visibleItem, transition: { duration: 0 } },
    visible: { ...visibleItem, transition: segmentTransition },
    exit: { ...hiddenItem, transition: segmentTransition },
  };

  return (
    <AnimatePresence mode="popLayout">
      {trigger && (
        <MotionTag
          id={id}
          ref={scrollDriven ? scrollTarget : undefined}
          initial={scrollDriven ? false : "hidden"}
          whileInView={observe ? "visible" : undefined}
          animate={scrollDriven ? undefined : reduceMotion ? "instant" : ready && !inView ? "visible" : "hidden"}
          exit={scrollDriven || reduceMotion ? undefined : "exit"}
          variants={containerVariants}
          viewport={{ once }}
          className={className ? `${className} motion-reduce:opacity-100!` : "motion-reduce:opacity-100!"}
          onAnimationComplete={onAnimationComplete}
          onAnimationStart={onAnimationStart}
          style={style}
        >
          <span className="sr-only">{children.replace(/\n/g, " ")}</span>
          {lines.map((words, lineIndex) => (
            <Fragment key={lineIndex}>
              {lineIndex > 0 && <br aria-hidden="true" />}
              {words.map((word, wordIndex) => {
                const Word = word === emphasis ? "em" : Fragment;
                return (
                <Fragment key={wordIndex}>
                  <span className={scrollDriven ? styles.word : "inline-block whitespace-nowrap indent-0"} aria-hidden="true">
                    <Word>
                    {Array.from(word, (char, charIndex) => {
                      const style: React.CSSProperties & { "--blur-reveal-start"?: number } = {
                        marginRight: letterSpacing,
                        "--blur-reveal-start": scrollDriven ? segmentIndex++ / Math.max(1, segments - 1) : undefined,
                      };
                      return (
                        <Segment
                          key={charIndex}
                          variants={scrollDriven ? undefined : itemVariants}
                          className={scrollDriven ? styles.segment : segmentClassName}
                          style={style}
                        >
                          {char}
                        </Segment>
                      );
                    })}
                    </Word>
                    {!scrollDriven && wordIndex < words.length - 1 && (
                      <motion.span variants={itemVariants} className={segmentClassName}>
                        &nbsp;
                      </motion.span>
                    )}
                  </span>
                  {scrollDriven && wordIndex < words.length - 1 && " "}
                </Fragment>
                );
              })}
            </Fragment>
          ))}
        </MotionTag>
      )}
    </AnimatePresence>
  );
}

export default BlurReveal;
