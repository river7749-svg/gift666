"use client";

import { forwardRef } from "react";
import styles from "./GiftCard.module.css";

type GiftCardProps = {
  label: string;
  emoji?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  style?: React.CSSProperties;
};

export const GiftCard = forwardRef<HTMLButtonElement, GiftCardProps>(function GiftCard(
  { label, emoji = "🎁", onClick, className, style },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      className={`${styles.card} ${className ?? ""}`}
      style={style}
      onClick={onClick}
    >
      <span className={styles.emoji}>{emoji}</span>
      <span className={styles.label}>{label}</span>
    </button>
  );
});
