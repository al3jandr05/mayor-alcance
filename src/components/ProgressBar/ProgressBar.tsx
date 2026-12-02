import clsx from "clsx";
import type { Tone } from "../types";
import styles from "./ProgressBar.module.css";

export interface ProgressBarProps {
  /** 0 – 100 */
  value: number;
  tone: Tone;
  remainderTone?: Tone;
  label?: string;
}

export function ProgressBar({ value, tone, remainderTone, label }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={label}
    >
      {remainderTone ? (
        <div className={styles.segments}>
          <div className={clsx(styles.fill, styles[tone])} style={{ width: `${clamped}%` }} />
          <div className={clsx(styles.fill, styles[remainderTone])} style={{ width: `${100 - clamped}%` }} />
        </div>
      ) : (
        <div className={clsx(styles.fill, styles[tone])} style={{ width: `${clamped}%` }} />
      )}
    </div>
  );
}
