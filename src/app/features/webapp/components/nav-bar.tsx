// components/NavigationBar.tsx
"use client";
import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { Logo } from "@components/ui/Logo";
import {
  CareerPathwaysIcon,
  JobMatchesIcon,
  ChatIcon,
  UpdatesIcon,
  type NavIconProps,
} from "@components/ui/NavIcons";
import { getFullNameWithLastInitial } from "@app/lib/utils/name";
import { ChatNotificationPopup } from "@components/ui/ChatNotificationPopup";
import { useChatNotification } from "@context/ChatNotificationContext";
import { useUserProfile } from "@app/lib/hooks/useUserProfile";
import { useAuth } from "@app/lib/hooks/useAuth";

export const NAV_ROUTES = {
  career: "/career",
  matches: "/matches",
  chat: "/chat",
  updates: "/updates",
  profile: "/profile",
} as const;

/* ---- tokens ---- */
const NAV_BG = "var(--color-navy-900)";
const HOVER = "var(--color-teal-100)";
const ACTIVE = "var(--color-background-brand)";
const GRADIENT =
  "linear-gradient(90deg, var(--color-background-brand) 0%, var(--color-teal-700) 50%, var(--color-navy-900) 100%)";

/* ---- nav types/data ---- */
export type ItemKey = "career" | "matches" | "chat" | "updates" | "profile";
const ITEMS: {
  key: ItemKey;
  name: string;
  Icon: (p: NavIconProps) => React.JSX.Element;
}[] = [
  { key: "career", name: "Career Pathway", Icon: CareerPathwaysIcon },
  { key: "matches", name: "Job Matches", Icon: JobMatchesIcon },
  { key: "chat", name: "Chat", Icon: ChatIcon },
  { key: "updates", name: "Job Updates", Icon: UpdatesIcon },
];

function SidebarItem({
  item,
  active,
  expanded,
  onClick,
  isDesktop,
  itemRef,
  notificationCount,
}: {
  item: (typeof ITEMS)[number];
  active: boolean;
  expanded: boolean;
  onClick: () => void;
  isDesktop: boolean;
  itemRef?: React.RefObject<HTMLButtonElement | null>;
  notificationCount?: number;
}) {
  return (
    <button
      ref={itemRef}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={[
        "group/item relative flex w-full items-center gap-3 rounded-xl",
        "px-3 py-2 text-left transition-colors duration-200",
        active ? "text-[var(--active)]" : "text-white",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
      ].join(" ")}
      style={
        {
          ["--hover" as keyof React.CSSProperties]: HOVER,
          ["--active" as keyof React.CSSProperties]: ACTIVE,
        } as React.CSSProperties
      }
      aria-current={active ? "page" : undefined}
    >
      <span
        aria-hidden
        className="absolute -left-2 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full opacity-0 transition-all duration-200"
        style={{ background: GRADIENT }}
      />
      <div className="relative shrink-0">
        <item.Icon
          className={[
            "shrink-0 transition-colors duration-200",
            "group-hover/item:text-[var(--hover)]",
            active ? "text-[var(--active)]" : "text-inherit",
          ].join(" ")}
          style={{
            width: isDesktop ? "32px" : "26.67px",
            height: isDesktop ? "24px" : "20px",
          }}
        />
        {/* Notification red dot */}
        {notificationCount !== undefined && notificationCount > 0 && (
          <div
            className="absolute w-[8px] h-[8px] bg-red-500 rounded-full"
            style={{
              // Bottom edge of dot is 5px from icon's top edge
              // For 8px dot: top = 5px - 8px = -3px
              top: "-9px",
              // Right edge is 2px past icon's right edge
              right: "-6px",
            }}
          />
        )}
      </div>
      <span
        className={[
          "whitespace-nowrap text-base font-medium transition-colors duration-200",
          "text-[16px]",
          expanded ? "opacity-100" : "opacity-0",
          "group-hover/item:text-[var(--hover)]",
          active ? "text-[var(--active)]" : "text-white",
        ].join(" ")}
      >
        {item.name}
      </span>
      {expanded && (
        <span
          aria-hidden
          className={[
            "pointer-events-none absolute left-[42.67px] desktop:left-[48px] right-3 -bottom-0.5 h-[3px] origin-left rounded-full",
            "transition-transform duration-200",
            active ? "scale-x-100" : "scale-x-0 group-hover/item:scale-x-100",
          ].join(" ")}
          style={{ background: GRADIENT }}
        />
      )}
      <style jsx>{`
        button.group\/item:hover > span[aria-hidden]:first-of-type,
        button.group\/item.text-\[var\(--active\)\]
          > span[aria-hidden]:first-of-type {
          opacity: 1;
        }
      `}</style>
    </button>
  );
}

