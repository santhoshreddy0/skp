"use client";

import { ChatNotificationProvider } from "@context/ChatNotificationContext";

export default function DesignSystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ChatNotificationProvider>{children}</ChatNotificationProvider>;
}
