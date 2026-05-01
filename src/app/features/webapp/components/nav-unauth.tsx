// // components/NavigationBar.tsx
// "use client";
// import * as React from "react";
// import { usePathname, useRouter } from "next/navigation";
// import { useLogin } from "./loginModal";

// export const NAV_ROUTES = {
//   career: "/career",
//   matches: "/matches",
//   chat: "/chat",
//   updates: "/updates",
//   profile: "/profile",
// } as const;

// /** 🔐 TEMP: flip to true when you have real auth */
// const SIGNED_IN = false;

// /* ---- tokens ---- */
// const NAV_BG = "#001A32";
// const HOVER = "#A5DFDA";
// const ACTIVE = "#46E9D9";
// const DISABLED = "rgba(255,255,255,0.35)";
// const GRADIENT =
//   "linear-gradient(90deg, #46E9D9 0%, #3D989A 50%, #001A32 100%)";

// /* ---- icons (currentColor) ---- */
// type SVGProps = React.SVGProps<SVGSVGElement>;
// function CareerPathwaysIcon(props: SVGProps) {
//   /* ...unchanged... */ return (
//     <svg width="32" height="24" viewBox="0 0 32 24" fill="none" {...props}>
//       <circle cx="29" cy="3" r="2.25" stroke="currentColor" strokeWidth="1.5" />
//       <circle
//         cx="29"
//         cy="15"
//         r="2.25"
//         fill="currentColor"
//         stroke="currentColor"
//         strokeWidth="1.5"
//       />
//       <circle
//         cx="3"
//         cy="9"
//         r="2.25"
//         fill="currentColor"
//         stroke="currentColor"
//         strokeWidth="1.5"
//       />
//       <path
//         d="M24.5 17C16.844 18.914 14.683 19.454 7.5 21.25"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//       />
//       <path
//         d="M3 18.75A2.25 2.25 0 1 0 3 23.25A2.25 2.25 0 0 0 3 18.75Z"
//         fill="currentColor"
//         stroke="currentColor"
//         strokeWidth="1.5"
//       />
//       <path
//         d="M24.6108 2.79321L7.20886 6.86602"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//       />
//       <path
//         d="M24.5 13L12.6713 10.2168C11.3863 9.91443 11.3863 8.08557 12.6713 7.78323L24.5 5"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//       />
//       <path
//         d="M7.5 11L18.9889 13.7852C20.2629 14.094 20.2629 15.906 18.9889 16.2148L7.5 19"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//       />
//     </svg>
//   );
// }
// function JobMatchesIcon(props: SVGProps) {
//   return (
//     <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
//       <circle
//         cx="21.75"
//         cy="10.5"
//         r="9.5"
//         stroke="currentColor"
//         strokeWidth="2"
//       />
//       <path
//         d="M13.9326 3.49121C18.1757 4.83924 21.25 8.81051 21.25 13.5C21.25 16.1937 20.234 18.6491 18.5664 20.5078C14.3239 19.1594 11.25 15.1891 11.25 10.5C11.25 7.80625 12.265 5.34997 13.9326 3.49121Z"
//         fill="currentColor"
//       />
//       <path
//         d="M11.7148 3.0459C11.397 3.01694 11.0753 3 10.75 3C4.95101 3 0.25 7.70101 0.25 13.5C0.25 19.299 4.95101 24 10.75 24C13.0414 24 15.1595 23.2633 16.8857 22.0176M10.5205 5.00488C5.9322 5.12653 2.25 8.88234 2.25 13.5C2.25 18.1944 6.05558 22 10.75 22C12.2449 22 13.6487 21.6122 14.8691 20.9346"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//       />
//     </svg>
//   );
// }
// function ChatIcon(props: SVGProps) {
//   return (
//     <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
//       <path
//         d="M3.99 12.885C2.723 13.559 1.836 14.913 1.76 16.493l-.005.22c.000 1.35.592 2.554 1.523 3.343l.563.477v1.075l.148-.165.528-.588s.652.31 1.297.31h6.164c1.491-.000 2.795-1.015 3.501-2.279"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//       />
//       <path
//         d="M3.99 11.163C1.813 11.96.25 14.144.25 16.713c0 1.854.815 3.505 2.086 4.582v1.644c0 .957 1.289 1.256 1.913.561l.834-.965c.24.033.484.051.733.051h6.164c2.347 0 4.355-1.533 5.173-3.701"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//       />
//       <path
//         d="M10.483 0C7.722 0 5.483 2.239 5.483 5v7.227c0 2.761 2.239 5 5 5h12.068l4.918 3.273c.664.442 1.553-.035 1.553-.833v-2.766c1.886-.715 3.227-2.538 3.227-4.674V5c0-2.761-2.239-5-5-5H10.483Z"
//         fill="currentColor"
//       />
//       <rect
//         x="18.008"
//         y="6.742"
//         width="8.563"
//         height="0.957"
//         rx="0.479"
//         fill="currentColor"
//       />
//       <rect
//         x="22.305"
//         y="10.571"
//         width="4.281"
//         height="0.957"
//         rx="0.479"
//         fill="currentColor"
//       />
//     </svg>
//   );
// }
// function UpdatesIcon(props: SVGProps) {
//   return (
//     <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
//       <path
//         d="M14.25 23H20.7742C25.7125 23 28.181 23 29.7155 21.6991C31.25 20.3981 31.25 18.0713 31.25 13.8831C31.25 9.69601 31.25 7.60189 29.7155 6.30094C28.181 5 25.7125 5 20.7742 5H15.5357C10.5974 5 8.12756 5 6.59305 6.30094C5.82579 6.95199 5.44147 7.80133 5.25 9.01172"
//         stroke="currentColor"
//         strokeWidth="2"
//         strokeLinecap="round"
//       />
//       <path
//         d="M11.3905 5.46516C12.0837 3.30957 12.4295 2.23177 13.2542 1.61588C14.0804 1 15.1754 1 17.3695 1H17.7378C19.9291 1 21.0255 1 21.8502 1.61588C22.6764 2.23177 23.0222 3.30957 23.7153 5.46516"
//         stroke="currentColor"
//         strokeWidth="2"
//       />
//       <path
//         d="M4.60557 24L1.06033 24C0.758753 24 0.611314 23.6398 0.82577 23.4329L2.01869 22.2455C1.39088 21.6206 0.909224 20.8655 0.608045 20.0342C0.306867 19.2028 0.19357 18.3155 0.276225 17.4356C0.530891 14.6403 2.7894 12.3388 5.59743 12.0319C7.17193 11.8697 8.74739 12.3301 9.98393 13.3138C11.2205 14.2975 12.019 15.7257 12.2072 17.2902C12.3954 18.8547 11.9582 20.4301 10.99 21.6766C10.0218 22.9232 8.60006 23.7409 7.03161 23.9533C6.62951 24 6.28101 23.6865 6.28101 23.2862C6.28101 22.9526 6.52898 22.6724 6.85737 22.6324C9.19628 22.3455 11.0058 20.3375 10.9723 17.9292C10.9387 15.4542 8.84109 13.3662 6.34803 13.3261C3.73435 13.2861 1.58977 15.4009 1.58977 17.9959C1.58977 19.2835 2.11921 20.4509 2.96364 21.2982L4.36431 19.9039C4.57876 19.6904 4.94066 19.8372 4.94066 20.1374L4.94066 23.6664C4.94066 23.8532 4.79322 24 4.60557 24Z"
//         stroke="currentColor"
//         strokeWidth="0.5"
//       />
//     </svg>
//   );
// }
// function BracketLogo(props: SVGProps) {
//   /* ...unchanged... */ return (
//     <svg width="32" height="34" viewBox="0 0 32 34" fill="none" {...props}>
//       <path
//         d="M0 0H10.8932V5.32685H5.78701V27.9138H10.8932V33.3604H0V0Z"
//         fill={ACTIVE}
//       />
//       <path
//         d="M32 0H21.1068V5.32684H26.213V27.9138H21.1068V33.3604H32V0Z"
//         fill={ACTIVE}
//       />
//     </svg>
//   );
// }
// function ProfileIcon(props: SVGProps) {
//   return (
//     <svg width="32" height="24" viewBox="0 0 32 24" fill="none" {...props}>
//       <path
//         d="M21 1C23.7575 1 26 3.24606 26 6.02539C25.9999 8.80466 23.7574 11.0508 21 11.0508C18.2426 11.0508 16.0001 8.80466 16 6.02539C16 3.24606 18.2425 1 21 1Z"
//         stroke="currentColor"
//         strokeWidth="2"
//       />
//       <path
//         d="M11 0.752106C11.4127 0.752106 11.7498 1.09057 11.75 1.50601C11.75 1.92159 11.4128 2.26089 11 2.26089C9.73028 2.26089 8.78849 2.66652 8.16309 3.29019C7.54017 3.91146 7.25 4.73067 7.25 5.52359C7.25011 6.31638 7.54028 7.13486 8.16309 7.75601C8.78849 8.37972 9.73025 8.78531 11 8.78531C11.4128 8.78531 11.75 9.12461 11.75 9.54019C11.7499 9.95568 11.4128 10.2941 11 10.2941C8.01733 10.2941 5.75024 8.33036 5.75 5.52359C5.75 2.71658 8.01717 0.752106 11 0.752106Z"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />
//       <path
//         d="M7.1875 11.7949C7.60024 11.7949 7.93734 12.1334 7.9375 12.5488C7.9375 12.9644 7.60034 13.3037 7.1875 13.3037C5.65805 13.3037 4.30773 13.7201 3.36133 14.3535C2.8666 14.6847 2.46662 15.1795 2.19141 15.6719C1.9189 16.1595 1.75 16.6787 1.75 17.0723C1.75011 17.8496 2.22133 18.6465 3.17383 19.2842C4.12023 19.9176 5.47056 20.334 7 20.334C7.41284 20.334 7.75 20.6733 7.75 21.0889C7.74983 21.5043 7.41274 21.8428 7 21.8428C5.21605 21.8428 3.56687 21.3592 2.3418 20.5391C1.12181 19.7221 0.25011 18.5118 0.25 17.0723C0.25 16.3546 0.512431 15.5644 0.936523 14.8447C1.36003 14.1261 1.93306 13.4979 2.5293 13.0986C3.75437 12.2785 5.40355 11.7949 7.1875 11.7949Z"
//         stroke="currentColor"
//         strokeWidth="0.5"
//         strokeLinecap="round"
//       />
//       <path
//         d="M26.946 11.0145C27.2223 10.6545 27.7213 10.5132 28.0979 10.7663C30.4155 12.3239 31.9999 14.8876 32 16.9707L31.9854 17.332C31.6909 21.0463 26.8854 24 21 24C15.1146 24 10.3091 21.0463 10.0146 17.332L10 16.9707C10.0001 14.8881 11.5833 12.3247 13.8998 10.7668C14.2765 10.5134 14.7759 10.6547 15.0525 11.0148C15.4148 11.4864 15.3043 12.212 14.8217 12.5595C14.7642 12.6009 14.7071 12.6433 14.6504 12.6865C12.9086 14.0152 12.0001 15.8451 12 16.9707C12.0001 17.9949 12.6531 19.2042 14.2988 20.2559C15.9219 21.2931 18.2857 22 21 22C23.7143 22 26.0781 21.2931 27.7012 20.2559C29.3469 19.2042 29.9999 17.9949 30 16.9707C29.9999 15.8451 29.0914 14.0152 27.3496 12.6865C27.2927 12.6431 27.2353 12.6006 27.1776 12.559C26.695 12.2117 26.5841 11.4863 26.946 11.0145Z"
//         fill="currentColor"
//       />
//     </svg>
//   );
// }

