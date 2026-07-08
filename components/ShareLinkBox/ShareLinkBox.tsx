"use client";

import { useState } from "react";
import styles from "./ShareLinkBox.module.css";

type ShareLinkBoxProps = {
  url: string;
};

async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function ShareLinkBox({ url }: ShareLinkBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await copyToClipboard(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 접근이 막힌 환경에서는 조용히 무시하고, 사용자가 링크를 직접 선택해 복사할 수 있다
    }
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>링크가 준비됐어요!</p>
      <div className={styles.linkRow}>
        <span className={styles.link}>{url}</span>
        <button type="button" className={styles.copyButton} onClick={handleCopy}>
          {copied ? "복사됨!" : "링크 복사"}
        </button>
      </div>
      <p className={styles.hint}>친구에게 이 링크를 공유해보세요 🎁</p>
    </div>
  );
}
