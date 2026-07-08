"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Rect = { x: number; y: number; width: number; height: number };
type Position = { x: number; y: number };

const DODGE_RADIUS = 110;
const STEP_DISTANCE = 70;
const MOVE_THROTTLE_MS = 50;
const MAX_DODGE_ATTEMPTS = 4;

// 모바일(터치)에서는 슬금슬금이 아니라 순간적으로 크게 점프하듯 도망가도록 더 큰 스텝 + 짧은 스로틀을 쓴다
const MOBILE_STEP_DISTANCE = 180;
const MOBILE_MOVE_THROTTLE_MS = 20;

type UseEvasionOptions = {
  containerRef: React.RefObject<HTMLElement | null>;
  cardRef: React.RefObject<HTMLElement | null>;
  avoidRef: React.RefObject<HTMLElement | null>;
};

function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function useEvasion({ containerRef, cardRef, avoidRef }: UseEvasionOptions) {
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const positionRef = useRef(position);
  const lastMoveTimeRef = useRef(0);
  const initializedRef = useRef(false);
  const isTouchRef = useRef(false);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  // 실제 터치 입력이 감지되는 기기인지 최초 마운트 시 한 번 확인 (SSR에서는 window가 없으므로 useEffect에서 처리)
  useEffect(() => {
    if (typeof window === "undefined") return;
    isTouchRef.current = window.matchMedia("(pointer: coarse)").matches;
  }, []);

  const getCardSize = useCallback(() => {
    const el = cardRef.current;
    return el
      ? { width: el.offsetWidth, height: el.offsetHeight }
      : { width: 0, height: 0 };
  }, [cardRef]);

  const getContainerSize = useCallback(() => {
    const el = containerRef.current;
    return el
      ? { width: el.clientWidth, height: el.clientHeight }
      : { width: 0, height: 0 };
  }, [containerRef]);

  // 컨테이너/카드 크기가 확정되면 초기 위치(우측 상단 근처)를 한 번만 설정
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const trySetInitialPosition = () => {
      if (initializedRef.current) return;
      const c = getContainerSize();
      const card = getCardSize();
      if (c.width === 0 || card.width === 0) return;

      initializedRef.current = true;
      setPosition({
        x: clamp(c.width - card.width - 16, 0, Math.max(c.width - card.width, 0)),
        y: 16,
      });
    };

    trySetInitialPosition();

    const observer = new ResizeObserver(trySetInitialPosition);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, getCardSize, getContainerSize]);

  // 리사이즈/화면 회전 시 현재 위치를 새 경계 안으로 재고정
  useEffect(() => {
    const onResize = () => {
      const c = getContainerSize();
      const card = getCardSize();
      if (c.width === 0 || card.width === 0) return;
      setPosition((prev) => ({
        x: clamp(prev.x, 0, Math.max(c.width - card.width, 0)),
        y: clamp(prev.y, 0, Math.max(c.height - card.height, 0)),
      }));
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, [getCardSize, getContainerSize]);

  const dodge = useCallback(
    (fromX: number, fromY: number) => {
      const container = getContainerSize();
      const card = getCardSize();
      if (container.width === 0 || card.width === 0) return;

      const current = positionRef.current;
      const centerX = current.x + card.width / 2;
      const centerY = current.y + card.height / 2;

      let dx = centerX - fromX;
      let dy = centerY - fromY;
      if (Math.hypot(dx, dy) < 1) {
        const angle = Math.random() * Math.PI * 2;
        dx = Math.cos(angle);
        dy = Math.sin(angle);
      }

      // getBoundingClientRect 기반으로 계산 — offsetLeft/offsetTop은 CSS transform(A 카드의
      // translateX(-50%) 등)을 반영하지 않아 실제 화면 위치와 어긋난다.
      const avoidEl = avoidRef.current;
      const containerEl = containerRef.current;
      const avoidRect: Rect | null =
        avoidEl && containerEl
          ? (() => {
              const containerBounds = containerEl.getBoundingClientRect();
              const avoidBounds = avoidEl.getBoundingClientRect();
              return {
                x: avoidBounds.left - containerBounds.left,
                y: avoidBounds.top - containerBounds.top,
                width: avoidBounds.width,
                height: avoidBounds.height,
              };
            })()
          : null;

      const maxX = Math.max(container.width - card.width, 0);
      const maxY = Math.max(container.height - card.height, 0);
      const stepDistance = isTouchRef.current ? MOBILE_STEP_DISTANCE : STEP_DISTANCE;

      let candidate: Position = current;
      let angleOffset = 0;

      for (let attempt = 0; attempt < MAX_DODGE_ATTEMPTS; attempt++) {
        const angle = Math.atan2(dy, dx) + angleOffset;
        const nx = clamp(current.x + Math.cos(angle) * stepDistance, 0, maxX);
        const ny = clamp(current.y + Math.sin(angle) * stepDistance, 0, maxY);
        candidate = { x: nx, y: ny };

        const candidateRect: Rect = { ...candidate, width: card.width, height: card.height };
        if (!avoidRect || !rectsOverlap(candidateRect, avoidRect)) break;

        angleOffset = (Math.random() - 0.5) * Math.PI; // 겹치면 ±90도 범위로 랜덤 회전 후 재시도
      }

      setPosition(candidate);
    },
    [avoidRef, containerRef, getCardSize, getContainerSize]
  );

  const handlePointerMove = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current;
      if (!container) return;

      const throttleMs = isTouchRef.current ? MOBILE_MOVE_THROTTLE_MS : MOVE_THROTTLE_MS;
      const now = Date.now();
      if (now - lastMoveTimeRef.current < throttleMs) return;
      lastMoveTimeRef.current = now;

      const rect = container.getBoundingClientRect();
      const pointerX = clientX - rect.left;
      const pointerY = clientY - rect.top;

      const card = getCardSize();
      const current = positionRef.current;
      const centerX = current.x + card.width / 2;
      const centerY = current.y + card.height / 2;
      const distance = Math.hypot(centerX - pointerX, centerY - pointerY);

      if (distance < DODGE_RADIUS) {
        dodge(pointerX, pointerY);
      }
    },
    [containerRef, dodge, getCardSize]
  );

  // 클릭/탭이 실제로 카드에 명중해도 항상 한 번 더 도망가도록 하는 안전장치
  const handleForcedDodge = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      dodge(clientX - rect.left, clientY - rect.top);
    },
    [containerRef, dodge]
  );

  // 컨테이너 영역 전체의 포인터/터치 이동을 감지 (passive: 스크롤 성능 유지)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onPointerMove = (event: PointerEvent) => {
      handlePointerMove(event.clientX, event.clientY);
    };
    const onTouchMove = (event: TouchEvent) => {
      isTouchRef.current = true; // 실제 터치 입력이 감지되면 점프형 도망으로 확정 전환
      const touch = event.touches[0];
      if (touch) handlePointerMove(touch.clientX, touch.clientY);
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("touchmove", onTouchMove, { passive: true });
    container.addEventListener("touchstart", onTouchMove, { passive: true });

    return () => {
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("touchmove", onTouchMove);
      container.removeEventListener("touchstart", onTouchMove);
    };
  }, [containerRef, handlePointerMove]);

  return { position, handleForcedDodge };
}
