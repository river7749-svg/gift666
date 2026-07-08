"use client";

import { useRef, useState } from "react";
import { GiftCard } from "../GiftCard/GiftCard";
import { EvasiveGiftCard } from "../EvasiveGiftCard/EvasiveGiftCard";
import { CongratsScreen } from "../CongratsScreen/CongratsScreen";
import styles from "./PlayScreen.module.css";

type PlayScreenProps = {
  senderName: string;
  giftA: string;
  giftB: string;
};

export function PlayScreen({ senderName, giftA, giftB }: PlayScreenProps) {
  const [selected, setSelected] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardARef = useRef<HTMLButtonElement>(null);

  if (selected) {
    return <CongratsScreen wonGiftLabel={giftA} />;
  }

  return (
    <div className={styles.wrapper}>
      <p className={styles.prompt}>
        <strong>{senderName}</strong>님이 당신을 위해
        <br />
        선물을 준비했어요! 🎁
      </p>
      <p className={styles.subPrompt}>원하는 선물을 골라보세요</p>

      <div ref={containerRef} className={styles.playArea}>
        <GiftCard
          ref={cardARef}
          label={giftA}
          className={styles.staticCard}
          onClick={() => setSelected(true)}
        />
        <EvasiveGiftCard label={giftB} containerRef={containerRef} avoidRef={cardARef} />
      </div>

      <p className={styles.hint}>손가락으로 선물을 잡아보세요!</p>
    </div>
  );
}
