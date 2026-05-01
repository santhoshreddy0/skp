"use client";

import * as React from "react";

// Types
interface ChatNotification {
  id: string;
  senderName: string;
  senderAvatar?: string;
  message: string;
  time: string;
  isUnread?: boolean;
}

interface ChatNotificationPopupProps {
  isOpen: boolean;
  onClose: () => void;
  notifications?: ChatNotification[];
  unreadCount?: number;
  onShowMore?: () => void;
  onNotificationClick?: (notification: ChatNotification) => void;
}

// Arrow Right Icon
const ArrowRightIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M5 12H19M19 12L12 5M19 12L12 19"
      stroke="#001A32"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Mock data for demonstration
const mockNotifications: ChatNotification[] = [
  {
    id: "1",
    senderName: "Kayla Webb",
    senderAvatar: "/Hiring_Manager_Kayala.png",
    message:
      "New job proposal from Kayla: $1,766/week child and adolescent Role from Kayala Webb, Sutter Health Care Child Psych NP outreach.",
    time: "1 min ago",
    isUnread: true,
  },
];

export function ChatNotificationPopup({
  isOpen,
  onClose,
  notifications = mockNotifications,
  unreadCount = 0,
  onShowMore,
  onNotificationClick,
}: ChatNotificationPopupProps) {
  const popupRef = React.useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = React.useState(false);
  const [isAnimating, setIsAnimating] = React.useState(false);

  // Handle enter/exit animations
  React.useEffect(() => {
    if (isOpen) {
      // Mount and trigger enter animation
      setIsVisible(true);
      // Small delay to ensure DOM is ready for animation
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
    } else if (isVisible) {
      // Trigger exit animation
      setIsAnimating(false);
      // Wait for animation to complete before unmounting
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 300); // Match transition duration
      return () => clearTimeout(timer);
    }
  }, [isOpen, isVisible]);

  // Handle click outside to close
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen && isAnimating) {
      // Delay to prevent immediate close on the same click
      setTimeout(() => {
        document.addEventListener("mousedown", handleClickOutside);
      }, 0);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, isAnimating, onClose]);

  // Handle ESC key to close
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isVisible) return null;

  const displayedNotification = notifications[0];

  return (
    <div
      ref={popupRef}
      className={`drop-shadow-[1px_1px_8px_rgba(191,191,191,0.5)] transition-all duration-300 ease-out ${
        isAnimating ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
      }`}
    >
      {/* Triangle pointer pointing to chat icon */}
      <svg
        className="absolute left-[-8px] top-[4px] -rotate-90"
        width="20"
        height="20"
        viewBox="0 0 18 16"
        fill="none"
      >
        <path
          d="M9 0C9 0 0 14 0 14C0 15.1 0.9 16 2 16H16C17.1 16 18 15.1 18 14L9 0Z"
          fill="white"
        />
      </svg>
      {/* Main popup container */}
      <div className="relative w-[360px] bg-white rounded-[10px] pl-[36px] pr-[24px] py-[20px] flex flex-col gap-[23px]">
        {/* Title */}
        <h3 className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[16px] text-[#001A32] leading-normal">
          Chat Notification
        </h3>

        {/* Notification Item */}
        {displayedNotification && (
          <div
            className="flex gap-[12px] items-start cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => onNotificationClick?.(displayedNotification)}
          >
            {/* Avatar with notification dot */}
            <div className="relative flex-shrink-0">
              {/* Avatar */}
              <div className="w-[54px] h-[54px] rounded-full bg-gradient-to-br from-[#8C72FF] to-[#46E9D9] flex items-center justify-center text-white font-bold text-lg overflow-hidden">
                {displayedNotification.senderAvatar ? (
                  <img
                    src={displayedNotification.senderAvatar}
                    alt={displayedNotification.senderName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  displayedNotification.senderName.charAt(0)
                )}
              </div>
              {/* Notification dot */}
              {displayedNotification.isUnread && (
                <div className="absolute top-[4px] right-[5px] w-[10px] h-[10px] bg-[#46E9D9] rounded-full border-2 border-white" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col gap-[8px] min-w-0">
              {/* Header: Name and Time */}
              <div className="flex items-start justify-between">
                <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[14px] text-[#001A32] leading-normal">
                  {displayedNotification.senderName}
                </span>
                <span className="font-[family-name:var(--font-be-vietnam-pro)] font-normal text-[12px] text-[#6E6E6E] leading-normal whitespace-nowrap">
                  {displayedNotification.time}
                </span>
              </div>

              {/* Message preview */}
              <p className="font-[family-name:var(--font-be-vietnam-pro)] font-normal text-[12px] text-[#6E6E6E] leading-normal line-clamp-2 overflow-hidden">
                {displayedNotification.message}
              </p>
            </div>
          </div>
        )}

        {/* Show more link */}
        {unreadCount > 0 && (
          <button
            className="flex items-center gap-[4px] group"
            onClick={onShowMore}
          >
            <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[14px] text-[#001A32] leading-normal underline underline-offset-2 group-hover:text-[#8C72FF] transition-colors">
              Show {unreadCount} more unread messages
            </span>
            <ArrowRightIcon />
          </button>
        )}
      </div>
    </div>
  );
}

export default ChatNotificationPopup;
