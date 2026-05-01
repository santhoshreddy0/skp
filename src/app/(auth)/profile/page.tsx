"use client";
import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { NavigationBar } from "../../features/webapp/components/nav-bar";
import { contextVideoResumeEntryPath } from "../../features/webapp/onboarding/config/talent-onboarding-mode";
import { useAuth } from "@app/lib/hooks/useAuth";
import { useUserProfile } from "@app/lib/hooks/useUserProfile";
import { useUserBadge } from "@app/lib/hooks/useUserBadge";
import { useProfileAnalytics } from "@app/lib/hooks/useProfileAnalytics";
import { useUserResume } from "@app/lib/hooks/useUserResume";
import { useUserCareer } from "@app/lib/hooks/useUserCareer";
import { SkillTag } from "@components/ui/Tag";
import { UndoToast } from "@components/ui/UndoToast";
import { CareerPathwaysIcon } from "@components/ui/NavIcons";
import { getFullNameWithLastInitial } from "@app/lib/utils/name";

// Icons
const VerifiedIcon = () => (
  <svg
    width="20"
    height="24"
    viewBox="0 0 20 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M10 0L12.245 2.755L16.18 2.295L16.635 6.23L20 8.09L18.09 11.455L20 14.82L16.635 16.68L16.18 20.615L12.245 20.155L10 22.91L7.755 20.155L3.82 20.615L3.365 16.68L0 14.82L1.91 11.455L0 8.09L3.365 6.23L3.82 2.295L7.755 2.755L10 0Z"
      fill="#46E9D9"
    />
    <path
      d="M7.5 11.5L9.5 13.5L13.5 9.5"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LocationIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M7 7.58333C8.00609 7.58333 8.83333 6.75609 8.83333 5.75C8.83333 4.74391 8.00609 3.91667 7 3.91667C5.99391 3.91667 5.16667 4.74391 5.16667 5.75C5.16667 6.75609 5.99391 7.58333 7 7.58333Z"
      stroke="#7C8A98"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 12.8333C9.33333 10.5 11.6667 8.42047 11.6667 5.75C11.6667 3.07953 9.57713 0.916667 7 0.916667C4.42287 0.916667 2.33333 3.07953 2.33333 5.75C2.33333 8.42047 4.66667 10.5 7 12.8333Z"
      stroke="#7C8A98"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ContactIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M2.33333 2.33333H11.6667C12.3083 2.33333 12.8333 2.85833 12.8333 3.5V10.5C12.8333 11.1417 12.3083 11.6667 11.6667 11.6667H2.33333C1.69167 11.6667 1.16667 11.1417 1.16667 10.5V3.5C1.16667 2.85833 1.69167 2.33333 2.33333 2.33333Z"
      stroke="#7C8A98"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.8333 3.5L7 7.58333L1.16667 3.5"
      stroke="#7C8A98"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SalaryIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M10.875 8.81605C10.2457 8.86392 9.75 9.3897 9.75 10.0312C9.75 10.6728 10.2457 11.1986 10.875 11.2464V8.81605Z"
      fill="#001A32"
    />
    <path
      d="M12.375 12.7536V15.1839C13.0043 15.1361 13.5 14.6103 13.5 13.9688C13.5 13.3272 13.0043 12.8014 12.375 12.7536Z"
      fill="#001A32"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12ZM12.375 7.33571V6.75C12.375 6.33579 12.0392 6 11.625 6C11.2108 6 10.875 6.33579 10.875 6.75V7.31409C9.41689 7.3635 8.25 8.5611 8.25 10.0312C8.25 11.5014 9.41689 12.699 10.875 12.7484V15.1402C10.228 14.9737 9.75 14.3864 9.75 13.6875C9.75 13.2733 9.41421 12.9375 9 12.9375C8.58579 12.9375 8.25 13.2733 8.25 13.6875C8.25 15.2174 9.39513 16.4798 10.875 16.6643V17.25C10.875 17.6642 11.2108 18 11.625 18C12.0392 18 12.375 17.6642 12.375 17.25V16.6859C13.8331 16.6365 15 15.4389 15 13.9688C15 12.4986 13.8331 11.301 12.375 11.2516V8.85976C13.022 9.02627 13.5 9.61356 13.5 10.3125C13.5 10.7267 13.8358 11.0625 14.25 11.0625C14.6642 11.0625 15 10.7267 15 10.3125C15 8.78264 13.8549 7.52025 12.375 7.33571Z"
      fill="#001A32"
    />
  </svg>
);

const UsersIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.1 12C16.5852 12 18.6 9.98528 18.6 7.5C18.6 5.01472 16.5852 3 14.1 3C11.6147 3 9.59997 5.01472 9.59997 7.5C9.59997 9.98528 11.6147 12 14.1 12Z"
      fill="#001A32"
    />
    <path
      d="M14.1 20.9999C18.0764 20.9999 21.3 19.1867 21.3 16.9499C21.3 14.7131 18.0764 12.8999 14.1 12.8999C10.1235 12.8999 6.89996 14.7131 6.89996 16.9499C6.89996 19.1867 10.1235 20.9999 14.1 20.9999Z"
      fill="#001A32"
    />
    <path
      d="M9.09998 4.53223C9.09998 4.24587 8.88633 4 8.59998 4C6.39084 4 4.59998 5.79086 4.59998 8C4.59998 10.2091 6.39084 12 8.59998 12C8.88633 12 9.09998 11.7541 9.09998 11.4678V10.9533C9.09998 10.6932 8.86009 10.5 8.59998 10.5C7.21926 10.5 6.09998 9.38071 6.09998 8C6.09998 6.61929 7.21926 5.5 8.59998 5.5C8.86009 5.5 9.09998 5.30679 9.09998 5.04667V4.53223Z"
      fill="#001A32"
    />
    <path
      d="M5.67812 13.5237C6.14334 13.3683 6.59998 13.7344 6.59998 14.2249C6.59998 14.5715 6.36537 14.8705 6.03853 14.9859C5.73484 15.0932 5.45888 15.2145 5.21493 15.3459C4.23606 15.873 4.09998 16.3498 4.09998 16.5C4.09998 16.6503 4.23606 17.1271 5.21493 17.6542C5.45888 17.7856 5.73484 17.9068 6.03853 18.0141C6.36537 18.1296 6.59998 18.4286 6.59998 18.7752C6.59998 19.2657 6.14334 19.6318 5.67812 19.4763C3.83043 18.8591 2.59998 17.757 2.59998 16.5C2.59998 15.2431 3.83043 14.141 5.67812 13.5237Z"
      fill="#001A32"
    />
  </svg>
);

const FireIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.97193 8.90287C8.4761 10.7013 8.58315 11.0831 9.5 11.9999C11.5 13.9999 15.2474 10.4199 13.6102 8.41992C11.2477 5.41992 15.2474 2.41992 15.2474 2.41992C15.2474 2.41992 15.7479 5.91992 18.77 8.41992C21.2479 11.9199 21.4688 18.3749 15.2474 20.9199C6.69162 24.4199 -1.2522 13.4199 7.2478 6.41992C7.57172 7.47533 7.796 8.27534 7.97193 8.90287ZM10.1059 16.3637C10.7671 16.7631 11.913 16.9389 12.9708 15.405C14.2931 13.4877 14.7338 19 11.8689 19C10.3263 19 9.73866 17.3223 10.1059 16.3637Z"
      fill="#001A32"
    />
  </svg>
);

const SettingsIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M15.5 12.0002C15.5 13.9332 13.933 15.5002 12 15.5002C10.067 15.5002 8.5 13.9332 8.5 12.0002C8.5 10.0672 10.067 8.50024 12 8.50024C13.933 8.50024 15.5 10.0672 15.5 12.0002Z"
      fill="#8A96A1
"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M5.40192 6.57187C4.84964 5.61528 5.17739 4.3921 6.13397 3.83982L7.86602 2.83982C8.82261 2.28753 10.0458 2.61528 10.5981 3.57187C11.2212 4.65107 12.7789 4.65108 13.4019 3.57187C13.9542 2.61529 15.1774 2.28754 16.134 2.83982L17.866 3.83982C18.8226 4.39211 19.1504 5.61529 18.5981 6.57187C17.975 7.65107 18.7538 9.00008 20 9.00008C21.1046 9.00008 22 9.89551 22 11.0001V13.0001C22 14.1047 21.1046 15.0001 20 15.0001C18.7539 15.0001 17.975 16.3491 18.5981 17.4283C19.1504 18.3849 18.8226 19.608 17.866 20.1603L16.134 21.1603C15.1774 21.7126 13.9542 21.3849 13.4019 20.4283C12.7788 19.3491 11.2212 19.3491 10.5981 20.4283C10.0458 21.3849 8.82262 21.7126 7.86603 21.1603L6.13398 20.1603C5.1774 19.608 4.84965 18.3849 5.40193 17.4283C6.02501 16.3491 5.24615 15.0001 4 15.0001C2.89543 15.0001 2 14.1047 2 13.0001V11.0001C2 9.89551 2.89543 9.00008 4 9.00008C5.24616 9.00008 6.025 7.65107 5.40192 6.57187ZM17 12.0002C17 14.7617 14.7614 17.0002 12 17.0002C9.23858 17.0002 7 14.7617 7 12.0002C7 9.23882 9.23858 7.00024 12 7.00024C14.7614 7.00024 17 9.23882 17 12.0002Z"
      fill="#8A96A1"
    />
  </svg>
);

const EditIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.1667 2.5C14.3856 2.28113 14.6454 2.10752 14.9314 1.98906C15.2173 1.87061 15.5238 1.80965 15.8333 1.80965C16.1429 1.80965 16.4493 1.87061 16.7353 1.98906C17.0213 2.10752 17.2811 2.28113 17.5 2.5C17.7189 2.71887 17.8925 2.97871 18.0109 3.26468C18.1294 3.55064 18.1904 3.85714 18.1904 4.16667C18.1904 4.47619 18.1294 4.78269 18.0109 5.06866C17.8925 5.35462 17.7189 5.61446 17.5 5.83333L6.25 17.0833L1.66667 18.3333L2.91667 13.75L14.1667 2.5Z"
      stroke="#7C8A98"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ChevronDownIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    width="20"
    height="12"
    viewBox="0 0 20 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
  >
    <path
      d="M2 2L10 10L18 2"
      stroke="#001A32"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// VideoIcon and MicIcon removed - currently unused

const ArrowRightIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3.33333 8H12.6667"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 3.33333L12.6667 8L8 12.6667"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const VerifiedBadgeIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M8 0L9.79 1.84L12.12 1.53L12.42 3.86L14.54 5.06L13.45 7.3L14.54 9.54L12.42 10.74L12.12 13.07L9.79 12.76L8 14.6L6.21 12.76L3.88 13.07L3.58 10.74L1.46 9.54L2.55 7.3L1.46 5.06L3.58 3.86L3.88 1.53L6.21 1.84L8 0Z"
      fill="#9CBB8F"
    />
    <path
      d="M5.5 7.5L7 9L10.5 5.5"
      stroke="white"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Career Path Progress Icons
const ProgressCheckIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="12" cy="12" r="12" fill="#46E9D9" />
    <path
      d="M7 12L10.5 15.5L17 9"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ProgressCurrentIcon = ({ progress }: { progress: number }) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Background circle */}
    <circle cx="16" cy="16" r="14" stroke="#E5E7EB" strokeWidth="4" />
    {/* Progress arc */}
    <circle
      cx="16"
      cy="16"
      r="14"
      stroke="url(#progressGradient)"
      strokeWidth="4"
      strokeLinecap="round"
      strokeDasharray={`${progress * 0.88} 88`}
      transform="rotate(-90 16 16)"
    />
    {/* Inner circle */}
    <circle cx="16" cy="16" r="8" fill="#46E9D9" />
    <defs>
      <linearGradient
        id="progressGradient"
        x1="0"
        y1="0"
        x2="32"
        y2="32"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#46E9D9" />
        <stop offset="1" stopColor="#3D989A" />
      </linearGradient>
    </defs>
  </svg>
);

const ProgressEmptyIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="12" cy="12" r="10" stroke="#E5E7EB" strokeWidth="4" />
    <circle cx="12" cy="12" r="4" fill="#E5E7EB" />
  </svg>
);

// Career Path Icons for role card tags
const MatchPercentIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z"
      stroke="#001A32"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 5V8L10 9"
      stroke="#001A32"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SalaryTagIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.5625 3C9.5625 2.68934 9.31066 2.4375 9 2.4375C8.68934 2.4375 8.4375 2.68934 8.4375 3V3.9375H8.25C6.6967 3.9375 5.4375 5.1967 5.4375 6.75C5.4375 8.3033 6.6967 9.5625 8.25 9.5625H8.4375V12.9331C7.39044 12.8642 6.5625 11.9931 6.5625 10.9286C6.5625 10.6179 6.31066 10.3661 6 10.3661C5.68934 10.3661 5.4375 10.6179 5.4375 10.9286C5.4375 12.6145 6.7688 13.9895 8.4375 14.0597V15C8.4375 15.3107 8.68934 15.5625 9 15.5625C9.31066 15.5625 9.5625 15.3107 9.5625 15V14.0625H9.75C11.3033 14.0625 12.5625 12.8033 12.5625 11.25C12.5625 9.6967 11.3033 8.4375 9.75 8.4375H9.5625V5.06689C10.6096 5.13581 11.4375 6.00693 11.4375 7.07143C11.4375 7.38209 11.6893 7.63393 12 7.63393C12.3107 7.63393 12.5625 7.38209 12.5625 7.07143C12.5625 5.38548 11.2312 4.01047 9.5625 3.94031V3ZM8.4375 5.0625H8.25C7.31802 5.0625 6.5625 5.81802 6.5625 6.75C6.5625 7.68198 7.31802 8.4375 8.25 8.4375H8.4375V5.0625ZM9.5625 9.5625V12.9375H9.75C10.682 12.9375 11.4375 12.182 11.4375 11.25C11.4375 10.318 10.682 9.5625 9.75 9.5625H9.5625Z"
      fill="#4A4A4A"
    />
  </svg>
);

const TimeToRoleIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9.96905 1.31223C10.0119 1.31637 10.0547 1.3205 10.0989 1.32476C10.3966 1.35727 10.6776 1.39678 10.8985 1.61765C11.0223 1.81657 11.0576 2.00527 11.0172 2.23509C10.9657 2.43639 10.8716 2.55028 10.6964 2.66575C10.4397 2.75951 10.2106 2.74171 9.94708 2.69212C8.67035 2.48376 7.34248 2.69324 6.18756 3.27C6.16504 3.2809 6.14252 3.29181 6.11932 3.30304C4.65892 4.01315 3.51053 5.34954 2.97371 6.87685C2.7398 7.56834 2.62195 8.25988 2.62579 8.98948C2.62587 9.01559 2.62594 9.04169 2.62602 9.06859C2.62796 9.4869 2.64863 9.89238 2.74225 10.3012C2.74923 10.332 2.75622 10.3628 2.76341 10.3944C3.14856 12.034 4.13768 13.4633 5.55475 14.3794C6.60332 15.0226 7.75606 15.3811 8.98907 15.3747C9.01515 15.3747 9.04122 15.3746 9.06808 15.3745C9.48649 15.3728 9.89152 15.3495 10.3008 15.2583C10.328 15.2524 10.3551 15.2466 10.3831 15.2406C12.0239 14.8774 13.4687 13.8539 14.379 12.4458C14.7688 11.8104 15.0644 11.1327 15.2293 10.4045C15.2348 10.3805 15.2402 10.3565 15.2458 10.3318C15.3358 9.91249 15.376 9.49941 15.3743 9.07078C15.3743 9.04734 15.3743 9.02391 15.3743 8.99977C15.374 8.65645 15.3523 8.32099 15.2923 7.98231C15.2506 7.74089 15.2286 7.48191 15.3677 7.26682C15.4608 7.13513 15.5575 7.04125 15.7149 6.99656C15.966 6.96289 16.1793 6.96786 16.394 7.10986C16.577 7.30307 16.6212 7.50347 16.6531 7.75901C16.6572 7.7879 16.6613 7.81679 16.6656 7.84656C16.9449 9.88387 16.4559 11.9303 15.2359 13.5884C15.1852 13.6533 15.1339 13.7177 15.0821 13.7817C15.0404 13.8341 15.0404 13.8341 14.9978 13.8876C14.5904 14.3897 14.1277 14.8419 13.6055 15.2231C13.5758 15.2452 13.5461 15.2674 13.5154 15.2901C11.8479 16.4969 9.76898 16.9571 7.74218 16.6485C6.92402 16.5104 6.1433 16.2514 5.41412 15.8559C5.39141 15.8439 5.3687 15.8319 5.3453 15.8196C4.34035 15.2885 3.44796 14.5245 2.7774 13.6059C2.75529 13.5762 2.73317 13.5465 2.71039 13.5158C1.50554 11.851 1.04379 9.76691 1.35205 7.74258C1.5703 6.44933 2.09714 5.24283 2.91803 4.21922C2.9459 4.18418 2.97377 4.14915 3.00249 4.11306C3.41011 3.6111 3.87261 3.15928 4.39459 2.77781C4.42228 2.75692 4.44997 2.73603 4.4785 2.7145C6.07915 1.54404 8.01595 1.1195 9.96905 1.31223Z"
      fill="#4A4A4A"
    />
    <path
      d="M8.96681 4.48075C9.03269 4.47868 9.03269 4.47868 9.0999 4.47658C9.34348 4.47588 9.50038 4.49324 9.6871 4.65614C9.82969 4.81096 9.88362 4.99516 9.87867 5.20365C9.844 5.44026 9.74248 5.57076 9.56007 5.72C9.45533 5.79096 9.36536 5.80571 9.24215 5.80872C8.25446 5.84043 7.42731 6.07423 6.71461 6.78568C6.69055 6.80933 6.66648 6.83299 6.64169 6.85736C6.05191 7.4761 5.80736 8.3157 5.82705 9.1557C5.86173 9.97729 6.20582 10.7066 6.78492 11.2857C6.80939 11.3101 6.83387 11.3346 6.85908 11.3598C7.46024 11.9259 8.26431 12.1853 9.08007 12.1769C9.93116 12.1506 10.6831 11.8172 11.2849 11.2154C11.3094 11.1909 11.3339 11.1664 11.3591 11.1412C11.9457 10.5182 12.1706 9.7144 12.1826 8.8764C12.1883 8.65654 12.242 8.51439 12.3836 8.34134C12.529 8.22237 12.6634 8.19879 12.8472 8.17874C13.0481 8.19989 13.1945 8.27339 13.3372 8.41605C13.4624 8.61828 13.4772 8.8065 13.4756 9.03787C13.4753 9.08374 13.4753 9.08374 13.4751 9.13054C13.4534 10.3717 12.9806 11.4735 12.0935 12.3404C11.1334 13.2397 9.92298 13.5479 8.63898 13.5106C8.32739 13.4987 8.03287 13.4473 7.73414 13.3599C7.69584 13.3489 7.69584 13.3489 7.65676 13.3376C6.53898 13.0048 5.58569 12.2298 5.02599 11.2088C4.46637 10.1612 4.30442 8.88313 4.64039 7.7349C4.64774 7.70936 4.65509 7.68382 4.66266 7.65751C4.99545 6.53973 5.7705 5.58645 6.79151 5.02675C7.49168 4.65271 8.17891 4.49474 8.96681 4.48075Z"
      fill="#4A4A4A"
    />
    <path
      d="M14.5175 1.36189C14.6445 1.44071 14.7404 1.53964 14.7871 1.68523C14.801 1.76076 14.8048 1.82974 14.8046 1.9065C14.8046 1.93535 14.8046 1.96419 14.8045 1.99392C14.8044 2.02472 14.8042 2.05552 14.804 2.08726C14.8039 2.13495 14.8039 2.13495 14.8038 2.18361C14.8037 2.28497 14.8032 2.38634 14.8028 2.48771C14.8026 2.55651 14.8024 2.62531 14.8023 2.69412C14.8019 2.86262 14.8013 3.03112 14.8006 3.19962C14.8641 3.1988 14.8641 3.1988 14.929 3.19795C15.0869 3.19603 15.2449 3.19483 15.4029 3.19383C15.4711 3.1933 15.5393 3.19258 15.6076 3.19167C15.7059 3.19038 15.8043 3.18979 15.9026 3.18932C15.9329 3.18878 15.9631 3.18824 15.9943 3.18767C16.1862 3.18762 16.3184 3.21355 16.4881 3.30509C16.6609 3.47792 16.724 3.62241 16.7473 3.8632C16.7359 4.19147 16.4987 4.40468 16.2796 4.62084C16.2338 4.66669 16.2338 4.66669 16.1871 4.71346C16.1228 4.77772 16.0583 4.84179 15.9937 4.90571C15.8949 5.00345 15.7969 5.10183 15.6988 5.2003C15.6361 5.2628 15.5734 5.32527 15.5106 5.38769C15.4813 5.41702 15.4521 5.44636 15.422 5.47658C15.3943 5.50382 15.3666 5.53105 15.3381 5.55912C15.314 5.58302 15.2899 5.60692 15.2651 5.63154C15.1503 5.7262 15.0546 5.80373 14.8992 5.79868C14.8048 5.78584 14.7111 5.76982 14.6171 5.75383C13.4281 5.47658 13.4281 5.47658 12.7997 6.03572C12.5592 6.22362 12.3402 6.43445 12.1258 6.65125C12.1057 6.6716 12.0856 6.69195 12.0648 6.71291C11.8151 6.96695 11.5737 7.2283 11.335 7.49266C11.1091 7.74252 10.8771 7.98662 10.6449 8.23068C10.5631 8.31665 10.4814 8.40266 10.3997 8.48871C10.3799 8.50954 10.3601 8.53038 10.3398 8.55184C10.2233 8.67481 10.1079 8.79873 9.99361 8.92371C9.92287 9.00104 9.85181 9.07807 9.78074 9.15511C9.73257 9.20764 9.68492 9.26065 9.63729 9.31368C9.44644 9.5203 9.29865 9.65331 9.0083 9.67593C8.77201 9.64824 8.63057 9.58529 8.46365 9.4091C8.33639 9.2182 8.32523 9.06707 8.34308 8.8444C8.41582 8.57015 8.65712 8.39615 8.85863 8.21336C8.93256 8.14563 9.00632 8.07772 9.08008 8.00982C9.09946 7.99201 9.11884 7.9742 9.1388 7.95586C9.41157 7.7048 9.67935 7.44844 9.94747 7.19244C10.165 6.98507 10.3838 6.77971 10.6068 6.57822C11.733 5.38769 11.8857 5.47658 12.2883 4.23063C12.297 3.91637 12.2756 3.60015 12.2202 3.29049C12.1926 3.12255 12.1856 3.01872 12.2756 2.87003C12.3495 2.76936 12.4287 2.67518 12.5167 2.58648C12.5433 2.55939 12.57 2.5323 12.5974 2.50439C12.6257 2.47618 12.6541 2.44797 12.6832 2.41891C12.7128 2.38912 12.7424 2.35934 12.7729 2.32865C12.8353 2.26609 12.8977 2.20367 12.9603 2.14137C13.0558 2.04617 13.1507 1.95033 13.2455 1.85442C13.3063 1.79352 13.3672 1.73266 13.4281 1.67184C13.4563 1.64327 13.4844 1.61471 13.5135 1.58528C13.8177 1.28481 14.1137 1.16522 14.5175 1.36189Z"
      fill="#4A4A4A"
    />
  </svg>
);

const LocationTagIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 8.25C12 9.90685 10.6569 11.25 9 11.25C7.34315 11.25 6 9.90685 6 8.25C6 6.59315 7.34315 5.25 9 5.25C10.6569 5.25 12 6.59315 12 8.25ZM10.875 8.25C10.875 9.28553 10.0355 10.125 9 10.125C7.96447 10.125 7.125 9.28553 7.125 8.25C7.125 7.21447 7.96447 6.375 9 6.375C10.0355 6.375 10.875 7.21447 10.875 8.25Z"
      fill="#4A4A4A"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.89627 16.0139C4.75664 14.4378 2.58682 11.5984 2.25 8.25C2.25 4.52208 5.27208 1.5 9 1.5C12.7279 1.5 15.75 4.52208 15.75 8.25C15.4158 11.5721 12.9971 14.3931 10.0861 15.9765C9.4061 16.3463 8.58807 16.3612 7.89627 16.0139ZM9.54858 14.9882C9.19085 15.1827 8.76214 15.1897 8.40097 15.0084C5.5732 13.589 3.68692 11.0821 3.37527 8.19419C3.40522 5.11329 5.91202 2.625 9 2.625C12.0879 2.625 14.5946 5.11312 14.6247 8.19387C14.3165 11.0165 12.2218 13.5342 9.54858 14.9882Z"
      fill="#4A4A4A"
    />
  </svg>
);

const OpenPositionsIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M13.9502 5.625C13.9502 7.48896 12.4391 9 10.5752 9C8.71122 9 7.20019 7.48896 7.20019 5.625C7.20019 3.76104 8.71122 2.25 10.5752 2.25C12.4391 2.25 13.9502 3.76104 13.9502 5.625ZM12.8252 5.625C12.8252 6.86764 11.8178 7.875 10.5752 7.875C9.33255 7.875 8.32519 6.86764 8.32519 5.625C8.32519 4.38236 9.33255 3.375 10.5752 3.375C11.8178 3.375 12.8252 4.38236 12.8252 5.625Z"
      fill="#363538"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M15.9752 12.7125C15.9752 14.3901 13.5575 15.75 10.5752 15.75C7.59285 15.75 5.17519 14.3901 5.17519 12.7125C5.17519 11.0349 7.59285 9.675 10.5752 9.675C13.5575 9.675 15.9752 11.0349 15.9752 12.7125ZM14.8502 12.7125C14.8502 12.9643 14.6568 13.4215 13.842 13.8798C13.0625 14.3183 11.9097 14.625 10.5752 14.625C9.24064 14.625 8.08792 14.3183 7.30835 13.8798C6.49352 13.4215 6.30019 12.9643 6.30019 12.7125C6.30019 12.4607 6.49352 12.0035 7.30835 11.5452C8.08792 11.1067 9.24064 10.8 10.5752 10.8C11.9097 10.8 13.0625 11.1067 13.842 11.5452C14.6568 12.0035 14.8502 12.4607 14.8502 12.7125Z"
      fill="#363538"
    />
    <path
      d="M6.8252 3.39917C6.8252 3.1844 6.66496 3 6.4502 3C4.79334 3 3.4502 4.34315 3.4502 6C3.4502 7.65685 4.79334 9 6.4502 9C6.66496 9 6.8252 8.8156 6.8252 8.60083V8.21499C6.8252 8.01991 6.64528 7.875 6.4502 7.875C5.41466 7.875 4.5752 7.03553 4.5752 6C4.5752 4.96447 5.41466 4.125 6.4502 4.125C6.64528 4.125 6.8252 3.98009 6.8252 3.78501V3.39917Z"
      fill="#363538"
    />
    <path
      d="M4.2588 10.1428C4.60772 10.0262 4.9502 10.3008 4.9502 10.6686C4.9502 10.9286 4.77424 11.1528 4.52911 11.2394C4.30134 11.3199 4.09437 11.4109 3.91141 11.5094C3.17726 11.9047 3.0752 12.2623 3.0752 12.375C3.0752 12.4877 3.17726 12.8453 3.91141 13.2406C4.09437 13.3391 4.30134 13.4301 4.52911 13.5106C4.77424 13.5972 4.9502 13.8214 4.9502 14.0814C4.9502 14.4493 4.60772 14.7238 4.2588 14.6072C2.87304 14.1443 1.9502 13.3177 1.9502 12.375C1.9502 11.4323 2.87304 10.6057 4.2588 10.1428Z"
      fill="#363538"
    />
  </svg>
);

const CareerPathChevronDown = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
  >
    <path
      d="M4 6L8 10L12 6"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Skill Checkmark Icon for Career Path
const SkillCheckIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 15 15"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3.125 7.5L6.25 10.625L11.875 5"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Career Path Role Card Tab types
type CareerPathTab = "requirements" | "education" | "skills";

// Career Path Role Card Component
// Variants: gray (current experience), green (vertical progression), blue (lateral), yellow (alternate pathway)
type CareerPathVariant = "gray" | "green" | "blue" | "yellow";

interface CareerPathRoleCardProps {
  roleTitle: string;
  progress: number;
  isNextStep?: boolean;
  salary?: string;
  timeToRole?: string;
  location?: string;
  openPositions?: number;
  variant?: CareerPathVariant;
  // Tab content data - with met/unmet status for future roles
  requirements?: { text: string; met: boolean }[];
  education?: { text: string; met: boolean }[];
  skills?: { name: string; acquired: boolean }[];
}

// Color configurations for each variant
const CAREER_PATH_COLORS: Record<
  CareerPathVariant,
  {
    barColor: string;
    progressColor: string;
    progressTextColor: string;
    badgeColor: string;
    badgeTextColor: string;
  }
