import "./globals.css";
import type { Viewport } from "next";
import { fontVariables } from "@lib/fonts";
import { ThemeProvider } from "@context/ThemeContext";
import { Providers } from "./providers";
import { ClientHydrationGate } from "./ClientHydrationGate";
import { GoogleTagManager } from "@next/third-parties/google";

export const viewport: Viewport = {
  viewportFit: "cover",
};

// In waitlist mode (main branch), disable signup/login modals UI but keep providers
// so pages that use useSignup/useLogin (e.g. signup, design-system/career-unauth-test) don't throw during prerender.
// In full app mode (dev branch), enable all functionality.
const isWaitlistOnly = process.env.NEXT_PUBLIC_APP_MODE === "production";

/* eslint-disable @typescript-eslint/no-require-imports */
const signupModal = require("@app/features/webapp/components/signupModal");
const loginModal = require("@app/features/webapp/components/loginModal");
const waitlistModal = require("@app/features/webapp/components/waitlistModal");
const SignupProvider = signupModal.SignupProvider;
const SignupRoot = signupModal.SignupRoot;
const SignupUrlHandler = signupModal.SignupUrlHandler;
const LoginProvider = loginModal.LoginProvider;
const LoginRoot = loginModal.LoginRoot;
const LoginUrlHandler = loginModal.LoginUrlHandler;
const WaitlistProvider = waitlistModal.WaitlistProvider;
const WaitlistRoot = waitlistModal.WaitlistRoot;
/* eslint-enable @typescript-eslint/no-require-imports */

export const metadata = {
  title: "Pivotor AI",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning={true}>
      {isWaitlistOnly && gtmId && <GoogleTagManager gtmId={gtmId} />}
      <body
        className="bg-background-primary text-text-primary"
        suppressHydrationWarning={true}
        style={{ minHeight: "100vh", overflow: "visible" }}
      >
        <Providers>
          <ThemeProvider>
            <SignupProvider>
              <LoginProvider>
                <WaitlistProvider>
                  {!isWaitlistOnly && (
                    <>
                      <SignupUrlHandler />
                      <LoginUrlHandler />
                      <SignupRoot />
                      <LoginRoot />
                    </>
                  )}
                  <WaitlistRoot />
                  <main>
                    <ClientHydrationGate>{children}</ClientHydrationGate>
                  </main>
                </WaitlistProvider>
              </LoginProvider>
            </SignupProvider>
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
