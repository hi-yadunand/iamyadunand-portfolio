import { initHalftone } from "./halftone-text.js";

const wordmark = document.querySelector(".portfolio-footer__wordmark");
if (wordmark && matchMedia("(hover: hover)").matches) {
  initHalftone(wordmark, wordmark.querySelector("text"), {
    colors: ["#f2f2f2", "#ffe5d6", "#ffc8a6", "#ffa16a", "#ff8046", "#ff6027"],
    fitWidth: true,
  });
}