// /* ---- nav types/data ---- */
// export type ItemKey = "career" | "matches" | "chat" | "updates" | "profile";
// const ITEMS: {
//   key: ItemKey;
//   name: string;
//   Icon: (p: SVGProps) => React.JSX.Element;
// }[] = [
//   { key: "career", name: "Career Pathway", Icon: CareerPathwaysIcon },
//   { key: "matches", name: "Job Matches", Icon: JobMatchesIcon },
//   { key: "chat", name: "Chat", Icon: ChatIcon },
//   { key: "updates", name: "Job Updates", Icon: UpdatesIcon },
//   { key: "profile", name: "Profile", Icon: ProfileIcon },
// ];

// /* simple tooltip */
// function Tooltip({ children }: { children: React.ReactNode }) {
//   return (
//     <span
//       className="pointer-events-none absolute left-[56px] top-1/2 -translate-y-1/2 text-[12px] whitespace-nowrap rounded-md px-2 py-1 bg-black/80 text-white shadow"
//       style={{ zIndex: 50 }}
//     >
//       {children}
//     </span>
//   );
// }

// function SidebarItem({
//   item,
//   active,
//   expanded,
//   disabled,
//   onClick,
// }: {
//   item: (typeof ITEMS)[number];
//   active: boolean;
//   expanded: boolean;
//   disabled?: boolean;
//   onClick: () => void;
// }) {
//   const [showTip, setShowTip] = React.useState(false);
//   const labelColor = disabled ? DISABLED : active ? "var(--active)" : "#FFFFFF";

