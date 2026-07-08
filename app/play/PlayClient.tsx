"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { decodePayload } from "@/lib/payload";
import { PlayScreen } from "@/components/PlayScreen/PlayScreen";

export function PlayClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const payload = decodePayload(searchParams.get("d"));

  useEffect(() => {
    if (!payload) {
      router.replace("/");
    }
  }, [payload, router]);

  if (!payload) return null;

  return <PlayScreen senderName={payload.f} giftA={payload.a} giftB={payload.b} />;
}
