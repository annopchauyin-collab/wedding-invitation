import generatePayload from "promptpay-qr";
import QRCode from "qrcode";

/**
 * Normalizes a Thai PromptPay target (phone number 10 digits or National ID/Tax ID 13 digits).
 */
export function normalizePromptPayId(raw: string): string {
  return raw.replace(/[^0-9]/g, "");
}

/**
 * Generates an official EMVCo Thai PromptPay QR payload string.
 */
export function buildPromptPayPayload(promptPayId: string, amount?: number): string {
  const digits = normalizePromptPayId(promptPayId);
  if (digits.length < 10) {
    return "";
  }
  return generatePayload(digits, amount && amount > 0 ? { amount } : undefined);
}

/**
 * Renders a theme-colored QR code Data URL (PNG) that maintains high contrast for reliable scanning.
 */
export async function generatePromptPayQrDataUrl(
  promptPayId: string,
  options?: { darkColor?: string; lightColor?: string; width?: number }
): Promise<string | null> {
  const payload = buildPromptPayPayload(promptPayId);
  if (!payload) return null;

  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "H", // High EC so center monogram badge remains scannable!
    margin: 2,
    width: options?.width ?? 420,
    color: {
      dark: options?.darkColor ?? "#263328",
      light: options?.lightColor ?? "#FFFFFF",
    },
  });
}