export function NavigationBar() {
  const [expanded, setExpanded] = React.useState(false);
  const [isDesktop, setIsDesktop] = React.useState(false);
  const [chatIconTop, setChatIconTop] = React.useState(0);
  const chatItemRef = React.useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  // Use shared notification state from context
  const { hasNotification, showPopup, dismissPopup, clearNotification } =
    useChatNotification();

  // Get user profile data (profile is source of truth for current logged-in user; user as fallback while loading)
  const { profile } = useUserProfile();
  const { user } = useAuth();

  const displayName = profile?.full_name || user?.full_name || "";
  const nameWithLastInitial = getFullNameWithLastInitial(displayName);
  const profilePictureUrl =
    profile?.profile_picture || user?.profile_picture_url || null;

  React.useEffect(() => {
    const updateBreakpoint = () => {
      // Laptop: 1440px, Desktop: 1920px
      // Breakpoint at >1440px for desktop
      setIsDesktop(window.innerWidth > 1440);
    };
    updateBreakpoint();
    window.addEventListener("resize", updateBreakpoint);
    return () => window.removeEventListener("resize", updateBreakpoint);
  }, []);

  // Update chat icon position when component mounts or updates
  React.useEffect(() => {
    const updateChatIconPosition = () => {
      if (chatItemRef.current) {
        const rect = chatItemRef.current.getBoundingClientRect();
        setChatIconTop(rect.top);
      }
    };
    updateChatIconPosition();
    window.addEventListener("resize", updateChatIconPosition);
    return () => window.removeEventListener("resize", updateChatIconPosition);
  }, []);

  const activeKey: ItemKey =
    (["career", "matches", "chat", "updates", "profile"] as ItemKey[]).find(
      (k) => pathname?.startsWith(NAV_ROUTES[k]),
    ) ?? "career";

  const isProfileActive = pathname?.startsWith(NAV_ROUTES.profile);

  const handleClick = (k: ItemKey) => {
    if (k === "chat") {
      // Navigate to chat page and clear notification (red dot disappears)
      clearNotification();
      router.push(NAV_ROUTES.chat);
      return;
    }
    const href = NAV_ROUTES[k];
    if (!pathname?.startsWith(href)) {
      router.push(href);
    }
  };

  const handleChatNotificationClose = () => {
    // Only dismiss popup, keep red dot
    dismissPopup();
  };

  const handleShowMoreMessages = () => {
    // Navigate to chat page and clear notification completely
    clearNotification();
    router.push(NAV_ROUTES.chat);
  };

  // Responsive widths based on isDesktop
  const collapsedWidth = isDesktop ? 80 : 64;
  const expandedWidth = isDesktop ? 250 : 210;

  return (
    <aside
      role="navigation"
      aria-label="Primary"
      className={[
        "fixed left-0 top-0 z-40 flex flex-col",
        "transition-[width] duration-300",
        "bg-[var(--nav-bg)] rounded-tr-[10px] rounded-br-[10px] px-3",
        "h-screen",
      ].join(" ")}
      style={
        {
          ["--nav-bg" as keyof React.CSSProperties]: NAV_BG,
          width: expanded ? `${expandedWidth}px` : `${collapsedWidth}px`,
        } as React.CSSProperties
      }
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        const el = e.currentTarget;
        if (!el.contains(e.relatedTarget as Node) && !el.matches(":hover"))
          setExpanded(false);
      }}
    >
      {/* Logo - centered in collapsed state, position stays fixed when expanded */}
      {/* Navbar has px-3 (12px), so additional padding needed: laptop (16-12)=4px, desktop (20-12)=8px */}
      <div
        style={{
          paddingTop: isDesktop ? "24px" : "20px",
          paddingBottom: "24px",
          paddingLeft: isDesktop ? "8px" : "4px",
        }}
      >
        <Logo variant="dark" size={isDesktop ? 40 : 32} />
      </div>

      {/* Items */}
      <nav className="flex w-full flex-1 flex-col gap-6 pt-4">
        {ITEMS.map((item) => (
          <SidebarItem
            key={item.key}
            item={item}
            active={activeKey === item.key}
            expanded={expanded}
            onClick={() => handleClick(item.key)}
            isDesktop={isDesktop}
            itemRef={item.key === "chat" ? chatItemRef : undefined}
            notificationCount={
              item.key === "chat" && hasNotification ? 1 : undefined
            }
          />
        ))}
      </nav>

      {/* Avatar - Profile Link */}
      <div className="pb-4">
        <button
          onClick={() => handleClick("profile")}
          className={[
            "group/avatar relative flex items-center gap-3 w-full rounded-xl px-3",
            "transition-all duration-200",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
          ].join(" ")}
          aria-label="Profile"
          aria-current={isProfileActive ? "page" : undefined}
        >
          <div
            className={[
              "relative rounded-full flex items-center justify-center transition-all duration-200 shrink-0 overflow-hidden",
              isProfileActive
                ? "ring-2 ring-[var(--active)]"
                : "ring-1 ring-white/25 group-hover/avatar:ring-[var(--hover)]",
            ].join(" ")}
            style={
              {
                background: profilePictureUrl
                  ? "transparent"
                  : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                width: isDesktop ? "44px" : "32px",
                height: isDesktop ? "44px" : "32px",
                ["--active" as keyof React.CSSProperties]: ACTIVE,
                ["--hover" as keyof React.CSSProperties]: HOVER,
              } as React.CSSProperties
            }
          >
            {profilePictureUrl ? (
              <Image
                src={profilePictureUrl}
                alt={nameWithLastInitial}
                fill
                className="object-cover"
                sizes={isDesktop ? "44px" : "32px"}
              />
            ) : (
              <span
                className={[
                  "transition-colors duration-200 font-medium text-white truncate px-0.5 text-center leading-tight",
                  isProfileActive
                    ? "text-white"
                    : "text-white/90 group-hover/avatar:text-white",
                ].join(" ")}
                style={{
                  fontSize: isDesktop ? "12px" : "10px",
                  maxWidth: "100%",
                }}
              >
                {nameWithLastInitial}
              </span>
            )}
          </div>
          <span
            className={[
              "whitespace-nowrap font-medium transition-all duration-200",
              "text-[16px]",
              expanded ? "opacity-100" : "opacity-0",
              isProfileActive
                ? `text-[${ACTIVE}]`
                : "text-white group-hover/avatar:text-[var(--hover)]",
            ].join(" ")}
            style={
              {
                color: isProfileActive ? ACTIVE : undefined,
                ["--hover" as keyof React.CSSProperties]: HOVER,
              } as React.CSSProperties
            }
          >
            {nameWithLastInitial}
          </span>
        </button>
      </div>

      {/* Chat Notification Popup - positioned outside navbar */}
      {/* Triangle tip should align with chat icon center */}
      {/* Icon center = button top + py-2 (8px) + half icon height (12px desktop / 10px laptop) */}
      {/* Triangle tip in popup is at approximately top-[4px] + 10px (half of 20px SVG) = 14px */}
      {/* Offset = icon center offset - triangle tip position = (20-14)=6px desktop, (18-14)=4px laptop */}
      {showPopup && (
        <div
          className="fixed z-50"
          style={{
            left: `${collapsedWidth + 8}px`,
            top: `${chatIconTop + (isDesktop ? 6 : 4)}px`,
          }}
        >
          <ChatNotificationPopup
            isOpen={showPopup}
            onClose={handleChatNotificationClose}
            unreadCount={0}
            onShowMore={handleShowMoreMessages}
            onNotificationClick={() => {
              clearNotification();
              router.push(NAV_ROUTES.chat);
            }}
          />
        </div>
      )}
    </aside>
  );
}
