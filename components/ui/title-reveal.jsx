"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import styles from "./title-reveal.module.css";

// A title can wrap differently after a font swap or a viewport change.
// Group by layout position, which is unaffected by the reveal transform.
function measureLines(title) {
  const words = [...title.querySelectorAll("[data-title-word]")];
  const tops = words.map(word => word.offsetTop);
  let line = 0;
  words.forEach((word, i) => {
    if (i && tops[i] !== tops[i - 1]) line++;
    word.style.setProperty("--line", line);
  });
  title.style.setProperty("--last-line", line);
}

export function TitleReveal({ as: Tag = "h2", children, className, id, delay = 0, entrance = false, emphasis }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const title = ref.current;
    const observer = new ResizeObserver(() => measureLines(title));
    measureLines(title);
    observer.observe(title);

    // Above-the-fold titles play with the loader. Other titles follow scroll.
    const loader = document.querySelector("[data-preloader]");
    const start = () => title.setAttribute("data-play", "");
    if (entrance) {
      if (!loader || getComputedStyle(loader).display === "none" || getComputedStyle(loader).visibility === "hidden") {
        start();
      } else {
        document.addEventListener("portfolio:preloader-reveal", start, { once: true });
        document.addEventListener("portfolio:preloader-complete", start, { once: true });
        loader.addEventListener("animationstart", start);
      }
    }
    return () => {
      observer.disconnect();
      document.removeEventListener("portfolio:preloader-reveal", start);
      document.removeEventListener("portfolio:preloader-complete", start);
      loader?.removeEventListener("animationstart", start);
    };
  }, [children, entrance]);

  return (
    <Tag ref={ref} id={id} className={className} data-title-reveal={entrance ? "entry" : "scroll"}
      style={delay ? { "--title-delay": delay + "s" } : undefined}>
      {children.split("\n").map((line, index) => (
        <Fragment key={index}>
          {index > 0 && <br />}
          {line.split(" ").map((word, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className={styles.word} data-title-word="">{word === emphasis ? <em>{word}</em> : word}</span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </Tag>
  );
}
