export type GiftPayload = {
  f: string; // 보낸 사람 이름
  a: string; // 안좋은 선물 (당첨 가능)
  b: string; // 좋은 선물 (도망감)
};

export const MAX_NAME_LENGTH = 10;
export const MAX_GIFT_LENGTH = 40;

function isValidField(value: unknown, maxLength: number): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

function toBase64Url(input: string): string {
  const base64 = Buffer.from(input, "utf-8").toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return Buffer.from(padded, "base64").toString("utf-8");
}

export function encodePayload(payload: GiftPayload): string {
  return toBase64Url(JSON.stringify(payload));
}

export function decodePayload(raw: string | null): GiftPayload | null {
  if (!raw) return null;

  try {
    const json = fromBase64Url(raw);
    const parsed = JSON.parse(json);

    if (
      isValidField(parsed.f, MAX_NAME_LENGTH) &&
      isValidField(parsed.a, MAX_GIFT_LENGTH) &&
      isValidField(parsed.b, MAX_GIFT_LENGTH)
    ) {
      return { f: parsed.f, a: parsed.a, b: parsed.b };
    }

    return null;
  } catch {
    return null;
  }
}
