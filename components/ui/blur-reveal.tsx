"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useState } from "react";
import type React from "react";

const segmentClassName = "inline-block motion-reduce:opacity-100! motion-reduce:filter-none! motion-reduce:transform-none!";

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
  once?: boolean;
  letterSpacing?: string | number;
  waitForPreloader?: boolean;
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
  once = true,
  letterSpacing,
  waitForPreloader = false,
}: BlurRevealProps) {
  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div;
  const reduceMotion = useReducedMotion();
  const [preloaderComplete, setPreloaderComplete] = useState(false);
  const ready = !waitForPreloader || preloaderComplete;

  useEffect(() => {
    if (!waitForPreloader) return;

    const preloader = document.querySelector("[data-preloader]");
    if (!preloader || getComputedStyle(preloader).display === "none") {
      setPreloaderComplete(true);
      return;
    }

    const complete = () => setPreloaderComplete(true);
    document.addEventListener("portfolio:preloader-complete", complete, { once: true });
    return () => document.removeEventListener("portfolio:preloader-complete", complete);
  }, [waitForPreloader]);

  const stagger = 0.029 / speedReveal;
  const baseDuration = 0.32 / speedSegment;
  const observe = inView && ready && !reduceMotion;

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
          initial="hidden"
          whileInView={observe ? "visible" : undefined}
          animate={reduceMotion ? "instant" : ready && !inView ? "visible" : "hidden"}
          exit={reduceMotion ? undefined : "exit"}
          variants={containerVariants}
          viewport={{ once }}
          className={className ? `${className} motion-reduce:opacity-100!` : "motion-reduce:opacity-100!"}
          onAnimationComplete={onAnimationComplete}
          onAnimationStart={onAnimationStart}
          style={style}
        >
          <span className="sr-only">{children.replace(/\n/g, " ")}</span>
          {children.split("\n").map((line, lineIndex) => (
            <Fragment key={lineIndex}>
              {lineIndex > 0 && <br aria-hidden="true" />}
              {line.split(" ").map((word, wordIndex, words) => (
                <span key={wordIndex} className="inline-block whitespace-nowrap" aria-hidden="true">
                  {Array.from(word, (char, charIndex) => (
                    <motion.span
                      key={charIndex}
                      variants={itemVariants}
                      className={segmentClassName}
                      style={letterSpacing ? { marginRight: letterSpacing } : undefined}
                    >
                      {char}
                    </motion.span>
                  ))}
                  {wordIndex < words.length - 1 && (
                    <motion.span
                      variants={itemVariants}
                      className={segmentClassName}
                    >
                      &nbsp;
                    </motion.span>
                  )}
                </span>
              ))}
            </Fragment>
          ))}
        </MotionTag>
      )}
    </AnimatePresence>
  );
}

export default BlurReveal;
