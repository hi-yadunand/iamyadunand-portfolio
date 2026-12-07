import { MoveRight } from "lucide-react";
import Image from "next/image";
import { useId } from "react";
import styles from "./cinematic-list.module.css";

interface CinematicItem {
  title: string;
  description: string;
  href: string;
  src: string;
  alt: string;
}

interface CinematicListProps {
  items: readonly CinematicItem[];
  labelledBy?: string;
}

export function CinematicList({ items, labelledBy }: CinematicListProps) {
  const listId = useId();

  return (
    <ul className={styles.list} role="list" aria-labelledby={labelledBy}>
      {items.map((item, index) => {
        const titleId = `${listId}-${index}-title`;
        const descriptionId = `${listId}-${index}-description`;

        return (
          <li key={item.href} className={styles.row}>
            <a
              className={styles.link}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
            >
              <span className={styles.media}>
                <span className={styles.artwork}>
                  <Image src={item.src} alt={item.alt} className={styles.image} fill unoptimized />
                </span>
              </span>
              <span className={`label ${styles.index}`} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.copy}>
                <span id={titleId} className={`display ${styles.title}`}>{item.title}</span>
                <span id={descriptionId} className={styles.description}>{item.description}</span>
              </span>
              <span className={styles.action} aria-hidden="true"><MoveRight size={20} /></span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
