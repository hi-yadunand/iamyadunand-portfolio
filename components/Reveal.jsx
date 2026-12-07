"use client";

import { motion, useReducedMotion } from "motion/react";

export default function Reveal({
  as = "div",
  children,
  delay = 0,
  y = 40,
  className,
  ...props
}) {
  const Element = motion[as];
  const reduceMotion = useReducedMotion();

  return (
    <Element
      {...props}
      className={className}
      data-motion-reveal=""
      initial={reduceMotion ? false : { opacity: 0, y }}
      animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.85, delay, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </Element>
  );
}
