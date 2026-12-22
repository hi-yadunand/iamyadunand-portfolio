"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const GlassLayer = dynamic(() => import("@/components/liquid-glass/glass-layer"), {
  ssr: false,
});

const optics = {
  bendMode: "bezel",
  refraction: 1.25,
  rimShine: 0.42,
  dispersion: 0.14,
  saturation: 1.1,
  shadow: 0,
  dark: { tint: 0.6, tintColor: "#1a1a1a" },
};

export function NavigationGlass() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Keep the CSS glass visible while the loader or incoming menu is moving.
    const start = () => setReady(true);
    const loader = document.querySelector("[data-preloader]");
    if (loader && getComputedStyle(loader).display !== "none") {
      document.addEventListener("portfolio:preloader-complete", start, { once: true });
      return () => document.removeEventListener("portfolio:preloader-complete", start);
    }
    const collapse = document.querySelector("[data-header]")?.getAnimations()
      .find(animation => animation.animationName === "menu-collapse");
    if (collapse) collapse.finished.then(start, start);
    else start();
  }, []);

  return (
    <span className="nav-glass" data-glass-host="" aria-hidden="true">
      {ready && (
        <GlassLayer material="clear" tint={0.5} blur={8} optics={optics} swell={false}
          except="[data-header], #site-menu, [data-preloader]" />
      )}
    </span>
  );
}
