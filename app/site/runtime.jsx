"use client";

import { useEffect } from "react";
import { attachPressFeedback, attachServiceHighlight } from "./interactions";
import { attachElasticScroll } from "./elastic-scroll";

export function SiteRuntime({ scripts }) {
  useEffect(attachElasticScroll, []);
  useEffect(attachPressFeedback, []);
  useEffect(attachServiceHighlight, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Lazy images can finish far below the viewport. Sharpen once, on entry.
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.removeAttribute("data-blur-pending");
        if (!reducedMotion.matches) {
          target.animate([{ filter: "blur(12px)" }, { filter: "none" }], {
            duration: 650, easing: "cubic-bezier(.22, 1, .36, 1)",
          });
        }
      }
    });

    function ready(image) {
      image.setAttribute("data-image-ready", "");
      image.toggleAttribute("data-blur-pending", !reducedMotion.matches);
      if (!reducedMotion.matches) observer.observe(image);
    }

    function onLoad({ target }) {
      if (target instanceof HTMLImageElement) ready(target);
    }

    document.addEventListener("load", onLoad, true);
    for (const image of document.images) {
      if (image.complete && image.naturalWidth) ready(image);
    }
    return () => {
      document.removeEventListener("load", onLoad, true);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (document.head.querySelector("[data-site-runtime]")) return;

    // These modules own the DOM effects for a full document. Start them after
    // React hydrates so their mutations cannot invalidate server-rendered HTML.
    const loader = document.querySelector("[data-preloader]");
    const showingSkeleton = loader && getComputedStyle(loader).display !== "none";
    for (const { src, integrity, crossOrigin, data, afterPreloader } of scripts) {
      const script = document.createElement("script");
      script.type = "module";
      script.async = false;
      script.src = src;
      script.setAttribute("data-site-runtime", "");
      if (integrity) script.integrity = integrity;
      if (crossOrigin) script.crossOrigin = crossOrigin;
      if (data) script.setAttribute("data-cf-beacon", data);
      // Shader compilation can block the first frames of the crossfade.
      if (afterPreloader && showingSkeleton) {
        document.addEventListener("portfolio:preloader-complete", () => document.head.append(script), { once: true });
      } else {
        document.head.append(script);
      }
    }
  }, [scripts]);

  return null;
}
