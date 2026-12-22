import { initHalftone } from "./halftone-text.js";

const footer = document.querySelector("[data-profile-footer]");
const wordmark = footer?.querySelector(".portfolio-footer__talk-link");

if (wordmark) {
  initHalftone(wordmark, wordmark.querySelector(".portfolio-footer__talk-text"), {
    colors: ["#fff4e6", "#ffe9cf", "#ffdab0", "#ffcb92", "#ffbe75", "#ffae56"],
    fitWidth: true,
  });
  addGrain();
}

function grainTile(alpha) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 96;
  const grain = tile.getContext("2d");
  if (!grain) return null;
  const pixels = grain.createImageData(tile.width, tile.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const value = Math.random() < 0.5 ? 0 : 255;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
    pixels.data[i + 3] = Math.round(Math.random() * 255 * alpha);
  }
  grain.putImageData(pixels, 0, 0);
  return `url("${tile.toDataURL("image/webp", 1)}")`;
}

function addGrain() {
  const grain = grainTile(1);
  if (!grain) return;
  footer.style.setProperty("--footer-grain", grain);
}
