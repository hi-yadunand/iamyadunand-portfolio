const footer = document.querySelector("[data-profile-footer]");
const backdrop = document.querySelector("[data-footer-backdrop]");

if (backdrop && "ResizeObserver" in window) {
  // The contact form can grow after load, including when the message field is resized.
  new ResizeObserver(() => {
    backdrop.style.setProperty("--backdrop-height", `${backdrop.offsetHeight}px`);
  }).observe(backdrop, { box: "border-box" });
}

const video = footer?.querySelector("[data-profile-video]");
if (video) {
  // Metadata keeps the existing opening frame. Fetch the complete clip before
  // the footer enters view, or immediately when a visitor interacts with it.
  let warmObserver;
  const warmVideo = () => {
    video.preload = "auto";
    warmObserver?.disconnect();
  };
  if ("IntersectionObserver" in window) {
    warmObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) warmVideo();
    }, { rootMargin: "1600px 0px" });
    warmObserver.observe(footer);
  } else {
    warmVideo();
  }
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) warmObserver?.disconnect();
  });
  const triggers = footer.querySelectorAll("[data-profile-video-trigger], [data-profile-video]");
  const hovered = new Set();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const reverseSpeed = 1.25;
  let focused = null;
  let reverseFrame = null;

  const cancelReverse = () => {
    if (reverseFrame === null) return;
    cancelAnimationFrame(reverseFrame);
    reverseFrame = null;
  };

  // Browsers do not consistently support negative video playback rates.
  // Seek backward from the current frame, stopping on the opening frame.
  const playReverse = () => {
    video.pause();
    if (reverseFrame !== null || !video.readyState || video.currentTime <= 0) return;

    let reverseTime = video.currentTime;
    let lastTimestamp = null;
    const step = (timestamp) => {
      if (lastTimestamp !== null) {
        reverseTime = Math.max(0, reverseTime - ((timestamp - lastTimestamp) / 1000) * reverseSpeed);
      }
      lastTimestamp = timestamp;

      // Let the decoder finish each seek before requesting another frame.
      if (!video.seeking) {
        video.currentTime = reverseTime;
        if (reverseTime === 0) {
          reverseFrame = null;
          return;
        }
      }
      reverseFrame = requestAnimationFrame(step);
    };
    reverseFrame = requestAnimationFrame(step);
  };

  // Keep the profile free of native control overlays on every screen size.
  video.controls = false;
  video.muted = true;
  video.loop = false;
  video.autoplay = false;
  video.removeAttribute("loop");
  video.removeAttribute("autoplay");

  const updatePlayback = () => {
    if (document.hidden || motion.matches) {
      cancelReverse();
      video.pause();
    } else if (hovered.size || focused) {
      warmVideo();
      cancelReverse();
      // Hold on the final frame while hovered instead of starting again.
      if (!video.ended) {
        video.play().catch(() => {
          // Keep the still frame if the browser blocks playback.
        });
      }
    } else {
      playReverse();
    }
  };

  for (const trigger of triggers) {
    trigger.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovered.add(trigger);
      updatePlayback();
    });
    trigger.addEventListener("pointerleave", () => {
      hovered.delete(trigger);
      updatePlayback();
    });
    trigger.addEventListener("pointercancel", () => {
      hovered.delete(trigger);
      updatePlayback();
    });
    trigger.addEventListener("focus", () => {
      focused = trigger.matches(":focus-visible") ? trigger : null;
      updatePlayback();
    });
    trigger.addEventListener("pointerdown", () => {
      // A mouse click must not keep playback active after the pointer leaves.
      focused = null;
      updatePlayback();
    });
    trigger.addEventListener("blur", () => {
      focused = null;
      updatePlayback();
    });
  }

  document.addEventListener("visibilitychange", updatePlayback);
  motion.addEventListener("change", updatePlayback);
}
