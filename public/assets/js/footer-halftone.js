import { initHalftone } from "./halftone-text.js";

const wordmark = document.querySelector(".portfolio-footer__wordmark");
if (wordmark) {
  initHalftone(wordmark, wordmark.querySelector("text"), {
    colors: ["#0e0e0e", "#5a2a18", "#b33517", "#d73f1b", "#f4803a", "#ffa16a"],
  });
}
