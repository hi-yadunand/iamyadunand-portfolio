"use client";

import { useEffect } from "react";
import { attachPressFeedback, attachServiceHighlight } from "./interactions";

export function SiteRuntime({ scripts }) {
  useEffect(attachPressFeedback, []);
  useEffect(attachServiceHighlight, []);

  useEffect(() => {
    // Remove the preview as soon as the full image loads, including cache hits.
    function onLoad({ target }) {
      if (target instanceof HTMLImageElement) target.setAttribute("data-image-ready", "");
    }

    document.addEventListener("load", onLoad, true);
    for (const image of document.images) {
      if (image.complete && image.naturalWidth) image.setAttribute("data-image-ready", "");
    }
    return () => document.removeEventListener("load", onLoad, true);
  }, []);

  useEffect(() => {
    if (document.head.querySelector("[data-site-runtime]")) return;

    // These modules own the DOM effects for a full document. Start them after
    // React hydrates so their mutations cannot invalidate server-rendered HTML.
    const loader = document.querySelector("[data-preloader]");
    const showingSkeleton = loader && getComputedStyle(loader).display !== "none";
    const menuCollapse = document.querySelector('html[data-site-enter="menu"] [data-header]')
      ?.getAnimations().find(animation => animation.animationName === "menu-collapse");
    for (const { src, integrity, crossOrigin, data, afterPreloader } of scripts) {
      const script = document.createElement("script");
      script.type = "module";
      script.async = false;
      script.src = src;
      script.setAttribute("data-site-runtime", "");
      if (integrity) script.integrity = integrity;
      if (crossOrigin) script.crossOrigin = crossOrigin;
      if (data) script.setAttribute("data-cf-beacon", data);
      // Keep shader compilation out of the loader and menu transitions.
      const start = () => document.head.append(script);
      if (afterPreloader && showingSkeleton) {
        document.addEventListener("portfolio:preloader-complete", start, { once: true });
      } else if (afterPreloader && menuCollapse) {
        menuCollapse.finished.then(start, start);
      } else {
        start();
      }
    }
  }, [scripts]);

  return null;
}
