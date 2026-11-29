"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import type { SpringOptions, Transition, Variant } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./cursor.module.css";

type CursorProps = {
  children: ReactNode | ((target: Element) => ReactNode);
  className?: string;
  springConfig?: SpringOptions;
  attachToParent?: boolean;
  targetSelector?: string;
  transition?: Transition;
  variants?: Record<"initial" | "animate" | "exit", Variant>;
  onPositionChange?: (x: number, y: number) => void;
};

export function Cursor({
  children,
  className,
  springConfig,
  attachToParent,
  targetSelector,
  transition,
  variants,
  onPositionChange,
}: CursorProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const [target, setTarget] = useState<Element | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);
  const cursorX = springConfig ? springX : x;
  const cursorY = springConfig ? springY : y;
  const position = { x: cursorX, y: cursorY, "--cursor-x": cursorX, "--cursor-y": cursorY };

  useEffect(() => {
    setPortal(document.body);
    const parent = anchor.current?.parentElement;
    const media = window.matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    let activeTarget: Element | null = null;
    let pointer: { x: number; y: number } | null = null;

    function getTarget(element: Element | null) {
      if (!element) return null;
      if (targetSelector) return element.closest(targetSelector);
      if (attachToParent) return parent?.contains(element) ? parent : null;
      return document.body;
    }

    function showOn(target: Element | null) {
      if (target === activeTarget) return;
      if (target && pointer && !activeTarget) {
        x.jump(pointer.x);
        y.jump(pointer.y);
        springX.jump(pointer.x);
        springY.jump(pointer.y);
      }
      activeTarget?.classList.remove(styles.hideNative);
      target?.classList.add(styles.hideNative);
      activeTarget = target;
      setTarget(target);
    }

    function clearPointer() {
      pointer = null;
      showOn(null);
    }

    window.addEventListener("pointermove", event => {
      if (!media.matches || event.pointerType !== "mouse") {
        clearPointer();
        return;
      }
      pointer = { x: event.clientX, y: event.clientY };
      showOn(getTarget(event.target instanceof Element ? event.target : null));
      if (activeTarget) {
        x.set(pointer.x);
        y.set(pointer.y);
      }
      onPositionChange?.(pointer.x, pointer.y);
    }, options);

    // Smooth scrolling can move a card under a stationary pointer.
    window.addEventListener("scroll", () => {
      if (pointer) showOn(getTarget(document.elementFromPoint(pointer.x, pointer.y)));
    }, options);
    document.documentElement.addEventListener("pointerleave", clearPointer, options);
    document.addEventListener("visibilitychange", clearPointer, options);
    window.addEventListener("blur", clearPointer, options);
    window.addEventListener("pagehide", clearPointer, options);
    window.addEventListener("keydown", event => {
      if (event.key === "Tab" || event.key === "Escape") clearPointer();
    }, options);
    media.addEventListener("change", clearPointer, options);

    return () => {
      controller.abort();
      clearPointer();
    };
  }, [attachToParent, targetSelector, onPositionChange, x, y, springX, springY]);

  return (
    <>
      {attachToParent && <span ref={anchor} hidden />}
      {portal && createPortal(
        <div className={styles.viewport} aria-hidden="true">
          <AnimatePresence>
            {target && (
              <motion.div
                className={className ? `${styles.cursor} ${className}` : styles.cursor}
                style={position}
              >
                <motion.div
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={variants}
                  transition={transition}
                >
                  {typeof children === "function" ? children(target) : children}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>,
        portal,
      )}
    </>
  );
}
