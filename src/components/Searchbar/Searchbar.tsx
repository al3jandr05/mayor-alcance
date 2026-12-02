"use client";

import { Search } from "lucide-react";
import styles from "./Searchbar.module.css";

export interface SearchbarProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
}

export function Searchbar({ placeholder = "Buscar en todo el sistema...", value, onChange }: SearchbarProps) {
  return (
    <label className={styles.searchbar}>
      <Search className={styles.icon} size={17} strokeWidth={1.8} aria-hidden="true" />
      <input
        type="search"
        className={styles.input}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        aria-label="Buscar en todo el sistema"
      />
    </label>
  );
}
