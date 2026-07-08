"use client";

import { useState } from "react";
import { GiftForm } from "@/components/GiftForm/GiftForm";
import { ShareLinkBox } from "@/components/ShareLinkBox/ShareLinkBox";
import styles from "./page.module.css";

export default function Home() {
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>갖고 싶은 선물 있어?</h1>
      <p className={styles.subtitle}>내가 사 줄게! 🎁</p>
      <p className={styles.description}>
        친구에게 줄 선물 두 가지를 입력하고 링크를 공유해보세요.
      </p>

      <GiftForm onGenerate={setShareUrl} />

      {shareUrl && <ShareLinkBox url={shareUrl} />}
    </main>
  );
}
