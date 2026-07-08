"use client";

import { useRef } from "react";
import { GiftCard } from "../GiftCard/GiftCard";
import { useEvasion } from "@/lib/useEvasion";
import styles from "./EvasiveGiftCard.module.css";

type EvasiveGiftCardProps = {
  label: string;
  containerRef: React.RefObject<HTMLElement | null>;
  avoidRef: React.RefObject<HTMLElement | null>;
};

export function EvasiveGiftCard({ label, containerRef, avoidRef }: EvasiveGiftCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const { position, handleForcedDodge } = useEvasion({ containerRef, cardRef, avoidRef });

  return (
    <GiftCard
      ref={cardRef}
      label={label}
      className={styles.evasive}
      onClick={(event) => {
        // B는 클릭되어도 절대 당첨되지 않고, 그 자리에서 한 번 더 도망간다
        handleForcedDodge(event.clientX, event.clientY);
      }}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
    />
  );
}
