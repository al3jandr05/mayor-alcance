import { Image as ImageIcon } from "lucide-react";
import { loginContent } from "@/data/login";
import styles from "../login.module.css";

export function ImagePanel() {
  return (
    <section className={styles.imagePanel} aria-label="Imagen institucional">
      <div className={styles.placeholderCard}>
        <ImageIcon size={56} strokeWidth={1.5} aria-hidden="true" />
        <p className={styles.placeholderTitle}>{loginContent.panelImagen.titulo}</p>
        <p className={styles.placeholderDesc}>{loginContent.panelImagen.descripcion}</p>
      </div>
    </section>
  );
}