//   return (
//     <div className="relative">
//       <button
//         onMouseDown={(e) => e.preventDefault()}
//         onClick={(e) => {
//           if (disabled) {
//             setShowTip(true);
//             setTimeout(() => setShowTip(false), 1600);
//             e.preventDefault();
//             return;
//           }
//           onClick();
//         }}
//         onMouseEnter={() => disabled && setShowTip(true)}
//         onMouseLeave={() => setShowTip(false)}
//         className={[
//           "group/item relative flex w-full items-center gap-3 rounded-xl",
//           "px-3 py-2 text-left transition-colors duration-200",
//           disabled ? "cursor-not-allowed" : "cursor-pointer",
//           "focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
//         ].join(" ")}
//         style={
//           {
//             ["--hover" as keyof React.CSSProperties]: HOVER,
//             ["--active" as keyof React.CSSProperties]: ACTIVE,
//             color: labelColor,
//           } as React.CSSProperties
//         }
//         aria-current={active ? "page" : undefined}
//         aria-disabled={disabled || undefined}
//         title={disabled ? "Sign up to unlock" : undefined}
//       >
//         <span
//           aria-hidden
//           className="absolute -left-2 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full opacity-0 transition-all duration-200"
//           style={{ background: GRADIENT }}
//         />
//         <item.Icon
//           className={[
//             "h-6 w-6 shrink-0 transition-colors duration-200",
//             disabled ? "" : "group-hover/item:text-[var(--hover)]",
//             active ? "text-[var(--active)]" : "text-inherit",
//           ].join(" ")}
//           color={labelColor}
//         />
//         <span
//           className={[
//             "whitespace-nowrap text-[15px] font-medium transition-opacity duration-200",
//             expanded ? "opacity-100" : "opacity-0",
//           ].join(" ")}
//           style={{ color: labelColor }}
//         >
//           {item.name}
//         </span>
//         {expanded && !disabled && (
//           <span
//             aria-hidden
//             className={[
//               "pointer-events-none absolute left-[48px] right-3 -bottom-0.5 h-[3px] origin-left rounded-full",
//               "transition-transform duration-200",
//               active ? "scale-x-100" : "scale-x-0 group-hover/item:scale-x-100",
//             ].join(" ")}
//             style={{ background: GRADIENT }}
//           />
//         )}
//       </button>

