import { initHalftone } from "./halftone-text.js";

const footer = document.querySelector("[data-profile-footer]");
const wordmark = footer?.querySelector(".portfolio-footer__talk-link");

if (wordmark) {
  initHalftone(wordmark, wordmark.querySelector(".portfolio-footer__talk-text"), {
    colors: ["#000000", "#361007", "#6c200e", "#a22f14", "#d73f1b", "#e9762b"],
    fitWidth: true,
  });
}
