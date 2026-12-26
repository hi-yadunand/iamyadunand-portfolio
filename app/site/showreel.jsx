"use client";

import { useEffect, useRef } from "react";
import { media } from "./media";

const POSTER = media("/images/projects/showreel-work.webp");
// Phones get a portrait (4:5) cut of the reel and a matching poster.
const MOBILE_POSTER = media("/images/projects/showreel-work-mobile.webp");
const MOBILE_QUERY = "(max-width: 767px)";
// Both cuts open on a title card of the old hero; the project work starts here.
const START = 5;

const clamp = value => Math.min(1, Math.max(0, value));
const easeOut = value => 1 - (1 - clamp(value)) ** 2;

/**
 * A looping showreel that plays whenever it is on screen. It starts as a small
 * window in the hero and opens to the full screen as the pinned hero scrolls.
 */
export function Showreel() {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    if (matchMedia(MOBILE_QUERY).matches) video.poster = MOBILE_POSTER;

    // Loop over the project work only, wrapping just before the native loop would.
    const keepInRange = () => {
      if (video.currentTime < START - 0.1 || video.duration - video.currentTime < 0.3) video.currentTime = START;
    };

    const updatePlayback = () => {
      if (visible && !document.hidden && !reduced.matches) video.play().catch(() => {});
      else video.pause();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.01;
      updatePlayback();
    }, { threshold: 0.01 });
    observer.observe(video);
    if (video.readyState >= 1) keepInRange();
    video.addEventListener("loadedmetadata", keepInRange);
    video.addEventListener("timeupdate", keepInRange);
    // Browsers that refuse autoplay (iOS Low Power Mode) allow it after a tap.
    document.addEventListener("pointerup", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
    reduced.addEventListener("change", updatePlayback);

    // Scroll through the pinned hero opens the window, moves the two lines of
    // text apart, and brings the site header in once the reel fills the screen.
    const hero = video.closest("[data-helix-hero]");
    let frame = 0;
    const open = () => {
      frame = 0;
      const { top, height } = hero.getBoundingClientRect();
      const distance = height - window.innerHeight;
      const progress = distance > 1 ? clamp(-top / distance) : 0;
      const set = (name, value) => hero.style.setProperty(name, value.toFixed(4));
      set("--hero-open", (1 - Math.cos(Math.PI * progress)) / 2); // sine in-out
      set("--hero-text", easeOut(progress / 0.6));
      set("--hero-arrow", easeOut((progress - 0.1) / 0.6));
      document.documentElement.toggleAttribute("data-hero-covering", distance > 1 && -top < distance - 1);
    };
    const requestOpen = () => { frame ||= requestAnimationFrame(open); };
    open();
    window.addEventListener("scroll", requestOpen, { passive: true });
    window.addEventListener("resize", requestOpen);

    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.removeAttribute("data-hero-covering");
      window.removeEventListener("scroll", requestOpen);
      window.removeEventListener("resize", requestOpen);
      observer.disconnect();
      video.removeEventListener("loadedmetadata", keepInRange);
      video.removeEventListener("timeupdate", keepInRange);
      document.removeEventListener("pointerup", updatePlayback);
      document.removeEventListener("visibilitychange", updatePlayback);
      reduced.removeEventListener("change", updatePlayback);
      video.pause();
    };
  }, []);

  return (
    <video ref={videoRef} className="helix-hero__reel" data-showreel="" aria-label="Yadunand Pavithran’s project showreel"
      muted loop playsInline disablePictureInPicture disableRemotePlayback preload="metadata" poster={POSTER}
      width="1920" height="1080">
      <source src={media("/videos/yadunand-showreel-mobile.mp4")} type="video/mp4" media={MOBILE_QUERY} />
      <source src={media("/videos/yadunand-showreel.mp4")} type="video/mp4" />
    </video>
  );
}