//       {disabled && expanded && showTip && <Tooltip>Sign up to access</Tooltip>}

//       <style jsx>{`
//         button.group\/item:hover > span[aria-hidden]:first-of-type,
//         button.group\/item[aria-current="page"]
//           > span[aria-hidden]:first-of-type {
//           opacity: 1;
//         }
//       `}</style>
//     </div>
//   );
// }

// export function NavigationBar() {
//   const [expanded, setExpanded] = React.useState(false);
//   const router = useRouter();
//   const pathname = usePathname();
//   const { open: openLogin } = useLogin();

//   const activeKey: ItemKey =
//     (["career", "matches", "chat", "updates"] as ItemKey[]).find((k) =>
//       pathname?.startsWith(NAV_ROUTES[k]),
//     ) ?? "career";

//   const handleClick = (k: ItemKey) => {
//     const href = NAV_ROUTES[k];
//     if (!pathname?.startsWith(href)) {
//       router.push(href);
//     }
//   };

//   // 🔒 when logged out, everything except "career" is disabled
//   const isDisabled = (k: ItemKey) => !SIGNED_IN && k !== "career";

//   return (
//     <aside
//       role="navigation"
//       aria-label="Primary"
//       className={[
//         "fixed left-0 top-0 z-40 flex h-screen flex-col",
//         "transition-[width] duration-300",
//         "w-[76px] hover:w-[288px] focus-within:w-[288px]",
//         "bg-[var(--nav-bg)] rounded-r-[14px] px-3",
//       ].join(" ")}
//       style={{ "--nav-bg": NAV_BG } as React.CSSProperties}
//       onMouseEnter={() => setExpanded(true)}
//       onMouseLeave={() => setExpanded(false)}
//       onFocus={() => setExpanded(true)}
//       onBlur={(e) => {
//         const el = e.currentTarget;
//         if (!el.contains(e.relatedTarget as Node) && !el.matches(":hover"))
//           setExpanded(false);
//       }}
//     >
//       {/* Logo */}
//       <div className="pt-4 pb-6 px-3">
//         <div className="h-6 w-6 flex items-center justify-center">
//           <BracketLogo className="h-6 w-6" />
//         </div>
//       </div>

