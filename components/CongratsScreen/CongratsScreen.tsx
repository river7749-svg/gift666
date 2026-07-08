"use client";

import Link from "next/link";
import styles from "./CongratsScreen.module.css";

type CongratsScreenProps = {
  wonGiftLabel: string;
};

export function CongratsScreen({ wonGiftLabel }: CongratsScreenProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.emoji}>🎉</div>
      <h1 className={styles.title}>축하합니다!</h1>
      <p className={styles.result}>
        당신의 선물은 <strong>{wonGiftLabel}</strong> 입니다
      </p>
      <Link href="/" className={styles.cta}>
        나도 친구에게 선물하기
      </Link>
    </div>
  );
}
