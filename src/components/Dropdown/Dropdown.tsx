"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";
import { useClickOutside } from "../hooks/useClickOutside";
import type { SelectOption } from "../types";
import styles from "./Dropdown.module.css";

export interface DropdownProps<T extends string> {
  label?: string;
  placeholder?: string;
  value: T | "";
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  required?: boolean;
  error?: string;
  hint?: string;
  variant?: "default" | "filled";
}

/** Selector de formulario (campo completo con etiqueta). */
export function Dropdown<T extends string>({
  label,
  placeholder = "Seleccionar",
  value,
  options,
  onChange,
  required,
  error,
  hint,
  variant = "filled",
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, close, open);

  const selected = options.find((o) => o.value === value);

  return (
    <div className={styles.field} ref={rootRef}>
      {label && (
        <span id={`${id}-label`} className={styles.label}>
          {label}
          {required && " *"}
        </span>
      )}
      <div className={styles.wrapper}>
        <button
          type="button"
          className={clsx(styles.trigger, styles[variant], open && styles.open, error && styles.hasError)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={label ? `${id}-label` : undefined}
          onClick={() => setOpen((o) => !o)}
        >
          <span className={clsx(styles.value, !selected && styles.placeholder)}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={clsx(styles.chevron, open && styles.chevronOpen)}
          />
        </button>
        {open && (
          <ul role="listbox" className={styles.menu} aria-labelledby={label ? `${id}-label` : undefined}>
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
      {(error || hint) && <p className={error ? styles.error : styles.hint}>{error ?? hint}</p>}
    </div>
  );
}