> = {
  gray: {
    barColor: "bg-gradient-to-b from-[#E9E9E9] to-[#D9D9D9]",
    progressColor: "#6E6E6E",
    progressTextColor: "#6E6E6E",
    badgeColor: "bg-[#6E6E6E]",
    badgeTextColor: "text-white",
  },
  green: {
    barColor: "bg-gradient-to-b from-[#9CBB8F] to-[#7DA36F]",
    progressColor: "#9CBB8F",
    progressTextColor: "#4A5D42",
    badgeColor: "bg-[#9CBB8F]",
    badgeTextColor: "text-white",
  },
  blue: {
    barColor: "bg-gradient-to-b from-[#8CB5E1] to-[#5A9BD4]",
    progressColor: "#8CB5E1",
    progressTextColor: "#295C8A",
    badgeColor: "bg-[#8CB5E1]",
    badgeTextColor: "text-white",
  },
  yellow: {
    barColor: "bg-gradient-to-b from-[#FFDD73] to-[#E5C55A]",
    progressColor: "#FFDD73",
    progressTextColor: "#8A6B2A",
    badgeColor: "bg-[#FFDD73]",
    badgeTextColor: "text-white",
  },
};

const CareerPathRoleCard = ({
  roleTitle,
  progress,
  isNextStep = false,
  salary,
  timeToRole,
  location,
  openPositions,
  variant = "gray",
  requirements = [],
  education = [],
  skills = [],
}: CareerPathRoleCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<CareerPathTab>("requirements");
  const colors = CAREER_PATH_COLORS[variant];

  // Refs for tab indicator sliding animation
  const tabsContainerRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<Record<CareerPathTab, HTMLButtonElement | null>>(
    {
      requirements: null,
      education: null,
      skills: null,
    },
  );
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  // Update indicator position when activeTab changes
  React.useEffect(() => {
    const activeTabEl = tabRefs.current[activeTab];
    const container = tabsContainerRef.current;
    if (activeTabEl && container) {
      const containerRect = container.getBoundingClientRect();
      const tabRect = activeTabEl.getBoundingClientRect();
      setIndicatorStyle({
        left: tabRect.left - containerRect.left,
        width: tabRect.width,
      });
    }
  }, [activeTab, isExpanded]);

  // Use API/passed-in data only; no mock fallbacks
  const displayRequirements = [
    ...(requirements && requirements.length > 0 ? requirements : []),
  ].sort((a, b) => (b.met ? 1 : 0) - (a.met ? 1 : 0));
  const displayEducation = [
    ...(education && education.length > 0 ? education : []),
  ].sort((a, b) => (b.met ? 1 : 0) - (a.met ? 1 : 0));
  const displaySkills = [...(skills.length > 0 ? skills : [])].sort(
    (a, b) => (b.acquired ? 1 : 0) - (a.acquired ? 1 : 0),
  );

  // Calculate met counts for each tab
  const requirementsMet = displayRequirements.filter((r) => r.met).length;
  const requirementsTotal = displayRequirements.length;
  const educationMet = displayEducation.filter((e) => e.met).length;
  const educationTotal = displayEducation.length;
  const skillsMet = displaySkills.filter((s) => s.acquired).length;
  const skillsTotal = displaySkills.length;

  // Tabs with count for future roles (colored variants show count, gray variant doesn't)
  const showCount = variant !== "gray";
  const tabs: {
    key: CareerPathTab;
    label: string;
    met?: number;
    total?: number;
  }[] = [
    {
      key: "requirements",
      label: "Requirements",
      met: requirementsMet,
      total: requirementsTotal,
    },
    {
      key: "education",
      label: "Education & Certifications",
      met: educationMet,
      total: educationTotal,
    },
    { key: "skills", label: "My Skills", met: skillsMet, total: skillsTotal },
  ];

  return (
    <div className="relative bg-white border border-[#D9D9D9] rounded-[10px] overflow-hidden">
      {/* Color Bar on Left */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-[8px] ${colors.barColor} rounded-l-[10px]`}
      />

      {/* Card Content */}
      <div className="flex items-center gap-6 px-16 py-6 pl-[72px]">
        {/* Progress Circle */}
        <div className="relative w-[62px] h-[62px] flex items-center justify-center shrink-0">
          <svg width="62" height="62" viewBox="0 0 62 62" className="absolute">
            {/* Background circle */}
            <circle
              cx="31"
              cy="31"
              r="27"
              stroke="#E5E7EB"
              strokeWidth="4"
              fill="none"
            />
            {/* Progress arc */}
            <circle
              cx="31"
              cy="31"
              r="27"
              stroke={colors.progressColor}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${progress * 1.696} 169.6`}
              transform="rotate(-90 31 31)"
            />
          </svg>
          {/* Inner white circle with percentage */}
          <div className="w-[46px] h-[46px] rounded-full bg-white flex items-center justify-center">
            <span
              className="text-[16px] font-semibold font-[family-name:var(--font-be-vietnam-pro)]"
              style={{ color: colors.progressTextColor }}
            >
              {progress}%
            </span>
          </div>
        </div>

        {/* Role Info */}
        <div className="flex-1 flex flex-col gap-3">
          {/* Header with Title and Badge */}
          <div className="flex items-center gap-6">
            <h4 className="text-[20px] font-semibold text-[#001A32] font-[family-name:var(--font-lexend)]">
              {roleTitle}
            </h4>
            {/* Next Step badge shows for all colored variants (future roles) */}
            {variant !== "gray" && (
              <span
                className={`px-3 py-2 rounded-full text-[12px] font-semibold font-[family-name:var(--font-lexend)] ${colors.badgeColor} ${colors.badgeTextColor}`}
              >
                Next Step
              </span>
            )}
          </div>

          {/* Tags Row */}
          <div className="flex flex-wrap items-center gap-2">
            {salary && (
              <span className="inline-flex items-center gap-1 px-[6px] py-1 border border-[#CBCBCB] rounded-[4px] text-[12px] text-[#4A4A4A] font-[family-name:var(--font-lexend)] tracking-[-0.48px]">
                <SalaryTagIcon />
                {salary}
              </span>
            )}
            {timeToRole && (
              <span className="inline-flex items-center gap-1 px-[6px] py-1 border border-[#CBCBCB] rounded-[4px] text-[12px] text-[#4A4A4A] font-[family-name:var(--font-lexend)] tracking-[-0.48px]">
                <TimeToRoleIcon />
                {timeToRole}
              </span>
            )}
            {location && (
              <span className="inline-flex items-center gap-1 px-[6px] py-1 border border-[#CBCBCB] rounded-[4px] text-[12px] text-[#4A4A4A] font-[family-name:var(--font-lexend)] tracking-[-0.48px]">
                <LocationTagIcon />
                {location}
              </span>
            )}
            {openPositions !== undefined && (
              <span className="inline-flex items-center gap-1 px-[6px] py-1 border border-[#CBCBCB] rounded-[4px] text-[12px] text-[#4A4A4A] font-[family-name:var(--font-lexend)] tracking-[-0.48px] underline">
                <OpenPositionsIcon />
                {openPositions} open positions
              </span>
            )}
          </div>
        </div>

        {/* View/Hide Role Info Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-12 pl-9 pr-6 py-0 h-[44px] bg-[#F4F4F4] rounded-full shrink-0"
        >
          <span className="text-[14px] font-medium text-[#001A32] font-[family-name:var(--font-lexend)] w-[95px] text-center">
            {isExpanded ? "Hide role info" : "View role info"}
          </span>
          <CareerPathChevronDown isOpen={isExpanded} />
        </button>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-16 pb-6 pl-[72px]">
          <div className="flex flex-col gap-4">
            {/* Tabs */}
            <div className="relative" ref={tabsContainerRef}>
              <div className="flex items-center gap-16">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    ref={(el) => {
                      tabRefs.current[tab.key] = el;
                    }}
                    onClick={() => setActiveTab(tab.key)}
                    className="flex items-center gap-2 py-2 text-[14px] font-semibold font-[family-name:var(--font-lexend)] transition-colors text-[#001A32]"
                  >
                    <span>{tab.label}</span>
                    {/* Purple count indicator for future roles */}
                    {showCount &&
                      tab.met !== undefined &&
                      tab.total !== undefined && (
                        <span
                          className={`text-[14px] font-normal font-[family-name:var(--font-lexend)] text-[#8C72FF] transition-opacity duration-200 ${activeTab === tab.key ? "opacity-100" : "opacity-0"}`}
                        >
                          ({tab.met}/{tab.total})
                        </span>
                      )}
                  </button>
                ))}
              </div>
              {/* Gray separator line - full width */}
              <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#E5E5E5]" />
              {/* Sliding black indicator */}
              <div
                className="absolute bottom-0 h-[4px] bg-[#001A32] rounded-full transition-all duration-300 ease-out"
                style={{
                  left: indicatorStyle.left,
                  width: indicatorStyle.width,
                  transform: "translateY(1.5px)",
                }}
              />
            </div>

            {/* Tab Content */}
            {/* For gray variant (current experience), all items show as fully met */}
            <div className="bg-[#FCFCFC] rounded-[8px] p-3 min-h-[150px]">
              {/* Requirements Tab */}
              {activeTab === "requirements" && (
                <ul className="flex flex-col gap-2">
                  {displayRequirements.map((req, index) => (
                    <li
                      key={index}
                      className={`text-[14px] font-medium font-[family-name:var(--font-be-vietnam-pro)] list-disc ml-5 ${
                        variant === "gray" || req.met
                          ? "text-[#4A4A4A]"
                          : "text-[#CBCBCB]"
                      }`}
                    >
                      {req.text}
                    </li>
                  ))}
                </ul>
              )}

              {/* Education Tab */}
              {activeTab === "education" && (
                <ul className="flex flex-col gap-2">
                  {displayEducation.map((edu, index) => (
                    <li
                      key={index}
                      className={`text-[14px] font-medium font-[family-name:var(--font-be-vietnam-pro)] list-disc ml-5 ${
                        variant === "gray" || edu.met
                          ? "text-[#4A4A4A]"
                          : "text-[#CBCBCB]"
                      }`}
                    >
                      {edu.text}
                    </li>
                  ))}
                </ul>
              )}

              {/* Skills Tab */}
              {activeTab === "skills" && (
                <div className="flex flex-wrap gap-4">
                  {displaySkills.map((skill, index) => {
                    // For gray variant (current experience), all skills show as acquired
                    const isAcquired = variant === "gray" || skill.acquired;
                    return (
                      <div
                        key={index}
                        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[4px] ${
                          isAcquired ? "bg-[#EDE9FF]" : "bg-[#F4F4F4]"
                        }`}
                      >
                        <span
                          className={`text-[12px] font-[family-name:var(--font-be-vietnam-pro)] ${
                            isAcquired
                              ? "font-semibold text-[#4E3AA6]"
                              : "font-medium text-[#4A4A4A]"
                          }`}
                        >
                          {skill.name}
                        </span>
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center ${
                            isAcquired ? "bg-[#8C72FF]" : "bg-[#CBCBCB]"
                          }`}
                        >
                          <SkillCheckIcon />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Collapsible Section Header for Career Path
const CareerPathSectionHeader = ({
  title,
  isOpen,
  onToggle,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
}) => (
  <button
    onClick={onToggle}
    className="w-full flex items-center justify-center gap-6 px-6 py-5 bg-white border border-[#D9D9D9] rounded-[10px]"
  >
    <span className="text-[16px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)] underline">
      {title}
    </span>
    <CareerPathChevronDown isOpen={isOpen} />
  </button>
);

// Career Path Item Component - combines node, progress bar, and card
interface CareerPathItemProps {
  // Card data
  roleTitle: string;
  progress: number;
  isNextStep?: boolean;
  salary?: string;
  timeToRole?: string;
  location?: string;
  openPositions?: number;
  variant?: CareerPathVariant;
  // Tab content data - with met/unmet status for future roles
  requirements?: { text: string; met: boolean }[];
  education?: { text: string; met: boolean }[];
  skills?: { name: string; acquired: boolean }[];
  // Progress node and bar styling
  nodeColor: string;
  topBar?: {
    height?: string;
    background: string;
    isRoundedTop?: boolean;
  };
  bottomBar?: {
    background: string;
    isRoundedBottom?: boolean;
  };
}

const CareerPathItem = ({
  roleTitle,
  progress,
  isNextStep = false,
  salary,
  timeToRole,
  location,
  openPositions,
  variant = "gray",
  requirements,
  education,
  skills,
  nodeColor,
  topBar,
  bottomBar,
}: CareerPathItemProps) => (
  <div className="flex gap-12 items-start">
    {/* Progress Node and Bars - circle at start, line extends to next circle */}
    <div className="flex flex-col items-center w-[23px] self-stretch min-h-0">
      {/* Node at start (aligns with role card top); top bar positioned above */}
      <div className="relative w-[23px] h-[23px] flex items-center justify-center shrink-0">
        {topBar && (
          <div
            className="absolute bottom-full left-1/2 -translate-x-1/2 w-[7px]"
            style={{
              height: topBar.height || "20px",
              background: topBar.background,
            }}
          />
        )}
        <div
          className="w-[23px] h-[23px] rounded-full border-[3px] bg-white"
          style={{ borderColor: nodeColor }}
        />
        <div
          className="absolute w-[9px] h-[9px] rounded-full"
          style={{ backgroundColor: nodeColor }}
        />
      </div>
      {/* Bottom Bar (optional) */}
      {bottomBar && (
        <div
          className={`w-[7px] flex-1 ${bottomBar.isRoundedBottom ? "rounded-b-[10px]" : ""}`}
          style={{
            marginBottom: "-20px",
            paddingBottom: "20px",
            background: bottomBar.background,
          }}
        />
      )}
    </div>
    {/* Card */}
    <div className="flex-1">
      <CareerPathRoleCard
        roleTitle={roleTitle}
        progress={progress}
        isNextStep={isNextStep}
        salary={salary}
        timeToRole={timeToRole}
        location={location}
        openPositions={openPositions}
        variant={variant}
        requirements={requirements}
        education={education}
        skills={skills}
      />
    </div>
  </div>
);

// End Node Component for Career Path
const CareerPathEndNode = ({ color = "#E9E9E9" }: { color?: string }) => (
  <div className="flex gap-12 items-start">
    <div className="flex flex-col items-center w-[23px]">
      <div className="relative w-[23px] h-[23px] flex items-center justify-center shrink-0">
        <div
          className="w-[23px] h-[23px] rounded-full border-[3px] bg-white"
          style={{ borderColor: color }}
        />
        <div
          className="absolute w-[9px] h-[9px] rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
    <div className="flex-1" />
  </div>
);

const ResumeIcon = ({ className }: { className?: string }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M8 12.25C7.58579 12.25 7.25 12.5858 7.25 13C7.25 13.4142 7.58579 13.75 8 13.75H16C16.4142 13.75 16.75 13.4142 16.75 13C16.75 12.5858 16.4142 12.25 16 12.25H8Z"
      fill="currentColor"
    />
    <path
      d="M7.25 9C7.25 8.58579 7.58579 8.25 8 8.25H12C12.4142 8.25 12.75 8.58579 12.75 9C12.75 9.41421 12.4142 9.75 12 9.75H8C7.58579 9.75 7.25 9.41421 7.25 9Z"
      fill="currentColor"
    />
    <path
      d="M8 16.25C7.58579 16.25 7.25 16.5858 7.25 17C7.25 17.4142 7.58579 17.75 8 17.75H16C16.4142 17.75 16.75 17.4142 16.75 17C16.75 16.5858 16.4142 16.25 16 16.25H8Z"
      fill="currentColor"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9 2.25C6.37665 2.25 4.25 4.37665 4.25 7V17C4.25 19.6234 6.37665 21.75 9 21.75H15C17.6234 21.75 19.75 19.6234 19.75 17V8.65685C19.75 7.39708 19.2496 6.1889 18.3588 5.2981L16.7019 3.64124C15.8111 2.75045 14.6029 2.25 13.3431 2.25H9ZM5.75 7C5.75 5.20507 7.20507 3.75 9 3.75H13.3431C14.2051 3.75 15.0317 4.09241 15.6412 4.7019L17.2981 6.35876C17.9076 6.96825 18.25 7.7949 18.25 8.65685V17C18.25 18.7949 16.7949 20.25 15 20.25H9C7.20507 20.25 5.75 18.7949 5.75 17V7Z"
      fill="currentColor"
    />
  </svg>
);

const PremiumIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Close Icon for Modal
const CloseIcon = () => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M24 12L12 24M12 12L24 24"
      stroke="#001A32"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Play Icon for Video Player
const PlayIcon = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M8 5.5V22.5L22 14L8 5.5Z"
      fill="white"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Pause Icon for Video Player
const PauseIcon = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M10 5H8V23H10V5Z" fill="white" />
    <path d="M20 5H18V23H20V5Z" fill="white" />
  </svg>
);

// Replay 10s Icon
const Replay10Icon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeDasharray="4 2"
    />
    <path d="M12 6V2L8 5L12 8V6Z" fill="white" />
    <text
      x="12"
      y="15"
      textAnchor="middle"
      fill="white"
      fontSize="8"
      fontFamily="Be Vietnam Pro"
    >
      10
    </text>
  </svg>
);

// Forward 10s Icon
const Forward10Icon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeDasharray="4 2"
    />
    <path d="M12 6V2L16 5L12 8V6Z" fill="white" />
    <text
      x="12"
      y="15"
      textAnchor="middle"
      fill="white"
      fontSize="8"
      fontFamily="Be Vietnam Pro"
    >
      10
    </text>
  </svg>
);

// TalenaAIIcon removed - currently unused (using /Talena-AI-Icon.svg instead)

// Video Resume Modal Component
interface VideoResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: {
    title: string;
    updatedAt: string;
    summary: string;
    duration: string;
  } | null;
  userName: string;
}

const VideoResumeModal = ({
  isOpen,
  onClose,
  video,
  userName,
}: VideoResumeModalProps) => {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime] = useState("0:02");
  const [remainingTime] = useState("-1:00");
  const [progress] = useState(3); // percentage

  if (!isOpen || !video) return null;

  // Chat transcript data
  const chatMessages = [
    {
      sender: "ai",
      message: `${userName}, tell me more about this new skill that you've acquired.`,
    },
    {
      sender: "user",
      message:
        "I worked with a multidisciplinary team to adapt a care plan for a teenager with cystic fibrosis, making sure their treatments fit around school and social activities without compromising their health. I kept timely, detailed records of their lung function, weight, and adherence, which helped us catch subtle signs of decline early. This allowed us to adjust their plan quickly and keep them active in school and with friends.",
    },
    {
      sender: "ai",
      message: "How will you use this skill in your future roles?",
    },
    {
      sender: "user",
      message:
        "The experience reinforced for me how accurate documentation isn't just paperwork — it's a tool that directly impacts patient outcomes, and it's something I consistently bring to my practice.",
    },
    {
      sender: "ai",
      message:
        "Thank you for sharing! I will now generate a summary of your skills.",
    },
  ];

  const handleUpdateClick = () => {
    onClose();
    router.push(contextVideoResumeEntryPath());
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />

      {/* Modal - Laptop: 960x720, Desktop: 1280x880 */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-8">
        <div
          className="bg-white rounded-[24px] w-full max-w-[960px] 2k:max-w-[1280px] h-[720px] 2k:h-[880px] relative overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Title Section - Laptop: 36px padding, Desktop: 48px */}
          <div className="absolute top-[36px] 2k:top-[48px] left-[36px] 2k:left-[48px] right-[36px] 2k:right-[48px] flex items-start justify-between">
            <div className="flex flex-col gap-1 2k:gap-2">
              <h2 className="text-[24px] 2k:text-[32px] font-semibold text-[#001A32] font-[family-name:var(--font-lexend)]">
                {userName}&apos;s video resume
              </h2>
              <p className="text-[12px] 2k:text-[18px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)]">
                Updated {video.updatedAt}
              </p>
            </div>
            <button
              onClick={onClose}
              className="hover:bg-gray-100 rounded-full p-1 transition-colors"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Video Player - Laptop: 540x378, Desktop: 830x484 */}
          <div className="absolute top-[110px] 2k:top-[138px] left-[36px] 2k:left-[48px] w-[540px] 2k:w-[830px] h-[378px] 2k:h-[484px]">
            {/* Video Thumbnail */}
            <div className="w-full h-full rounded-[12px] overflow-hidden bg-white relative">
              {/* Video Content - Laptop */}
              <img
                src="/VideoLaptop.png"
                alt="Video Resume"
                className="absolute inset-0 w-full h-full object-cover 2k:hidden"
              />
              {/* Video Content - Desktop */}
              <img
                src="/VideoDesktop.png"
                alt="Video Resume"
                className="absolute inset-0 w-full h-full object-cover hidden 2k:block"
              />

              {/* Gradient overlay at bottom only - for player controls visibility */}
              <div className="absolute bottom-0 left-0 right-0 h-[107px] bg-gradient-to-t from-black/70 to-transparent rounded-b-[12px]" />

              {/* Player Controls */}
              <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
                {/* Progress Bar */}
                <div className="relative">
                  <div className="flex justify-between text-[12px] text-white font-[family-name:var(--font-be-vietnam-pro)] mb-1">
                    <span>{currentTime}</span>
                    <span>{remainingTime}</span>
                  </div>
                  <div className="h-[4px] bg-white/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Play Controls */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="hover:opacity-80 transition-opacity"
                  >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                  </button>
                  <div className="flex items-center gap-3">
                    <button className="hover:opacity-80 transition-opacity">
                      <Replay10Icon />
                    </button>
                    <button className="hover:opacity-80 transition-opacity">
                      <Forward10Icon />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Talena AI Chat Box - Laptop: 318x514, Desktop: 318x614 */}
          <div className="absolute top-[110px] 2k:top-[138px] right-[36px] 2k:right-[48px] w-[318px] h-[514px] 2k:h-[614px] bg-[#F6F6F6] rounded-[12px] p-4 flex flex-col">
            {/* Header */}
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/Talena-AI-Icon.svg"
                alt="Pivotor AI"
                className="w-5 h-5"
              />
              <span className="text-[20px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                Pivotor AI
              </span>
            </div>

            {/* Chat Messages - hide scrollbar but keep scrollable */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {chatMessages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[254px] p-3 text-[12px] leading-[1.5] font-[family-name:var(--font-be-vietnam-pro)] ${
                      msg.sender === "user"
                        ? "bg-[#8C72FF] text-white rounded-tl-[17px] rounded-tr-[17px] rounded-bl-[17px]"
                        : "bg-white text-[#001A32] rounded-tl-[17px] rounded-tr-[17px] rounded-br-[17px]"
                    }`}
                  >
                    {msg.message}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Summary Section - Laptop: top-512 w-540, Desktop: top-658 w-830 */}
          <div className="absolute top-[512px] 2k:top-[658px] left-[36px] 2k:left-[48px] w-[540px] 2k:w-[830px] flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <img
                src="/Talena-AI-Icon.svg"
                alt="Pivotor AI"
                className="w-6 h-6"
              />
              <span className="text-[20px] font-bold text-[#8C72FF] font-[family-name:var(--font-be-vietnam-pro)]">
                AI Summary
              </span>
            </div>
            <div className="bg-[rgba(212,212,212,0.2)] rounded-[12px] p-3 flex items-center">
              <p className="text-[14px] text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)] leading-normal">
                <span className="font-light">
                  {userName} excels in pediatric care,{" "}
                </span>
                <span className="font-medium italic text-[#8C72FF]">
                  combining collaborative care planning
                </span>
                <span className="font-light">, </span>
                <span className="font-medium italic text-[#8C72FF]">
                  precise documentation
                </span>
                <span className="font-light">, and </span>
                <span className="font-medium italic text-[#8C72FF]">
                  patient-centered decision-making
                </span>
                <span className="font-light">
                  {" "}
                  to catch issues early and improve outcomes.
                </span>
              </p>
            </div>
          </div>

          {/* Buttons Container - Laptop: bottom-36, Desktop: bottom-48 */}
          <div className="absolute bottom-[36px] 2k:bottom-[48px] right-[36px] 2k:right-[48px] flex gap-3">
            {/* Update Button - Laptop: 120x36, Desktop: 180x44 */}
            <button
              onClick={handleUpdateClick}
              className="w-[120px] 2k:w-[180px] h-[36px] 2k:h-[44px] bg-[#46E9D9] rounded-full flex items-center justify-center hover:bg-[#3dd4c5] transition-colors"
            >
              <span className="text-[12px] 2k:text-[14px] font-medium text-[#001A32] font-[family-name:var(--font-lexend)]">
                Update
              </span>
            </button>
            {/* Delete Button - Laptop only visible, same size as Update */}
            <button className="w-[120px] 2k:w-[180px] h-[36px] 2k:h-[44px] bg-white border-[1.5px] border-[#CBCBCB] rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors">
              <span className="text-[12px] 2k:text-[14px] font-medium text-[#001A32] font-[family-name:var(--font-lexend)]">
                Delete
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

// Small Location Icon for Experience Entry
const SmallLocationIcon = () => (
  <svg
    width="6"
    height="6"
    viewBox="0 0 6 6"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3 3.25C3.41421 3.25 3.75 2.91421 3.75 2.5C3.75 2.08579 3.41421 1.75 3 1.75C2.58579 1.75 2.25 2.08579 2.25 2.5C2.25 2.91421 2.58579 3.25 3 3.25Z"
      stroke="#6E6E6E"
      strokeWidth="0.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3 5.5C4 4.5 5 3.64 5 2.5C5 1.39543 4.10457 0.5 3 0.5C1.89543 0.5 1 1.39543 1 2.5C1 3.64 2 4.5 3 5.5Z"
      stroke="#6E6E6E"
      strokeWidth="0.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Image with Fallback Component - handles image load errors with React state
interface ImageWithFallbackProps {
  src?: string;
  alt?: string;
  fallbackText?: string;
  className?: string;
}

const ImageWithFallback = ({
  src,
  alt = "",
  fallbackText = "",
  className = "",
}: ImageWithFallbackProps) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <span className="text-[10px] text-gray-400 text-center px-1">
          {fallbackText}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
    />
  );
};

// Work Experience Entry Component
interface WorkExperienceEntryProps {
  logo: string;
  jobTitle: string;
  company: string;
  location: string;
  dateRange: string;
  duration: string;
  skills: string[];
}

const WorkExperienceEntry = ({
  logo,
  jobTitle,
  company,
  location,
  dateRange,
  duration,
  skills,
}: WorkExperienceEntryProps) => (
  <div className="flex flex-col gap-4">
    {/* Experience Header */}
    <div className="flex gap-6 items-start">
      {/* Company Logo */}
      <div className="w-[64px] h-[64px] rounded-[5px] overflow-hidden flex-shrink-0 bg-white shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]">
        <ImageWithFallback
          src={logo}
          alt={company}
          fallbackText={company.split(" ")[0]}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Experience Information */}
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex flex-col gap-1">
          <h4 className="text-[16px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
            {jobTitle}
          </h4>
          <p className="text-[14px] text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
            {company}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <SmallLocationIcon />
          <span className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)]">
            {location}
          </span>
        </div>
      </div>

      {/* Duration */}
      <div className="flex items-center gap-1 text-[12px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] whitespace-nowrap">
        <span>{dateRange}</span>
        <span>·</span>
        <span>{duration}</span>
      </div>
    </div>

    {/* Transferable Skills */}
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        <img
          src="/Talena-AI-Icon.svg"
          alt="Talena AI"
          className="h-[11px] w-auto"
        />
        <span className="text-[12px] font-medium text-[#8C72FF] font-[family-name:var(--font-be-vietnam-pro)]">
          Transferable Skills
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill, index) => (
          <SkillTag key={index} skill={skill} size="sm" />
        ))}
      </div>
    </div>
  </div>
);

// Time Icon for Video Card
const TimeIcon = () => (
  <svg
    width="10"
    height="10"
    viewBox="0 0 10 10"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M5 9C7.20914 9 9 7.20914 9 5C9 2.79086 7.20914 1 5 1C2.79086 1 1 2.79086 1 5C1 7.20914 2.79086 9 5 9Z"
      stroke="#001A32"
      strokeWidth="0.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5 3V5L6.5 5.75"
      stroke="#001A32"
      strokeWidth="0.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Play Icon for Video Thumbnail
const PlayIconSmall = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M5 3L12 8L5 13V3Z" fill="#001A32" />
  </svg>
);

// Voice Note Icon for Audio Section
const VoiceNoteIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 3V21"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6 8V16"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18 8V16"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3 11V13"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21 11V13"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 6V18"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15 6V18"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Video Icon for Section Header
const VideoSectionIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="3"
      y="5"
      width="14"
      height="14"
      rx="2"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17 9L21 7V17L17 15"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Text Resume Icon for Section Header
const TextResumeIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4 21V8C4 6.89543 4.89543 6 6 6H18C19.1046 6 20 6.89543 20 8V16C20 17.1046 19.1046 18 18 18H8L4 21Z"
      stroke="#001A32"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Add Resume Button Component
const AddResumeButton = () => (
  <button className="flex items-center gap-0.5 h-[30px] px-2 pr-3 bg-white border border-[#46E9D9] rounded-full hover:bg-[#F0FDFC] transition-colors">
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 6V14M6 10H14"
        stroke="#001A32"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <span className="text-[12px] font-medium text-[#001A32] font-[family-name:var(--font-lexend)]">
      Add resume
    </span>
  </button>
);

// Video Resume Card Component
interface VideoResumeCardProps {
  thumbnail: string;
  title: string;
  updatedAt: string;
  summary: string;
  duration: string;
  showUpdateBadge?: boolean;
  onClick?: () => void;
}

const VideoResumeCard = ({
  thumbnail,
  title,
  updatedAt,
  summary,
  duration,
  showUpdateBadge,
  onClick,
}: VideoResumeCardProps) => (
  <div
    className="flex gap-4 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors"
    onClick={onClick}
  >
    {/* Video Thumbnail - 120x120 */}
    <div className="relative w-[120px] h-[120px] rounded-[13px] overflow-hidden flex-shrink-0 bg-gray-100">
      {/* Thumbnail Image */}
      <img
        src={thumbnail}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30 opacity-70" />

      {/* Play Button - centered */}
      {/* <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36px] h-[36px] bg-white/75 backdrop-blur-[0.68px] rounded-full flex items-center justify-center">
        <PlayIconSmall />
      </div> */}

      {/* Time Badge - bottom center */}
      {/* <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-[#f4f4f4] rounded-full px-4 py-[3px] flex items-center gap-1 h-[20px]">
        <TimeIcon />
        <span className="text-[10px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
          {duration}
        </span>
      </div> */}
    </div>

    {/* Content */}
    <div className="flex-1 min-w-0 flex flex-col gap-4 h-[120px]">
      {/* Update Badge */}
      {showUpdateBadge && (
        <span className="inline-block self-start bg-[#DDFFFC] text-[#3D989A] text-[10px] px-3 py-1 rounded-full font-[family-name:var(--font-be-vietnam-pro)]">
          Update Recommended
        </span>
      )}

      {/* Title and Description */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <h4 className="text-[16px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
            {title}
          </h4>
          <p className="text-[10px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)]">
            Updated {updatedAt}
          </p>
        </div>

        {/* AI Summary */}
        <div className="flex gap-2 items-start">
          <img
            src="/Talena-AI-Icon.svg"
            alt="Talena AI"
            className="w-3 h-3 mt-[2px] flex-shrink-0"
          />
          <p className="text-[12px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] leading-[1.2] line-clamp-2">
            {summary}
          </p>
        </div>
      </div>
    </div>
  </div>
);

// Tab type
type ProfileTab = "career" | "resume";

export default function ProfilePage() {
  const { user } = useAuth();
  const { profile, isLoading: profileLoading } = useUserProfile();
  const { badge, isLoading: badgeLoading } = useUserBadge();
  const { analytics, isLoading: analyticsLoading } = useProfileAnalytics();
  const { resume, isLoading: resumeLoading } = useUserResume();
  const { career, isLoading: careerLoading } = useUserCareer();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTab>("resume");
  const [tabIndicatorStyle, setTabIndicatorStyle] = useState<{
    leftPercent: number;
    widthPercent: number;
  } | null>(null);
  const careerTabRef = React.useRef<HTMLButtonElement>(null);
  const resumeTabRef = React.useRef<HTMLButtonElement>(null);
  const tabLineWrapperRef = React.useRef<HTMLDivElement>(null);
  const [workExperienceOpen, setWorkExperienceOpen] = useState(true);
  const [mySkillsOpen, setMySkillsOpen] = useState(true);
  const [educationCertOpen, setEducationCertOpen] = useState(true);
  const [licensesOpen, setLicensesOpen] = useState(true);
  const [autoApply, setAutoApply] = useState(false);
  const [hasCareerPath, setHasCareerPath] = useState(false); // Default to false, will be updated based on API data
  const [currentExperiencesOpen, setCurrentExperiencesOpen] = useState(true);
  const [futureRolesOpen, setFutureRolesOpen] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);

  // Responsive breakpoint detection (Desktop: >1440px, Laptop: ≤1440px)
  React.useEffect(() => {
    const updateBreakpoint = () => {
      setIsDesktop(window.innerWidth > 1440);
    };
    updateBreakpoint();
    window.addEventListener("resize", updateBreakpoint);
    return () => window.removeEventListener("resize", updateBreakpoint);
  }, []);

  // Tab indicator: width as % of line. Figma laptop 1192px → 196/1192 ≈ 16.44%; desktop 1640px scales proportionally.
  const TAB_INDICATOR_WIDTH_PX = 196;
  const TAB_NAV_WIDTH_PX = 1192; // Figma laptop frame width
  const TAB_INDICATOR_WIDTH_PERCENT =
    (TAB_INDICATOR_WIDTH_PX / TAB_NAV_WIDTH_PX) * 100; // ~16.44%

  // Position the tab indicator vector (centered under active tab) on the line
  const updateTabIndicator = React.useCallback(() => {
    const lineEl = tabLineWrapperRef.current;
    const activeBtn =
      activeTab === "career" ? careerTabRef.current : resumeTabRef.current;
    if (!lineEl || !activeBtn) return;
    const lineRect = lineEl.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const btnCenterX = btnRect.left - lineRect.left + btnRect.width / 2;
    const indicatorWidthPx =
      lineRect.width * (TAB_INDICATOR_WIDTH_PERCENT / 100);
    const leftPx = btnCenterX - indicatorWidthPx / 2;
    const leftPercent =
      lineRect.width > 0 ? (leftPx / lineRect.width) * 100 : 0;
    setTabIndicatorStyle({
      leftPercent,
      widthPercent: TAB_INDICATOR_WIDTH_PERCENT,
    });
  }, [activeTab]);

  React.useEffect(() => {
    updateTabIndicator();
    window.addEventListener("resize", updateTabIndicator);
    return () => window.removeEventListener("resize", updateTabIndicator);
  }, [activeTab, updateTabIndicator]);

  React.useEffect(() => {
    const t = setTimeout(updateTabIndicator, 0);
    return () => clearTimeout(t);
  }, [updateTabIndicator]);

  // Check if user has an activated career path
  // TODO: Replace with actual API call when backend endpoint is ready
  // For now, we check if user has completed onboarding as a proxy
  React.useEffect(() => {
    if (!user) return;

    // Use has_completed_onboarding as a proxy for career path activation
    // This should be replaced with actual career path API check when available
    const hasPath = user.has_completed_onboarding === true;
    setHasCareerPath(hasPath);
  }, [user]);

  // Layout spacing values
  // Desktop: 61px spacing, navbar 80px → left = 141px
  // Laptop: 48px spacing, navbar 64px → left = 112px
  const layoutSpacing = isDesktop ? 61 : 48;
  const navbarWidth = isDesktop ? 80 : 64;
  const leftOffset = navbarWidth + layoutSpacing;

  // Video Resume Modal state
  const [selectedVideo, setSelectedVideo] =
    useState<VideoResumeCardProps | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const handleVideoClick = (video: VideoResumeCardProps) => {
    setSelectedVideo(video);
    setIsVideoModalOpen(true);
  };

  const handleCloseVideoModal = () => {
    setIsVideoModalOpen(false);
    setSelectedVideo(null);
  };

  // Skills state for deletion/undo functionality (synced from API when resume loads)
  const [keySkills, setKeySkills] = useState<string[]>([]);
  const [transferableSkills, setTransferableSkills] = useState<string[]>([]);

  // Sync skills from resume when API data loads
  React.useEffect(() => {
    if (resume?.skills?.length) {
      setKeySkills(resume.skills.map((s) => s.skill_name));
    } else {
      setKeySkills([]);
    }
    if (resume?.transferableskills?.length) {
      setTransferableSkills(
        resume.transferableskills.map((s) => s.transferable_skill_name),
      );
    } else {
      setTransferableSkills([]);
    }
  }, [resume]);

  // State for skills expansion
  const [skillsExpanded, setSkillsExpanded] = useState(false);

  // Undo toast state
  const [deletedSkill, setDeletedSkill] = useState<{
    skill: string;
    type: "key" | "transferable";
    index: number;
  } | null>(null);

  // Handle skill deletion
  const handleDeleteSkill = (skill: string, type: "key" | "transferable") => {
    if (type === "key") {
      const index = keySkills.indexOf(skill);
      if (index !== -1) {
        setDeletedSkill({ skill, type, index });
        setKeySkills((prev) => prev.filter((s) => s !== skill));
      }
    } else {
      const index = transferableSkills.indexOf(skill);
      if (index !== -1) {
        setDeletedSkill({ skill, type, index });
        setTransferableSkills((prev) => prev.filter((s) => s !== skill));
      }
    }
  };

  // Handle undo
  const handleUndoDelete = () => {
    if (!deletedSkill) return;

    if (deletedSkill.type === "key") {
      setKeySkills((prev) => {
        const newSkills = [...prev];
        newSkills.splice(deletedSkill.index, 0, deletedSkill.skill);
        return newSkills;
      });
    } else {
      setTransferableSkills((prev) => {
        const newSkills = [...prev];
        newSkills.splice(deletedSkill.index, 0, deletedSkill.skill);
        return newSkills;
      });
    }
    setDeletedSkill(null);
  };

  // Handle toast dismiss
  const handleToastDismiss = () => {
    setDeletedSkill(null);
  };

  const SKILLS_PREVIEW_COUNT = 6; // Show 6 per category before expansion

  // Use profile data - no fallback to make API status obvious
  const displayName = profile?.full_name || user?.full_name || "";
  const firstName = displayName.split(" ")[0] || "";
  const lastName = displayName.split(" ").slice(1).join(" ") || "";
  const nameWithLastInitial = getFullNameWithLastInitial(displayName, "");
  const fullName = displayName;

  // Location from profile - no fallback
  const locationDisplay =
    profile?.location_city && profile?.location_zip
      ? `${profile.location_city}, ${profile.location_zip}`
      : "";

  // Profile picture
  const profilePictureUrl =
    profile?.profile_picture || user?.profile_picture_url || null;

  // Helper function to format year_of_experience (e.g., 4.1 means "4 years 1 month")
  const formatTotalExperience = (yearOfExp: number | undefined) => {
    if (yearOfExp === undefined || yearOfExp === null) return "";
    const years = Math.floor(yearOfExp);
    const months = Math.round((yearOfExp - years) * 10); // 4.1 -> 1 month, 4.11 -> 11 months
    if (years > 0 && months > 0) {
      return `${years} yr${years > 1 ? "s" : ""} ${months} mo${months > 1 ? "s" : ""}`;
    } else if (years > 0) {
      return `${years} yr${years > 1 ? "s" : ""}`;
    } else if (months > 0) {
      return `${months} mo${months > 1 ? "s" : ""}`;
    }
    return "";
  };

  // Helper function to format date range (handles null end_date as "Present")
  const formatDateRange = (startDate: string, endDate: string | null) => {
    const formatDate = (dateStr: string) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
    };
    const endDateStr = endDate ? formatDate(endDate) : "Present";
    return `${formatDate(startDate)} - ${endDateStr}`;
  };

  // Helper function to calculate duration (handles null end_date using today's date)
  const calculateDuration = (startDate: string, endDate: string | null) => {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date(); // Use today's date if end_date is null
    const months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth());
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    if (years > 0 && remainingMonths > 0) {
      return `${years} yr${years > 1 ? "s" : ""} ${remainingMonths} mo${remainingMonths > 1 ? "s" : ""}`;
    } else if (years > 0) {
      return `${years} yr${years > 1 ? "s" : ""}`;
    } else {
      return `${remainingMonths} mo${remainingMonths > 1 ? "s" : ""}`;
    }
  };

  // Transform API data to UI format - Work Experience
  const apiWorkExperiences: WorkExperienceEntryProps[] =
    resume?.experience?.map((exp) => ({
      logo: exp.employer_logo_url, // API doesn't provide logo
      jobTitle: exp.role_title,
      company: exp.employer_name,
      location: `${exp.employer_city}, ${exp.employer_state}`,
      dateRange: formatDateRange(exp.start_date, exp.end_date),
      duration: calculateDuration(exp.start_date, exp.end_date),
      skills: exp.transferable_skills,
    })) || [];

  // Transform API data to UI format - Education
  const apiEducationData =
    resume?.education?.map((edu) => ({
      logo: edu.education_logo_url, // API doesn't provide logo
      degree: edu.education_level,
      institution: edu.education_institution,
      location: `${edu.institution_city}, ${edu.institution_state}`,
      dateRange: formatDateRange(edu.start_date, edu.end_date),
    })) || [];

  // Transform API data to UI format - Certifications
  const apiCertificationsData =
    resume?.certifications?.map((cert) => ({
      logo: cert.issuer_logo_url, // API doesn't provide logo
      name: cert.certification_type,
      issuer: cert.issuing_organization,
      dateRange: formatDateRange(cert.issuance_date, cert.expiration_date),
      verified: cert.verified,
    })) || [];

  // Transform API data to UI format - Licenses
  const apiLicensesData =
    resume?.licenses?.map((lic) => ({
      logo: lic.issuer_logo_url, // API doesn't provide logo
      name: lic.license_type,
      licenseInfo: `${lic.license_number} | ${lic.issuing_authority}`,
      dateRange: formatDateRange(lic.issuance_date, lic.expiration_date),
      verified: lic.verified,
    })) || [];

  // Transform API data to UI format - Skills
  const apiKeySkills = resume?.skills?.map((s) => s.skill_name) || [];
  const apiTransferableSkills =
    resume?.transferableskills?.map((s) => s.transferable_skill_name) || [];

  // Transform API data to UI format - Filter by media_type
  const apiVideoResumes: VideoResumeCardProps[] =
    resume?.video_resumes
      ?.filter((v) => v.media_type === "video")
      .map((v) => ({
        thumbnail: v.media_thumbnail || "/VideoThumbnail3.png",
        title: v.media_title,
        updatedAt: new Date(v.media_updated_at).toLocaleDateString(),
        summary: v.media_summary,
        duration: "", // API doesn't provide duration
      })) || [];

  const apiAudioResumes: VideoResumeCardProps[] =
    resume?.video_resumes
      ?.filter((v) => v.media_type === "audio")
      .map((v) => ({
        thumbnail: v.media_thumbnail || "/Audio_Thumbnail.svg",
        title: v.media_title,
        updatedAt: new Date(v.media_updated_at).toLocaleDateString(),
        summary: v.media_summary,
        duration: "", // API doesn't provide duration
      })) || [];

  const apiTextResumes: VideoResumeCardProps[] =
    resume?.video_resumes
      ?.filter((v) => v.media_type === "text")
      .map((v) => ({
        thumbnail: v.media_thumbnail || "/Text_Thumbnail.svg",
        title: v.media_title,
        updatedAt: new Date(v.media_updated_at).toLocaleDateString(),
        summary: v.media_summary,
        duration: "", // API doesn't provide duration
      })) || [];

  // Use API data only - no mock fallbacks
  const displayWorkExperiences = apiWorkExperiences;
  const displayEducationData = apiEducationData;
  const displayCertificationsData = apiCertificationsData;
  const displayLicensesData = apiLicensesData;
  const displayKeySkills = keySkills;
  const displayTransferableSkills = transferableSkills;
  const displayVideoResumes = apiVideoResumes;
  const displayAudioResumes = apiAudioResumes;
  const displayTextResumes = apiTextResumes;

  // Resume header data from API
  const yearOfExperience = resume?.header?.year_of_experience;
  const resumeCompleteness = resume?.header?.resume_completeness;

  // Helper function to format salary
  const formatSalary = (salary: number) => {
    if (salary >= 1000) {
      return `${Math.round(salary / 1000)}K`;
    }
    return `${salary}`;
  };

  // Helper function to map progression_type to variant
  const getVariantFromProgressionType = (
    progressionType: string,
  ): "green" | "blue" | "yellow" => {
    switch (progressionType?.toLowerCase()) {
      case "vertical":
        return "green";
      case "lateral":
        return "blue";
      case "alternate":
        return "yellow";
      default:
        return "green";
    }
  };

  // Transform API career_history to Current Experiences format
  const apiCurrentExperiences = career?.career_history
    ? Object.values(career.career_history)
        .flat()
        .sort((a, b) => a.row_num - b.row_num)
        .map((item) => ({
          roleTitle: item.role_title,
          progress: item.match_percentage,
          salary: formatSalary(item.salary),
          timeToRole: `${item.years_of_experience} years`,
          location: `${item.employer_name} - ${item.employer_city}, ${item.employer_state}`,
          openPositions: item.number_of_positions,
        }))
    : [];

  // Transform API activated_career_paths to Future Roles format
  const apiFutureRoles = career?.activated_career_paths
    ? career.activated_career_paths
        .sort((a, b) => a.row_num - b.row_num)
        .map((path) => ({
          roleTitle: path.role_title,
          progress: path.match_percentage,
          salary: formatSalary(path.avg_salary),
          timeToRole: `${path.estimated_yoe} years`,
          location:
            path.employer_city && path.employer_state
              ? `${path.employer_city}, ${path.employer_state}`
              : "",
          openPositions: path.number_of_positions,
          variant: getVariantFromProgressionType(path.progression_type) as
            | "green"
            | "blue"
            | "yellow",
          // Transform requirements/education/skills for card expansion
          requirements:
            path.requirements?.map((r) => ({ text: r.title, met: r.value })) ||
            [],
          education: [
            ...(path.education?.map((e) => ({ text: e.title, met: e.value })) ||
              []),
            ...(path.certifications?.map((c) => ({
              text: c.title,
              met: c.value,
            })) || []),
          ],
          skills:
            path.keySkills?.map((s) => ({
              name: s.title,
              acquired: s.value,
            })) || [],
        }))
    : [];

  // Use API data only - no mock fallbacks
  const displayCurrentExperiences = apiCurrentExperiences;
  const displayFutureRoles = apiFutureRoles;

  return (
    <div className="h-screen bg-white">
      <style>{`
        .profile-main-panel {
          border-top-left-radius: 40px;
          border-top-right-radius: 40px;
          border-bottom-left-radius: 0;
          border-bottom-right-radius: 0;
          box-shadow: 0 0 0 1px rgba(0,0,0,0.06);
        }
      `}</style>
      <NavigationBar />
      {/* Fixed wrapper: rounded top-left and top-right only */}
      <div
        className="profile-main-panel fixed flex flex-col overflow-hidden bg-[#FBFBFB]"
        style={{
          top: `${layoutSpacing}px`,
          right: `${layoutSpacing}px`,
          left: `${leftOffset}px`,
          bottom: 0,
          borderTopLeftRadius: 40,
          borderTopRightRadius: 40,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
        }}
      >
        <main className="flex flex-1 flex-col overflow-hidden min-h-0">
          {/* Container: Figma laptop 1192px, desktop 1640px – follows Figma frames */}
          <div className="flex flex-col flex-1 min-h-0 min-w-0 w-full max-w-[100%] laptop:max-w-[640px] laptop:max-w-[768px] desktop:max-w-[1192px] desktop:max-w-[1640px] 2k:max-w-[1640px] mx-auto">
            {/* Single container: header + scrollable content with shared padding */}
            <div className="flex flex-col flex-1 min-h-0 w-full px-4 pt-9 pb-6 laptop:px-6 laptop:pb-7 laptop:px-9 laptop:pb-9">
              {/* Non-scrollable header: profile, tabs, line, dropdown */}
              <div className="flex-shrink-0">
                <div>
                  {/* Profile Header */}
                  <div className="flex gap-9 mb-8">
                    {/* Avatar */}
                    <div className="relative">
                      <div className="w-[168px] h-[168px] rounded-full bg-white shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] p-1">
                        <div className="w-full h-full rounded-full overflow-hidden bg-gray-200">
                          {profilePictureUrl ? (
                            <img
                              src={profilePictureUrl}
                              alt={fullName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-500 px-2 text-center">
                              {nameWithLastInitial || "Profile"}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 flex flex-col gap-6">
                      {/* Name Section */}
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-4">
                          <h1 className="text-[24px] font-bold text-[#001A32] font-[family-name:var(--font-lexend)]">
                            {fullName}
                          </h1>
                          <img
                            src={
                              badge?.is_verified
                                ? "/Badge_Verified.svg"
                                : "/Badge_Unverified.svg"
                            }
                            alt={badge?.is_verified ? "Verified" : "Unverified"}
                            width={20}
                            height={24}
                          />
                          {analytics?.top_performer !== undefined && (
                            <span className="bg-[#A590FD] text-white text-[8px] font-medium px-3 py-1 rounded-[11px] font-[family-name:var(--font-lexend)] h-[18px] flex items-center justify-center">
                              Top {analytics.top_performer}%
                            </span>
                          )}
                        </div>
                        <p className="text-[14px] italic text-[#001A32] font-medium font-[family-name:var(--font-be-vietnam-pro)]">
                          {analytics?.present_title || ""}
                        </p>
                      </div>

                      {/* User Info Section */}
                      <div className="flex flex-col gap-3">
                        {/* Location & Contact Pills */}
                        <div className="flex items-center gap-6">
                          <span className="flex items-center gap-1 bg-[#F4F4F4] rounded-[4px] px-1.5 py-1">
                            <LocationIcon />
                            <span className="text-[12px] text-[#4A4A4A] font-[family-name:var(--font-lexend)]">
                              {locationDisplay}
                            </span>
                          </span>
                          <span className="flex items-center gap-1 bg-[#F4F4F4] rounded-[4px] px-1.5 py-1">
                            <ContactIcon />
                            <span className="text-[12px] text-[#4A4A4A] font-[family-name:var(--font-lexend)] underline">
                              Contact
                            </span>
                          </span>
                        </div>

                        {/* Stats Row */}
                        <div className="flex items-center gap-9">
                          <span className="flex items-center gap-1">
                            <SalaryIcon />
                            <span className="text-[12px] text-[#8C72FF] font-medium font-[family-name:var(--font-be-vietnam-pro)] underline">
                              ↑ {analytics?.market_rate_percentage ?? 0}%
                            </span>
                          </span>
                          <span className="flex items-center gap-1">
                            <UsersIcon />
                            <span className="text-[12px] text-[#8C72FF] font-medium font-[family-name:var(--font-be-vietnam-pro)] underline">
                              ↑ {analytics?.hospital_matches_percentage ?? 0}%
                            </span>
                          </span>
                          <span className="flex items-center gap-1">
                            <FireIcon />
                            <span className="text-[12px] text-[#8C72FF] font-medium font-[family-name:var(--font-be-vietnam-pro)] underline">
                              ↑ {analytics?.clinician_demand_percentage ?? 0}%
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Auto Apply Toggle */}
                      <div className="flex items-center gap-[11px]">
                        <button
                          onClick={() => setAutoApply(!autoApply)}
                          className={`relative w-[35px] h-[16px] rounded-full transition-colors ${
                            autoApply ? "bg-[#46E9D9]" : "bg-[#E2E2E2]"
                          }`}
                          style={{
                            boxShadow:
                              "inset 0px 1px 1.4px 3px rgba(0,0,0,0.1)",
                          }}
                        >
                          <div
                            className={`absolute top-[2px] w-[12px] h-[12px] bg-white rounded-full shadow-[0.35px_0.175px_1.05px_0px_rgba(0,0,0,0.25)] transition-transform ${
                              autoApply
                                ? "translate-x-[21px]"
                                : "translate-x-[2px]"
                            }`}
                          />
                        </button>
                        <span className="text-[14px] text-[#001A32] font-medium font-[family-name:var(--font-be-vietnam-pro)]">
                          Auto Apply for Matching Roles
                        </span>
                      </div>
                    </div>

                    {/* Preferences Button */}
                    <div className="flex items-start gap-3">
                      <button className="flex items-center justify-center gap-2.5 w-[202px] h-[44px] bg-[#E8E3FF] border-[1.5px] border-[#8C72FF] rounded-full text-[14px] font-medium font-[family-name:var(--font-lexend)] text-[#8C72FF] hover:bg-[#DDD6FF] transition-colors">
                        <img
                          src="/Talena-AI-Icon.svg"
                          alt="Talena AI"
                          className="w-[24px] h-[24px]"
                        />
                        My Preferences
                      </button>
                      <button className="w-[44px] h-[44px] rounded-full border-[1.5px] border-[#8A96A1] flex items-center justify-center hover:bg-gray-50 transition-colors">
                        <SettingsIcon />
                      </button>
                    </div>
                  </div>

                  {/* Tab Navigation – 8px gap between buttons and line; width constrained by parent (Figma: 1192px lg, 1640px xl/2xl) */}
                  <div
                    className="flex w-full max-w-full flex-col items-start mb-4 laptop:mb-5 laptop:mb-6"
                    style={{ gap: "12px" }}
                  >
                    {/* Tab Buttons – responsive width, height, gap, text */}
                    <div className="flex items-center gap-4 laptop:gap-6 laptop:gap-8">
                      <button
                        ref={careerTabRef}
                        onClick={() => setActiveTab("career")}
                        className={`flex w-[140px] h-5 laptop:w-[160px] laptop:h-[22px] laptop:w-[180px] laptop:h-6 desktop:w-[200px] items-center gap-1.5 laptop:gap-2 shrink-0 border-b-2 border-transparent pb-1.5 laptop:pb-2 transition-colors ${
                          activeTab === "career"
                            ? "text-[#001A32]"
                            : "text-[#7C8A98] hover:text-[#001A32]"
                        }`}
                      >
                        <CareerPathwaysIcon className="w-[18px] h-[14px] laptop:w-[20px] laptop:h-[15px] laptop:w-[24px] laptop:h-[18px] shrink-0" />
                        <span className="text-[14px] laptop:text-[15px] laptop:text-[16px] font-medium font-[family-name:var(--font-be-vietnam-pro)]">
                          Career Path
                        </span>
                      </button>
                      <button
                        ref={resumeTabRef}
                        onClick={() => setActiveTab("resume")}
                        className={`flex w-[140px] h-5 laptop:w-[160px] laptop:h-[22px] laptop:w-[180px] laptop:h-6 desktop:w-[200px] items-center gap-1.5 laptop:gap-2 shrink-0 border-b-2 border-transparent pb-1.5 laptop:pb-2 transition-colors ${
                          activeTab === "resume"
                            ? "text-[#001A32]"
                            : "text-[#7C8A98] hover:text-[#001A32]"
                        }`}
                      >
                        <ResumeIcon className="w-[18px] h-[18px] laptop:w-[20px] laptop:h-[20px] laptop:w-[24px] laptop:h-[24px] shrink-0" />
                        <span className="text-[14px] laptop:text-[15px] laptop:text-[16px] font-medium font-[family-name:var(--font-be-vietnam-pro)]">
                          Resume
                        </span>
                      </button>
                      {/* Premium tab hidden
                <button
                  onClick={() => setActiveTab("premium")}
                  className={`flex items-center gap-2 pb-2 border-b-2 transition-colors ${
                    activeTab === "premium"
                      ? "border-[#001A32] text-[#001A32]"
                      : "border-transparent text-[#7C8A98] hover:text-[#001A32]"
                  }`}
                >
                  <PremiumIcon />
                  <span className="text-[16px] font-medium font-[family-name:var(--font-be-vietnam-pro)]">
                    Talentix Premium
                  </span>
                </button>
                */}
                    </div>
                    {/* Divider Line with active-tab vector on top – flexes with container width, height 2px */}
                    <div
                      ref={tabLineWrapperRef}
                      className="relative w-full min-w-0"
                    >
                      {/* Grey baseline – fills container width */}
                      <div
                        className="w-full min-w-0 h-[2px] min-h-[2px]"
                        style={{
                          background: "#ECECEC",
                        }}
                        aria-hidden
                      />
                      {/* Dark blue vector: width 196px as % (~18.15%), height 2px to match baseline */}
                      {tabIndicatorStyle && (
                        <div
                          className="absolute bottom-0 transition-all duration-200 ease-out h-[2px]"
                          style={{
                            left: `${tabIndicatorStyle.leftPercent}%`,
                            width: `${tabIndicatorStyle.widthPercent}%`,
                            minHeight: 2,
                            background: "#001A32",
                          }}
                          aria-hidden
                        />
                      )}
                    </div>

                    {/* Career Path: bar below line – "Show all current experiences" + chevron */}
                    {/* {activeTab === "career" && (
  <button
    type="button"
    onClick={() => setCurrentExperiencesOpen(!currentExperiencesOpen)}
    className="flex w-full self-stretch justify-center items-center gap-2
      h-12 px-4
      laptop:h-[52px] laptop:px-6
      laptop:h-[54px] laptop:px-8
      desktop:h-[58px] desktop:px-12
      rounded-[10px] border border-[#D9D9D9] bg-white
      hover:bg-gray-50/80 active:bg-gray-100/80 transition-colors duration-150
      outline-none focus-visible:ring-2 focus-visible:ring-[#8C72FF] focus-visible:ring-offset-2"
  >
    <span
      className="font-[family-name:var(--font-be-vietnam-pro)] text-[16px] font-medium leading-normal underline decoration-solid underline-offset-auto"
      style={{
        color: "#001A32",
        fontStyle: "normal",
        textDecorationLine: "underline",
        textDecorationStyle: "solid",
        textDecorationSkipInk: "none",
        textDecorationThickness: "auto",
        textUnderlinePosition: "from-font",
      }}
    >
      Show all current experiences
    </span>
    <CareerPathChevronDown isOpen={currentExperiencesOpen} />
  </button>
)} */}
                  </div>
                </div>
              </div>

              {/* Scrollable tab content area – padding from single container above */}
              <div className="flex-1 overflow-y-auto min-h-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {/* Resume Tab Content */}
                {activeTab === "resume" && (
                  <div className="flex gap-9 items-start">
                    {/* Left Column - Resume Sections */}
                    <div className="flex-1 min-w-0">
                      {/* Resume Completeness */}
                      <div className="mb-6 flex flex-col items-start gap-[10px] self-stretch px-[36px] py-[20px] rounded-[20px] border-[1.5px] border-[rgba(236,236,236,0.9)] bg-white">
                        <div className="flex items-center gap-2">
                          <img
                            src="/Talena-AI-Icon.svg"
                            alt="Talena AI"
                            className="w-[18px] h-[18px]"
                          />
                          <span className="text-[16px] font-semibold text-[#8C72FF] font-[family-name:var(--font-be-vietnam-pro)]">
                            Your Resume Completeness
                          </span>
                        </div>
                        <div className="w-full h-[8px] bg-[#E8E4FF] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${resumeCompleteness ?? 0}%`,
                              background:
                                "linear-gradient(90deg, #8C72FF 0%, #A590FD 100%)",
                            }}
                          />
                        </div>
                        <div className="w-full flex items-center justify-between">
                          <p className="text-[12px] text-[#9CA3AF] font-[family-name:var(--font-be-vietnam-pro)]">
                            Complete your video resume to reach 100%
                          </p>
                          <span className="text-[12px] text-[#8C72FF] font-medium font-[family-name:var(--font-be-vietnam-pro)]">
                            {resumeCompleteness ?? 0}% Complete
                          </span>
                        </div>
                      </div>

                      {/* Work Experience Section */}
                      <div className="flex flex-col gap-2">
                        {/* Work Experience Header - Separate Card */}
                        <button
                          onClick={() =>
                            setWorkExperienceOpen(!workExperienceOpen)
                          }
                          className="w-full flex items-center justify-between px-9 py-6 bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px]"
                        >
                          <h3 className="text-[24px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                            Work Experience
                          </h3>
                          <ChevronDownIcon isOpen={workExperienceOpen} />
                        </button>

                        {/* Work Experience Content - Separate Card */}
                        {workExperienceOpen && (
                          <div className="bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px] p-9">
                            {/* Total Experience */}
                            <div className="flex items-start justify-between pb-6 border-b border-[#ECECEC]">
                              <div className="flex flex-col gap-2">
                                <p className="text-[14px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                  Total Experience
                                </p>
                                <p className="text-[16px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                  {formatTotalExperience(yearOfExperience) ||
                                    "—"}
                                </p>
                              </div>
                              <button className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                <EditIcon />
                              </button>
                            </div>

                            {/* Experience Entries */}
                            <div className="flex flex-col gap-6 mt-6">
                              {displayWorkExperiences.length > 0 ? (
                                displayWorkExperiences.map((exp, index) => (
                                  <WorkExperienceEntry key={index} {...exp} />
                                ))
                              ) : (
                                <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] py-4">
                                  No work experience added yet. Add your roles
                                  to get started.
                                </p>
                              )}
                            </div>

                            {/* Divider and Show All Link - only show if more than 5 experiences */}
                            {displayWorkExperiences.length > 5 && (
                              <div className="border-t border-[#ECECEC] mt-6 pt-6">
                                {/* Show All Link */}
                                <button className="flex items-center gap-2.5 text-[16px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)] underline hover:text-[#8C72FF] transition-colors">
                                  Show all {displayWorkExperiences.length}{" "}
                                  experience
                                  <ArrowRightIcon />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* My Skills Section */}
                      <div className="flex flex-col gap-2 mt-4">
                        {/* My Skills Header - Separate Card */}
                        <button
                          onClick={() => setMySkillsOpen(!mySkillsOpen)}
                          className="w-full flex items-center justify-between px-9 py-6 bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px]"
                        >
                          <h3 className="text-[24px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                            My Skills
                          </h3>
                          <ChevronDownIcon isOpen={mySkillsOpen} />
                        </button>

                        {/* My Skills Content - Separate Card */}
                        {mySkillsOpen && (
                          <div className="bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px] p-9">
                            {/* Desktop: side by side, Laptop: stacked */}
                            <div
                              className={`flex ${isDesktop ? "flex-row items-start gap-7" : "flex-col gap-6"}`}
                            >
                              {/* Key Skills */}
                              <div className="flex flex-col gap-4 flex-1">
                                <h4 className="text-[16px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                  Key Skills
                                </h4>
                                <div className="flex flex-wrap gap-4 max-w-[476px]">
                                  {displayKeySkills.length > 0 ? (
                                    (skillsExpanded
                                      ? displayKeySkills
                                      : displayKeySkills.slice(
                                          0,
                                          SKILLS_PREVIEW_COUNT,
                                        )
                                    ).map((skill, index) => (
                                      <SkillTag
                                        key={`key-${skill}-${index}`}
                                        skill={skill}
                                        size="lg"
                                        onDelete={(s) =>
                                          handleDeleteSkill(s, "key")
                                        }
                                      />
                                    ))
                                  ) : (
                                    <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] py-2">
                                      No key skills added yet.
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Divider Line - vertical on desktop, horizontal on laptop */}
                              {isDesktop ? (
                                <div className="w-px bg-[#ECECEC] self-stretch" />
                              ) : (
                                <div className="h-px bg-[#ECECEC] w-full" />
                              )}

                              {/* Transferable Skills */}
                              <div className="flex flex-col gap-4 flex-1">
                                <h4 className="text-[16px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                  Transferable Skills
                                </h4>
                                <div className="flex flex-wrap gap-4 max-w-[476px]">
                                  {displayTransferableSkills.length > 0 ? (
                                    (skillsExpanded
                                      ? displayTransferableSkills
                                      : displayTransferableSkills.slice(
                                          0,
                                          SKILLS_PREVIEW_COUNT,
                                        )
                                    ).map((skill, index) => (
                                      <SkillTag
                                        key={`transferable-${skill}-${index}`}
                                        skill={skill}
                                        size="lg"
                                        onDelete={(s) =>
                                          handleDeleteSkill(s, "transferable")
                                        }
                                      />
                                    ))
                                  ) : (
                                    <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] py-2">
                                      No transferable skills added yet.
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Show All Skills Link - only show if skills exceed preview count */}
                            {(displayKeySkills.length > SKILLS_PREVIEW_COUNT ||
                              displayTransferableSkills.length >
                                SKILLS_PREVIEW_COUNT) && (
                              <div className="mt-6 pt-6 border-t border-[#ECECEC]">
                                <button
                                  className="flex items-center gap-2"
                                  onClick={() =>
                                    setSkillsExpanded(!skillsExpanded)
                                  }
                                >
                                  <span className="text-[16px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)] underline underline-offset-2">
                                    {skillsExpanded
                                      ? "Show less"
                                      : `Show all ${displayKeySkills.length + displayTransferableSkills.length} skills`}
                                  </span>
                                  <ArrowRightIcon />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Education & Certifications Section */}
                      <div className="flex flex-col gap-2 mt-4">
                        {/* Education & Certifications Header - Separate Card */}
                        <button
                          onClick={() =>
                            setEducationCertOpen(!educationCertOpen)
                          }
                          className="w-full flex items-center justify-between px-9 py-6 bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px]"
                        >
                          <h3 className="text-[24px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                            Education & Certifications
                          </h3>
                          <ChevronDownIcon isOpen={educationCertOpen} />
                        </button>

                        {/* Education & Certifications Content - Separate Card */}
                        {educationCertOpen && (
                          <div className="bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px] p-9">
                            {/* Education Section */}
                            <div className="flex flex-col gap-6">
                              {/* Education Header */}
                              <div className="flex items-start justify-between">
                                <h4 className="text-[20px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                  Education
                                </h4>
                                <button className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                  <EditIcon />
                                </button>
                              </div>

                              {/* Divider */}
                              <div className="border-t border-[#ECECEC]" />

                              {/* Education Entries */}
                              {displayEducationData.length > 0 ? (
                                displayEducationData.map((edu, index) => (
                                  <div
                                    key={index}
                                    className="flex gap-6 items-start"
                                  >
                                    <div className="flex-1 flex gap-6 items-center">
                                      {/* Institution Logo */}
                                      <div className="w-[64px] h-[64px] rounded-[5px] overflow-hidden flex-shrink-0 bg-white shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]">
                                        <ImageWithFallback
                                          src={edu.logo}
                                          alt={edu.institution}
                                          fallbackText={
                                            edu.institution.split(" ")[0]
                                          }
                                          className="w-full h-full object-cover"
                                        />
                                      </div>

                                      {/* Education Information */}
                                      <div className="flex flex-col gap-1">
                                        <h5 className="text-[16px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                          {edu.degree}
                                        </h5>
                                        <p className="text-[14px] text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                          {edu.institution}
                                        </p>
                                        <div className="flex items-center gap-1">
                                          <SmallLocationIcon />
                                          <span className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)]">
                                            {edu.location}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Date */}
                                    <span className="text-[12px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] whitespace-nowrap">
                                      {edu.dateRange}
                                    </span>
                                  </div>
                                ))
                              ) : (
                                <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] py-4">
                                  No education added yet.
                                </p>
                              )}
                            </div>

                            {/* Certifications Section */}
                            <div className="flex flex-col gap-6 mt-12">
                              {/* Certifications Header */}
                              <div className="flex items-start justify-between">
                                <h4 className="text-[20px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                  Certifications
                                </h4>
                                <button className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                  <EditIcon />
                                </button>
                              </div>

                              {/* Divider */}
                              <div className="border-t border-[#ECECEC]" />

                              {/* Certification Entries */}
                              {displayCertificationsData.length > 0 ? (
                                displayCertificationsData.map((cert, index) => (
                                  <div key={index}>
                                    <div className="flex gap-6 items-start">
                                      <div className="flex-1 flex gap-6 items-center">
                                        {/* Certification Logo */}
                                        <div className="w-[64px] h-[64px] rounded-[5px] overflow-hidden flex-shrink-0 bg-white shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]">
                                          <ImageWithFallback
                                            src={cert.logo}
                                            alt={cert.issuer}
                                            fallbackText={
                                              cert.issuer.split(" ")[0]
                                            }
                                            className="w-full h-full object-contain"
                                          />
                                        </div>

                                        {/* Certification Information */}
                                        <div className="flex flex-col gap-1.5">
                                          <div className="flex flex-col gap-1">
                                            <h5 className="text-[16px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                              {cert.name}
                                            </h5>
                                            <p className="text-[14px] text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                              {cert.issuer}
                                            </p>
                                          </div>
                                          {cert.verified && (
                                            <div className="flex items-center gap-1">
                                              <VerifiedBadgeIcon />
                                              <span className="text-[12px] text-[#9CBB8F] font-[family-name:var(--font-be-vietnam-pro)]">
                                                Verified
                                              </span>
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      {/* Date */}
                                      <span className="text-[12px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] whitespace-nowrap">
                                        {cert.dateRange}
                                      </span>
                                    </div>
                                    {/* Divider between certifications */}
                                    {index <
                                      displayCertificationsData.length - 1 && (
                                      <div className="border-t border-[#ECECEC] mt-6" />
                                    )}
                                  </div>
                                ))
                              ) : (
                                <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] py-4">
                                  No certifications added yet.
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Licenses Section */}
                      <div className="flex flex-col gap-2 mt-4">
                        {/* Licenses Header - Separate Card */}
                        <button
                          onClick={() => setLicensesOpen(!licensesOpen)}
                          className="w-full flex items-center justify-between px-9 py-6 bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px]"
                        >
                          <h3 className="text-[24px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                            Licenses
                          </h3>
                          <ChevronDownIcon isOpen={licensesOpen} />
                        </button>

                        {/* Licenses Content - Separate Card */}
                        {licensesOpen && (
                          <div className="bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px] p-9">
                            <div className="flex flex-col gap-6">
                              {/* Licenses Header */}
                              <div className="flex items-center justify-between">
                                <p className="text-[13px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                  Total {displayLicensesData.length} Licenses
                                </p>
                                <button className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                                  <EditIcon />
                                </button>
                              </div>

                              {/* Divider */}
                              <div className="border-t border-[#ECECEC]" />

                              {/* License Entries */}
                              {displayLicensesData.length > 0 ? (
                                displayLicensesData.map((license, index) => (
                                  <div key={index}>
                                    <div className="flex gap-6 items-start">
                                      {/* License Logo */}
                                      <div className="w-[64px] h-[64px] rounded-[5px] overflow-hidden flex-shrink-0 bg-white shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]">
                                        <ImageWithFallback
                                          src={license.logo}
                                          alt={license.name}
                                          fallbackText="License"
                                          className="w-full h-full object-contain"
                                        />
                                      </div>

                                      {/* License Information */}
                                      <div className="flex-1 flex flex-col gap-1.5">
                                        <div className="flex flex-col gap-1">
                                          <h5 className="text-[16px] font-bold text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                            {license.name}
                                          </h5>
                                          <p className="text-[14px] text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
                                            {license.licenseInfo}
                                          </p>
                                        </div>
                                        {license.verified && (
                                          <div className="flex items-center gap-1">
                                            <VerifiedBadgeIcon />
                                            <span className="text-[12px] text-[#9CBB8F] font-[family-name:var(--font-be-vietnam-pro)]">
                                              Verified
                                            </span>
                                          </div>
                                        )}
                                      </div>

                                      {/* Date */}
                                      <span className="text-[12px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] whitespace-nowrap">
                                        {license.dateRange}
                                      </span>
                                    </div>
                                    {/* Divider between licenses */}
                                    {index < displayLicensesData.length - 1 && (
                                      <div className="border-t border-[#ECECEC] mt-6" />
                                    )}
                                  </div>
                                ))
                              ) : (
                                <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] py-4">
                                  No licenses added yet.
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Sidebar - Other Resumes */}
                    <div className="w-[524px] flex-shrink-0 bg-white border-[1.5px] border-[rgba(236,236,236,0.9)] rounded-[20px] p-9 flex flex-col gap-6">
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <h3 className="text-[24px] font-bold text-[#001A32] font-[family-name:var(--font-lexend)]">
                          Other Resumes
                        </h3>
                        <AddResumeButton />
                      </div>

                      {/* Video Resumes Section */}
                      {displayVideoResumes.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          <div className="flex items-center gap-1.5">
                            <VideoSectionIcon />
                            <span className="text-[14px] font-bold text-black font-[family-name:var(--font-be-vietnam-pro)]">
                              Video Resumes
                            </span>
                          </div>
                          <div className="flex flex-col gap-4">
                            {displayVideoResumes.map((video, index) => (
                              <VideoResumeCard
                                key={index}
                                {...video}
                                onClick={() => handleVideoClick(video)}
                              />
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)]">
                          No video resumes yet.
                        </p>
                      )}

                      {/* Divider - only show if video section exists and audio/text section follows */}
                      {displayVideoResumes.length > 0 &&
                        (displayAudioResumes.length > 0 ||
                          displayTextResumes.length > 0) && (
                          <div className="border-t border-[#ECECEC]" />
                        )}

                      {/* Audio Resumes Section */}
                      {displayAudioResumes.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          <div className="flex items-center gap-1.5">
                            <VoiceNoteIcon />
                            <span className="text-[14px] font-bold text-black font-[family-name:var(--font-be-vietnam-pro)]">
                              Audio Resumes
                            </span>
                          </div>
                          <div className="flex flex-col gap-4">
                            {displayAudioResumes.map((audio, index) => (
                              <VideoResumeCard
                                key={index}
                                {...audio}
                                onClick={() => handleVideoClick(audio)}
                              />
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)]">
                          No audio resumes yet.
                        </p>
                      )}

                      {/* Divider - only show if audio section exists and text section follows */}
                      {displayAudioResumes.length > 0 &&
                        displayTextResumes.length > 0 && (
                          <div className="border-t border-[#ECECEC]" />
                        )}

                      {/* Text Resumes Section */}
                      {displayTextResumes.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          <div className="flex items-center gap-1.5">
                            <TextResumeIcon />
                            <span className="text-[14px] font-bold text-black font-[family-name:var(--font-be-vietnam-pro)]">
                              Text Resumes
                            </span>
                          </div>
                          <div className="flex flex-col gap-4">
                            {displayTextResumes.map((text, index) => (
                              <VideoResumeCard
                                key={index}
                                {...text}
                                onClick={() => handleVideoClick(text)}
                              />
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)]">
                          No text resumes yet.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Career Path Tab Content */}
                {/* {activeTab === "career" && (
  <button
    type="button"
    onClick={() => setCurrentExperiencesOpen(!currentExperiencesOpen)}
    className="flex w-full self-stretch justify-center items-center gap-2
      h-12 px-4
      laptop:h-[52px] laptop:px-6
      laptop:h-[54px] laptop:px-8
      desktop:h-[58px] desktop:px-12
      rounded-[10px] border border-[#D9D9D9] bg-white
      hover:bg-gray-50/80 active:bg-gray-100/80 transition-colors duration-150
      outline-none focus-visible:ring-2 focus-visible:ring-[#8C72FF] focus-visible:ring-offset-2"
  >
    <span
      className="font-[family-name:var(--font-be-vietnam-pro)] text-[16px] font-medium leading-normal underline decoration-solid underline-offset-auto"
      style={{
        color: "#001A32",
        fontStyle: "normal",
        textDecorationLine: "underline",
        textDecorationStyle: "solid",
        textDecorationSkipInk: "none",
        textDecorationThickness: "auto",
        textUnderlinePosition: "from-font",
      }}
    >
      Show all current experiences
    </span>
    <CareerPathChevronDown isOpen={currentExperiencesOpen} />
  </button>
)} */}
                {activeTab === "career" && (
                  <div className="flex flex-col gap-5">
                    {/* Dropdown row with timeline on left */}
                    <div className="flex gap-12">
                      {/* Vertical line only – left of dropdown (no circle) */}
                      <div className="flex flex-col items-center w-[23px]">
                        <div
                          className="w-[7px] flex-1 min-h-[20px]"
                          style={{
                            marginBottom: "-20px",
                            paddingBottom: "20px",
                            background: "rgb(110, 110, 110)",
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <button
                          type="button"
                          onClick={() =>
                            setCurrentExperiencesOpen(!currentExperiencesOpen)
                          }
                          className="flex w-full self-stretch justify-center items-center gap-2
                        h-12 px-4
                        laptop:h-[52px] laptop:px-6
                        laptop:h-[54px] laptop:px-8
                        desktop:h-[58px] desktop:px-12
                        rounded-[10px] border border-[#D9D9D9] bg-white
                        hover:bg-gray-50/80 active:bg-gray-100/80 transition-colors duration-150
                        outline-none focus-visible:ring-2 focus-visible:ring-[#8C72FF] focus-visible:ring-offset-2"
                        >
                          <span
                            className="font-[family-name:var(--font-be-vietnam-pro)] text-[16px] font-medium leading-normal underline decoration-solid underline-offset-auto"
                            style={{
                              color: "#001A32",
                              fontStyle: "normal",
                              textDecorationLine: "underline",
                              textDecorationStyle: "solid",

                              textDecorationSkipInk: "none",
                              textDecorationThickness: "auto",
                              textUnderlinePosition: "from-font",
                            }}
                          >
                            Show all current experiences
                          </span>
                          <CareerPathChevronDown
                            isOpen={currentExperiencesOpen}
                          />
                        </button>
                      </div>
                    </div>
                    {/* Current Experiences Section - always visible */}
                    <div className="flex flex-col gap-5">
                      {displayCurrentExperiences.length > 1 ? (
                        <>
                          {/* Collapsible Header - only show if more than 1 item */}
                          <div className="flex gap-12">
                            <div className="flex flex-col items-center w-[23px]">
                              <div
                                className="w-[7px] flex-1 bg-[#6E6E6E]"
                                style={{
                                  marginBottom: "-20px",
                                  paddingBottom: "20px",
                                }}
                              />
                            </div>
                            <div className="flex-1">
                              <CareerPathSectionHeader
                                title="Show all current experiences"
                                isOpen={currentExperiencesOpen}
                                onToggle={() =>
                                  setCurrentExperiencesOpen(
                                    !currentExperiencesOpen,
                                  )
                                }
                              />
                            </div>
                          </div>

                          {/* Current Experience Cards */}
                          {currentExperiencesOpen &&
                            displayCurrentExperiences.map((exp, index) => (
                              <CareerPathItem
                                key={`current-${index}`}
                                roleTitle={exp.roleTitle}
                                progress={exp.progress}
                                salary={exp.salary}
                                timeToRole={exp.timeToRole}
                                location={exp.location}
                                openPositions={exp.openPositions}
                                variant="gray"
                                nodeColor="#6E6E6E"
                                bottomBar={{
                                  background: "#6E6E6E",
                                }}
                              />
                            ))}
                        </>
                      ) : displayCurrentExperiences.length === 1 &&
                        displayCurrentExperiences[0] ? (
                        /* Single item - no collapsible header */

                        <CareerPathItem
                          roleTitle={displayCurrentExperiences[0].roleTitle}
                          progress={displayCurrentExperiences[0].progress}
                          salary={displayCurrentExperiences[0].salary}
                          timeToRole={displayCurrentExperiences[0].timeToRole}
                          location={displayCurrentExperiences[0].location}
                          openPositions={
                            displayCurrentExperiences[0].openPositions
                          }
                          variant="gray"
                          nodeColor="#6E6E6E"
                          topBar={{
                            height: "20px",
                            background: "#6E6E6E",
                            isRoundedTop: true,
                          }}
                          bottomBar={{
                            background: "#6E6E6E",
                          }}
                        />
                      ) : displayCurrentExperiences.length === 0 ? (
                        <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] py-4 pl-10">
                          No current experiences yet. Complete your career path
                          to see roles here.
                        </p>
                      ) : null}
                    </div>

                    {/* Future Roles Section - with overlay when no career path */}
                    <div className="relative">
                      {/* Zero State Overlay - only covers future roles section */}
                      {!hasCareerPath && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center">
                          {/* Blurred background overlay */}
                          <div
                            className="absolute inset-0 backdrop-blur-[5px]"
                            style={{
                              backgroundImage:
                                "linear-gradient(90deg, rgba(251, 251, 251, 0.35) 0%, rgba(251, 251, 251, 0.35) 100%), linear-gradient(90deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0.5) 100%)",
                            }}
                          />
                          {/* Content */}
                          <div className="relative z-20 flex flex-col items-center gap-6 text-center px-8">
                            {/* Message */}
                            <div className="flex flex-col gap-0">
                              <p
                                className="text-[20px] font-bold text-[#001A32] font-[family-name:var(--font-lexend)] leading-[28px]"
                                style={{
                                  textShadow:
                                    "2px 2px 7px rgba(191, 191, 191, 0.25)",
                                }}
                              >
                                You haven&apos;t picked a career path yet—but
                                that&apos;s okay.
                              </p>
                              <p
                                className="text-[20px] font-normal text-[#001A32] font-[family-name:var(--font-lexend)] leading-[28px]"
                                style={{
                                  textShadow:
                                    "2px 2px 7px rgba(191, 191, 191, 0.25)",
                                }}
                              >
                                We&apos;ll guide you toward roles that match
                                your skills and aspirations.
                              </p>
                            </div>
                            {/* CTA Button - white bg with teal border and shadow */}
                            <button
                              onClick={() => router.push("/career")}
                              className="px-6 py-2.5 bg-white border-[1.5px] border-[#46E9D9] rounded-full text-[15px] font-medium text-[#001A32] font-[family-name:var(--font-lexend)] hover:bg-[#F0FDFC] transition-colors"
                              style={{
                                boxShadow:
                                  "1px 1px 7px 4px rgba(70, 233, 217, 0.35)",
                              }}
                            >
                              Start My Career Path
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Future Roles Content */}
                      <div
                        className={`flex flex-col gap-5 ${!hasCareerPath ? "opacity-30 pointer-events-none" : ""}`}
                      >
                        {displayFutureRoles.length > 1 ? (
                          <>
                            {/* Collapsible Header - only show if more than 1 item */}
                            <div className="flex gap-12">
                              <div className="flex flex-col items-center w-[23px]">
                                <div
                                  className="w-[7px] flex-1"
                                  style={{
                                    marginBottom: "-20px",
                                    paddingBottom: "20px",
                                    background: `linear-gradient(to bottom, #6E6E6E, ${displayFutureRoles[0] ? CAREER_PATH_COLORS[displayFutureRoles[0].variant].progressColor : "#6E6E6E"})`,
                                  }}
                                />
                              </div>
                              <div className="flex-1">
                                <CareerPathSectionHeader
                                  title="Show future role"
                                  isOpen={futureRolesOpen}
                                  onToggle={() =>
                                    setFutureRolesOpen(!futureRolesOpen)
                                  }
                                />
                              </div>
                            </div>

                            {/* Future Role Cards */}
                            {futureRolesOpen &&
                              displayFutureRoles.map((role, index) => {
                                const isLast =
                                  index === displayFutureRoles.length - 1;
                                const currentColor =
                                  CAREER_PATH_COLORS[role.variant]
                                    .progressColor;
                                const nextRole = displayFutureRoles[index + 1];
                                const nextColor = isLast
                                  ? "#E9E9E9"
                                  : nextRole
                                    ? CAREER_PATH_COLORS[nextRole.variant]
                                        .progressColor
                                    : "#E9E9E9";

                                return (
                                  <CareerPathItem
                                    key={`future-${index}`}
                                    roleTitle={role.roleTitle}
                                    progress={role.progress}
                                    isNextStep={index === 0}
                                    salary={role.salary}
                                    timeToRole={role.timeToRole}
                                    location={role.location}
                                    openPositions={role.openPositions}
                                    variant={role.variant}
                                    requirements={role.requirements}
                                    education={role.education}
                                    skills={role.skills}
                                    nodeColor={currentColor}
                                    bottomBar={{
                                      background: `linear-gradient(to bottom, ${currentColor}, ${nextColor})`,
                                      isRoundedBottom: isLast,
                                    }}
                                  />
                                );
                              })}
                          </>
                        ) : displayFutureRoles.length === 1 &&
                          displayFutureRoles[0] ? (
                          /* Single item - no collapsible header */
                          <CareerPathItem
                            roleTitle={displayFutureRoles[0].roleTitle}
                            progress={displayFutureRoles[0].progress}
                            isNextStep={true}
                            salary={displayFutureRoles[0].salary}
                            timeToRole={displayFutureRoles[0].timeToRole}
                            location={displayFutureRoles[0].location}
                            openPositions={displayFutureRoles[0].openPositions}
                            variant={displayFutureRoles[0].variant}
                            requirements={displayFutureRoles[0].requirements}
                            education={displayFutureRoles[0].education}
                            skills={displayFutureRoles[0].skills}
                            nodeColor={
                              CAREER_PATH_COLORS[displayFutureRoles[0].variant]
                                .progressColor
                            }
                            topBar={{
                              height: "20px",
                              background: `linear-gradient(to bottom, #6E6E6E, ${CAREER_PATH_COLORS[displayFutureRoles[0].variant].progressColor})`,
                            }}
                            bottomBar={{
                              background: `linear-gradient(to bottom, ${CAREER_PATH_COLORS[displayFutureRoles[0].variant].progressColor}, #E9E9E9)`,
                              isRoundedBottom: true,
                            }}
                          />
                        ) : displayFutureRoles.length === 0 && hasCareerPath ? (
                          <p className="text-[14px] text-[#6E6E6E] font-[family-name:var(--font-be-vietnam-pro)] py-4 pl-10">
                            No future roles yet. Explore career paths to see
                            recommendations.
                          </p>
                        ) : null}

                        {/* End Node - Light Gray */}
                        <CareerPathEndNode />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Video Resume Modal */}
              <VideoResumeModal
                isOpen={isVideoModalOpen}
                onClose={handleCloseVideoModal}
                video={selectedVideo}
                userName={firstName}
              />

              {/* Undo Toast for skill deletion */}
              {deletedSkill && (
                <UndoToast
                  message={`${deletedSkill.skill} has been removed from your skills`}
                  onUndo={handleUndoDelete}
                  onDismiss={handleToastDismiss}
                  duration={5000}
                />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
