"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useCallback, useId, useRef, useState, type ReactNode } from "react";
import { useClickOutside } from "../hooks/useClickOutside";
import type { SelectOption } from "../types";
import styles from "./FilterSelect.module.css";

export interface FilterSelectProps<T extends string> {
  /** Prefijo del chip, ej. "Tipo" → "Tipo: Todos" */
  label?: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  icon?: ReactNode;
  /** Permite personalizar el texto mostrado en el chip. */
  renderValue?: (selected: SelectOption<T> | undefined) => ReactNode;
  ariaLabel?: string;
  align?: "left" | "right";
}

/** Chip de filtro con menú desplegable (estilo "Tipo: Todos ⌄" del Figma). */
export function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  renderValue,
  ariaLabel,
  align = "left",
}: FilterSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, close, open);

  const selected = options.find((o) => o.value === value);

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={clsx(styles.trigger, open && styles.open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel ?? label}
        onClick={() => setOpen((o) => !o)}
      >
        {icon}
        <span className={styles.text}>
          {label && <span className={styles.label}>{label}:</span>}
          <span className={styles.value}>{renderValue ? renderValue(selected) : selected?.label}</span>
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={clsx(styles.chevron, open && styles.chevronOpen)}
        />
      </button>

      {open && (
        <ul id={listId} role="listbox" className={clsx(styles.menu, align === "right" && styles.menuRight)}>
          {options.map((option) => (
            <li key={option.value} role="option" aria-selected={option.value === value}>
              <button
                type="button"
                className={clsx(styles.option, option.value === value && styles.optionActive)}
                onClick={() => {
                  onChange(option.value);
                  close();
                }}
              >
                <span>{option.label}</span>
                {option.description && <span className={styles.description}>{option.description}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
