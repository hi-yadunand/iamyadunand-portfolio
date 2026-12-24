import { media } from "./media";

export function Preloader() {
  return (
    <div data-preloader="" aria-hidden="true">
      <div className="preloader__stack">
        <div data-preloader-card="" className="preloader__card">
          <img className="preloader__image" src={media("/images/mockups/preloader/karuvin.webp")} alt="" width="720" height="540" loading="eager" decoding="async" />
        </div>
        <div data-preloader-card="" className="preloader__card">
          <img className="preloader__image" src={media("/images/mockups/preloader/lobiatek.webp")} alt="" width="720" height="540" loading="eager" decoding="async" />
        </div>
        <div data-preloader-card="" className="preloader__card">
          <img className="preloader__image" src={media("/images/mockups/preloader/zappo.webp")} alt="" width="720" height="540" loading="eager" decoding="async" />
        </div>
        <div data-preloader-card="" className="preloader__card">
          <img className="preloader__image" src={media("/images/mockups/preloader/spakgen.webp")} alt="" width="720" height="540" loading="eager" decoding="async" />
        </div>
      </div>
      <p data-preloader-count="" className="preloader__count">0%</p>
    </div>
  );
}
