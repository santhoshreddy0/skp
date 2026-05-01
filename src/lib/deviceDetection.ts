import { userAgent } from "next/server";

export type DeviceType = string;

/**
 * Detects device type from request headers
 * Uses Next.js built-in userAgent() helper for production-grade detection
 *
 * @param headersList - Next.js headers object from headers() function
 * @returns Device type string: 'mobile', 'tablet', 'console', 'smarttv', 'wearable', 'embedded', or 'desktop' (if undefined)
 * @example
 * ```tsx
 * import { getDeviceType } from '@/lib/deviceDetection';
 * import { headers } from 'next/headers';
 *
 * export default function Page() {
 *   const deviceType = getDeviceType(headers());
 *   // deviceType is the actual device type detected
 * }
 * ```
 */
export function getDeviceType(
  headersList: Parameters<typeof userAgent>[0]["headers"],
): DeviceType {
  const { device } = userAgent({ headers: headersList });

  // Return the actual device type, or 'desktop' if undefined
  return device.type || "desktop";
}
