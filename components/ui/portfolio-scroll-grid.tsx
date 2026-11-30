import type { ReactNode } from "react";
import styles from "./portfolio-scroll-grid.module.css";

export interface PortfolioScrollGridImage {
  src: string;
  alt: string;
}

export interface PortfolioScrollGridProps<Image extends PortfolioScrollGridImage = PortfolioScrollGridImage> {
  title: ReactNode;
  images: Image[];
  rows?: number;
  className?: string;
  id?: string;
  titleId?: string;
  renderImage?: (image: Image, primary: boolean) => ReactNode;
}

const CENTER = 2;
// Give the inner side columns the primary copies. The center starts lower
// and the outer columns extend past the edge of the composition.
const columns = [1, 3, CENTER, 0, 4];

export function PortfolioScrollGrid<Image extends PortfolioScrollGridImage>({
  title,
  images,
  rows = 8,
  className,
  id,
  titleId,
  renderImage,
}: PortfolioScrollGridProps<Image>) {
  if (!images.length) return null;

  function renderTile(image: Image, primary: boolean) {
    if (renderImage) return renderImage(image, primary);

    return (
      <img
        src={image.src}
        alt={primary ? image.alt : ""}
        loading="lazy"
        decoding="async"
        className={styles.image}
      />
    );
  }

  const seen = new Set<number>();
  const imageOffsets = [0, 3, 10, 3 + Math.ceil(images.length / 2), 12];

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      data-portfolio-scroll-grid=""
      className={`bg-background text-foreground ${styles.section}${className ? ` ${className}` : ""}`}
    >
      <div className={styles.titleLayer}>
        <div className={styles.titlePin}>
          <h2 id={titleId} className={styles.title}>{title}</h2>
        </div>
      </div>

      <div className={styles.track}>
        {columns.map(column => (
          <div
            key={column}
            className={styles.column}
            data-scroll-grid-column={column}
            data-center={column === CENTER || undefined}
            data-offset={column % 2 === 1 || undefined}
            style={{ order: column }}
          >
            {Array.from({ length: rows }, (_, row) => {
              const index = (row + imageOffsets[column]) % images.length;
              const primary = !seen.has(index);
              seen.add(index);

              return (
                <div key={row} className={styles.cell} aria-hidden={primary ? undefined : true}>
                  <div className={styles.tile}>{renderTile(images[index], primary)}</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <ul className={styles.staticGrid} role="list">
        {images.map((image, index) => (
          <li key={`${image.src}-${index}`}>{renderTile(image, true)}</li>
        ))}
      </ul>
    </section>
  );
}
