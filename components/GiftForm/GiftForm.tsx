"use client";

import { useState } from "react";
import { encodePayload, MAX_GIFT_LENGTH, MAX_NAME_LENGTH } from "@/lib/payload";
import styles from "./GiftForm.module.css";

type GiftFormProps = {
  onGenerate: (url: string) => void;
};

export function GiftForm({ onGenerate }: GiftFormProps) {
  const [name, setName] = useState("");
  const [giftA, setGiftA] = useState("");
  const [giftB, setGiftB] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!name.trim() || !giftA.trim() || !giftB.trim()) {
      setError("이름과 선물 두 가지를 모두 입력해주세요");
      return;
    }

    setError("");
    const encoded = encodePayload({
      f: name.trim(),
      a: giftA.trim(),
      b: giftB.trim(),
    });
    const url = `${window.location.origin}/play?d=${encoded}`;
    onGenerate(url);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="name">
          내 이름
        </label>
        <input
          id="name"
          className={styles.input}
          value={name}
          maxLength={MAX_NAME_LENGTH}
          placeholder="예: 민지"
          onChange={(event) => setName(event.target.value)}
        />
        <span className={styles.counter}>
          {name.length}/{MAX_NAME_LENGTH}
        </span>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="giftA">
          안좋은 선물 (A)
        </label>
        <input
          id="giftA"
          className={styles.input}
          value={giftA}
          maxLength={MAX_GIFT_LENGTH}
          placeholder="예: 무 한 개"
          onChange={(event) => setGiftA(event.target.value)}
        />
        <span className={styles.counter}>
          {giftA.length}/{MAX_GIFT_LENGTH}
        </span>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="giftB">
          좋은 선물 (B)
        </label>
        <input
          id="giftB"
          className={styles.input}
          value={giftB}
          maxLength={MAX_GIFT_LENGTH}
          placeholder="예: 에어팟 프로"
          onChange={(event) => setGiftB(event.target.value)}
        />
        <span className={styles.counter}>
          {giftB.length}/{MAX_GIFT_LENGTH}
        </span>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <button type="submit" className={styles.submit}>
        링크 만들기
      </button>
    </form>
  );
}