//       {/* Items */}
//       <nav className="flex w-full flex-1 flex-col gap-6">
//         {ITEMS.map((item) => (
//           <SidebarItem
//             key={item.key}
//             item={item}
//             active={activeKey === item.key}
//             expanded={expanded}
//             disabled={isDisabled(item.key)}
//             onClick={() => handleClick(item.key)}
//           />
//         ))}
//       </nav>

//       {/* Footer — user profile area */}
//       <div className="pb-4 px-3">
//         {SIGNED_IN ? (
//           <div
//             className="h-10 w-10 rounded-full ring-1 ring-white/25"
//             style={{
//               background: "white",
//               boxShadow: "0 0 0 3px rgba(255,255,255,0.08) inset",
//             }}
//             aria-label="User profile"
//             title="Profile"
//           />
//         ) : (
//           <button
//             onClick={() => {
//               openLogin();
//               setExpanded(false);
//             }}
//             className={[
//               "w-full rounded-xl px-3 py-2.5 transition-all duration-200",
//               "font-medium text-[15px] whitespace-nowrap",
//               "hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
//               "flex items-center justify-center text-center",
//             ].join(" ")}
//             style={{
//               backgroundColor: ACTIVE,
//               color: "var(--color-text-primary)",
//             }}
//             aria-label="Login"
//             title={expanded ? undefined : "Login"}
//           >
//             {!expanded ? (
//               <svg
//                 width="20"
//                 height="20"
//                 viewBox="0 0 20 20"
//                 fill="none"
//                 className="shrink-0"
//               >
//                 <path
//                   d="M10 2C7.79086 2 6 3.79086 6 6V8C4.89543 8 4 8.89543 4 10V16C4 17.1046 4.89543 18 6 18H14C15.1046 18 16 17.1046 16 16V10C16 8.89543 15.1046 8 14 8H13V6C13 3.79086 11.2091 2 9 2H10Z"
//                   fill="currentColor"
//                 />
//                 <path
//                   d="M10 12C10.5523 12 11 11.5523 11 11C11 10.4477 10.5523 10 10 10C9.44772 10 9 10.4477 9 11C9 11.5523 9.44772 12 10 12Z"
//                   fill="currentColor"
//                 />
//               </svg>
//             ) : (
//               <span>Login</span>
//             )}
//           </button>
//         )}
//       </div>
//     </aside>
//   );
// }

// components/nav-unauth.tsx
"use client";
import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@components/ui/Logo";

export const NAV_ROUTES = {
  career: "/career",
  matches: "/matches",
  chat: "/chat",
  updates: "/updates",
} as const;

/** 🔐 TEMP: flip to true when you have real auth */
const SIGNED_IN = false;

/* ---- tokens ---- */
const NAV_BG = "#001A32";
const HOVER = "#A5DFDA";
const ACTIVE = "#46E9D9";
const DISABLED = "rgba(255,255,255,0.35)";
const GRADIENT =
  "linear-gradient(90deg, #46E9D9 0%, #3D989A 50%, #001A32 100%)";

