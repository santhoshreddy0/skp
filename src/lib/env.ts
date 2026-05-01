import { z } from "zod";
export const env = z
  .object({
    NEXT_PUBLIC_API_BASE: z.string().url().optional(),
    NODE_ENV: z.string().optional(),
    NEXT_PUBLIC_GTM_ID: z.string().optional(),
  })
  .parse({
    NEXT_PUBLIC_API_BASE: process.env.NEXT_PUBLIC_API_BASE,
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_GTM_ID: process.env.NEXT_PUBLIC_GTM_ID,
  });
export const isMock = !env.NEXT_PUBLIC_API_BASE;