/* ---- icons (currentColor) ---- */
type SVGProps = React.SVGProps<SVGSVGElement>;
function CareerPathwaysIcon(props: SVGProps) {
  return (
    <svg width="32" height="24" viewBox="0 0 32 24" fill="none" {...props}>
      <circle cx="29" cy="3" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="29"
        cy="15"
        r="2.25"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="3"
        cy="9"
        r="2.25"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M24.5 17C16.844 18.914 14.683 19.454 7.5 21.25"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M3 18.75A2.25 2.25 0 1 0 3 23.25A2.25 2.25 0 0 0 3 18.75Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M24.6108 2.79321L7.20886 6.86602"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M24.5 13L12.6713 10.2168C11.3863 9.91443 11.3863 8.08557 12.6713 7.78323L24.5 5"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M7.5 11L18.9889 13.7852C20.2629 14.094 20.2629 15.906 18.9889 16.2148L7.5 19"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
function JobMatchesIcon(props: SVGProps) {
  return (
    <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
      <circle
        cx="21.75"
        cy="10.5"
        r="9.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M13.9326 3.49121C18.1757 4.83924 21.25 8.81051 21.25 13.5C21.25 16.1937 20.234 18.6491 18.5664 20.5078C14.3239 19.1594 11.25 15.1891 11.25 10.5C11.25 7.80625 12.265 5.34997 13.9326 3.49121Z"
        fill="currentColor"
      />
      <path
        d="M11.7148 3.0459C11.397 3.01694 11.0753 3 10.75 3C4.95101 3 0.25 7.70101 0.25 13.5C0.25 19.299 4.95101 24 10.75 24C13.0414 24 15.1595 23.2633 16.8857 22.0176M10.5205 5.00488C5.9322 5.12653 2.25 8.88234 2.25 13.5C2.25 18.1944 6.05558 22 10.75 22C12.2449 22 13.6487 21.6122 14.8691 20.9346"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
function ChatIcon(props: SVGProps) {
  return (
    <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
      <path
        d="M3.99 12.885C2.723 13.559 1.836 14.913 1.76 16.493l-.005.22c.000 1.35.592 2.554 1.523 3.343l.563.477v1.075l.148-.165.528-.588s.652.31 1.297.31h6.164c1.491-.000 2.795-1.015 3.501-2.279"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M3.99 11.163C1.813 11.96.25 14.144.25 16.713c0 1.854.815 3.505 2.086 4.582v1.644c0 .957 1.289 1.256 1.913.561l.834-.965c.24.033.484.051.733.051h6.164c2.347 0 4.355-1.533 5.173-3.701"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M10.483 0C7.722 0 5.483 2.239 5.483 5v7.227c0 2.761 2.239 5 5 5h12.068l4.918 3.273c.664.442 1.553-.035 1.553-.833v-2.766c1.886-.715 3.227-2.538 3.227-4.674V5c0-2.761-2.239-5-5-5H10.483Z"
        fill="currentColor"
      />
      <rect
        x="18.008"
        y="6.742"
        width="8.563"
        height="0.957"
        rx="0.479"
        fill="currentColor"
      />
      <rect
        x="22.305"
        y="10.571"
        width="4.281"
        height="0.957"
        rx="0.479"
        fill="currentColor"
      />
    </svg>
  );
}
function UpdatesIcon(props: SVGProps) {
  return (
    <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
      <path
        d="M14.25 23H20.7742C25.7125 23 28.181 23 29.7155 21.6991C31.25 20.3981 31.25 18.0713 31.25 13.8831C31.25 9.69601 31.25 7.60189 29.7155 6.30094C28.181 5 25.7125 5 20.7742 5H15.5357C10.5974 5 8.12756 5 6.59305 6.30094C5.82579 6.95199 5.44147 7.80133 5.25 9.01172"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M11.3905 5.46516C12.0837 3.30957 12.4295 2.23177 13.2542 1.61588C14.0804 1 15.1754 1 17.3695 1H17.7378C19.9291 1 21.0255 1 21.8502 1.61588C22.6764 2.23177 23.0222 3.30957 23.7153 5.46516"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M4.60557 24L1.06033 24C0.758753 24 0.611314 23.6398 0.82577 23.4329L2.01869 22.2455C1.39088 21.6206 0.909224 20.8655 0.608045 20.0342C0.306867 19.2028 0.19357 18.3155 0.276225 17.4356C0.530891 14.6403 2.7894 12.3388 5.59743 12.0319C7.17193 11.8697 8.74739 12.3301 9.98393 13.3138C11.2205 14.2975 12.019 15.7257 12.2072 17.2902C12.3954 18.8547 11.9582 20.4301 10.99 21.6766C10.0218 22.9232 8.60006 23.7409 7.03161 23.9533C6.62951 24 6.28101 23.6865 6.28101 23.2862C6.28101 22.9526 6.52898 22.6724 6.85737 22.6324C9.19628 22.3455 11.0058 20.3375 10.9723 17.9292C10.9387 15.4542 8.84109 13.3662 6.34803 13.3261C3.73435 13.2861 1.58977 15.4009 1.58977 17.9959C1.58977 19.2835 2.11921 20.4509 2.96364 21.2982L4.36431 19.9039C4.57876 19.6904 4.94066 19.8372 4.94066 20.1374L4.94066 23.6664C4.94066 23.8532 4.79322 24 4.60557 24Z"
        stroke="currentColor"
        strokeWidth="0.5"
      />
    </svg>
  );
}
function BracketLogo(props: SVGProps) {
  return (
    <svg width="32" height="34" viewBox="0 0 32 34" fill="none" {...props}>
      <path
        d="M0 0H10.8932V5.32685H5.78701V27.9138H10.8932V33.3604H0V0Z"
        fill={ACTIVE}
      />
      <path
        d="M32 0H21.1068V5.32684H26.213V27.9138H21.1068V33.3604H32V0Z"
        fill={ACTIVE}
      />
    </svg>
  );
}

/* ---- nav types/data ---- */
export type ItemKey = "career" | "matches" | "chat" | "updates";
const ITEMS: {
  key: ItemKey;
  name: string;
  Icon: (p: SVGProps) => React.JSX.Element;
}[] = [
  { key: "career", name: "Career Pathway", Icon: CareerPathwaysIcon },
  { key: "matches", name: "Job Matches", Icon: JobMatchesIcon },
  { key: "chat", name: "Chat", Icon: ChatIcon },
  { key: "updates", name: "Job Updates", Icon: UpdatesIcon },
];

/* simple tooltip */
function Tooltip({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="pointer-events-none absolute left-[56px] top-1/2 -translate-y-1/2 text-[12px] whitespace-nowrap rounded-md px-2 py-1 bg-black/80 text-white shadow"
      style={{ zIndex: 50 }}
    >
      {children}
    </span>
  );
}

function SidebarItem({
  item,
  active,
  expanded,
  disabled,
  onClick,
  isDesktop,
}: {
  item: (typeof ITEMS)[number];
  active: boolean;
  expanded: boolean;
  disabled?: boolean;
  onClick: () => void;
  isDesktop: boolean;
}) {
  const [showTip, setShowTip] = React.useState(false);
  const labelColor = disabled ? DISABLED : active ? "var(--active)" : "#FFFFFF";

  return (
    <div className="relative">
      <button
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          if (disabled) {
            setShowTip(true);
            setTimeout(() => setShowTip(false), 1600);
            e.preventDefault();
            return;
          }
          onClick();
        }}
        onMouseEnter={() => disabled && setShowTip(true)}
        onMouseLeave={() => setShowTip(false)}
        className={[
          "group/item relative flex w-full items-center gap-3 rounded-xl",
          "px-3 py-2 text-left transition-colors duration-200",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
        ].join(" ")}
        style={
          {
            ["--hover" as keyof React.CSSProperties]: HOVER,
            ["--active" as keyof React.CSSProperties]: ACTIVE,
            color: labelColor,
          } as React.CSSProperties
        }
        aria-current={active ? "page" : undefined}
        aria-disabled={disabled || undefined}
        title={disabled ? "Sign up to unlock" : undefined}
      >
        <span
          aria-hidden
          className="absolute -left-2 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full opacity-0 transition-all duration-200"
          style={{ background: GRADIENT }}
        />
        <item.Icon
          className={[
            "shrink-0 transition-colors duration-200",
            disabled ? "" : "group-hover/item:text-[var(--hover)]",
            active ? "text-[var(--active)]" : "text-inherit",
          ].join(" ")}
          color={labelColor}
          style={{
            width: isDesktop ? "32px" : "26.67px",
            height: isDesktop ? "24px" : "20px",
          }}
        />
        <span
          className={[
            "whitespace-nowrap text-base font-medium transition-all duration-200",
            "text-[16px]",
            expanded ? "opacity-100" : "opacity-0",
            disabled ? "" : "group-hover/item:text-[var(--hover)]",
          ].join(" ")}
          style={{ color: labelColor }}
        >
          {item.name}
        </span>
        {expanded && !disabled && (
          <span
            aria-hidden
            className={[
              "pointer-events-none absolute left-[48px] right-3 -bottom-0.5 h-[3px] origin-left rounded-full",
              "transition-transform duration-200",
              active ? "scale-x-100" : "scale-x-0 group-hover/item:scale-x-100",
            ].join(" ")}
            style={{ background: GRADIENT }}
          />
        )}
      </button>

      {disabled && expanded && showTip && <Tooltip>Sign up to access</Tooltip>}

      <style jsx>{`
        button.group\/item:hover > span[aria-hidden]:first-of-type,
        button.group\/item[aria-current="page"]
          > span[aria-hidden]:first-of-type {
          opacity: 1;
        }
      `}</style>
    </div>
  );
}

export function NavigationBar() {
  const [expanded, setExpanded] = React.useState(false);
  const [isDesktop, setIsDesktop] = React.useState(false);
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    const updateBreakpoint = () => {
      // Laptop: 1440px, Desktop: 1920px
      // Breakpoint at >1440px for desktop (same as nav-bar)
      setIsDesktop(window.innerWidth > 1440);
    };
    updateBreakpoint();
    window.addEventListener("resize", updateBreakpoint);
    return () => window.removeEventListener("resize", updateBreakpoint);
  }, []);

  const activeKey: ItemKey =
    (["career", "matches", "chat", "updates"] as ItemKey[]).find((k) =>
      pathname?.startsWith(NAV_ROUTES[k]),
    ) ?? "career";

  const handleClick = (k: ItemKey) => {
    const href = NAV_ROUTES[k];
    if (!pathname?.startsWith(href)) {
      router.push(href);
    }
  };

  // 🔒 when logged out, everything except "career" is disabled
  const isDisabled = (k: ItemKey) => !SIGNED_IN && k !== "career";

  // Responsive widths based on isDesktop (same as nav-bar)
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
      {/* Logo - same positioning as nav-bar */}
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
            disabled={isDisabled(item.key)}
            onClick={() => handleClick(item.key)}
            isDesktop={isDesktop}
          />
        ))}
      </nav>

      {/* Footer — Login button → new sign-in/sign-up page */}
      <div className="pb-4 px-3">
        <button
          onClick={() => {
            router.push("/auth");
            setExpanded(false);
          }}
          className={[
            "w-full rounded-xl px-3 py-2.5 transition-all duration-200",
            "font-medium whitespace-nowrap",
            "text-[16px]",
            "hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
            "flex items-center justify-center text-center",
          ].join(" ")}
          style={{
            backgroundColor: ACTIVE,
            color: "var(--color-text-primary)",
          }}
          aria-label="Login"
          title={expanded ? undefined : "Login"}
        >
          {!expanded ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              className="shrink-0"
            >
              <path
                d="M10 2C7.79086 2 6 3.79086 6 6V8C4.89543 8 4 8.89543 4 10V16C4 17.1046 4.89543 18 6 18H14C15.1046 18 16 17.1046 16 16V10C16 8.89543 15.1046 8 14 8H13V6C13 3.79086 11.2091 2 9 2H10Z"
                fill="currentColor"
              />
              <path
                d="M10 12C10.5523 12 11 11.5523 11 11C11 10.4477 10.5523 10 10 10C9.44772 10 9 10.4477 9 11C9 11.5523 9.44772 12 10 12Z"
                fill="currentColor"
              />
            </svg>
          ) : (
            <span>Login</span>
          )}
        </button>
      </div>
    </aside>
  );
}
