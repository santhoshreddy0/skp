// app/(auth)/chat/page.tsx
"use client";
import * as React from "react";
import { useState, useMemo } from "react";
import { NavigationBar } from "../../features/webapp/components/nav-bar";
import { useConversations } from "../../lib/hooks/useConversations";
import type { FileInfo } from "../../lib/api/endpoints/conversations";

// Icons
const AttachmentIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
    <path
      d="M21.44 11.05l-9.19 9.19a6.003 6.003 0 01-8.49-8.49l9.19-9.19a4.002 4.002 0 015.66 5.66l-9.2 9.19a2.001 2.001 0 11-2.83-2.83l8.49-8.48"
      stroke="#4A4A4A"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AttachmentIconLarge = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M21.44 11.05l-9.19 9.19a6.003 6.003 0 01-8.49-8.49l9.19-9.19a4.002 4.002 0 015.66 5.66l-9.2 9.19a2.001 2.001 0 11-2.83-2.83l8.49-8.48"
      stroke="#363538"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const WalletIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d="M20 7H4C2.89543 7 2 7.89543 2 9V19C2 20.1046 2.89543 21 4 21H20C21.1046 21 22 20.1046 22 19V9C22 7.89543 21.1046 7 20 7Z"
      stroke="#4A4A4A"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 14C16 14.5523 16.4477 15 17 15C17.5523 15 18 14.5523 18 14C18 13.4477 17.5523 13 17 13C16.4477 13 16 13.4477 16 14Z"
      fill="#4A4A4A"
    />
    <path
      d="M17 7V5C17 3.89543 16.1046 3 15 3H5C3.89543 3 3 3.89543 3 5V7"
      stroke="#4A4A4A"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MatchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"
      stroke="#4A4A4A"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LocationIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"
      stroke="#4A4A4A"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="10" r="3" stroke="#4A4A4A" strokeWidth="1.5" />
  </svg>
);

const CheckboxIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="3" width="18" height="18" rx="4" fill="#8C72FF" />
    <path
      d="M9 12l2 2 4-4"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MenuIcon = () => (
  <svg
    className="desktop:w-5 desktop:h-5 2k:w-6 2k:h-6"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <mask
      id="mask0_menu_icon"
      style={{ maskType: "alpha" }}
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="20"
      height="20"
    >
      <rect width="20" height="20" fill="#D9D9D9" />
    </mask>
    <g mask="url(#mask0_menu_icon)">
      <path
        d="M6.25 6.66667V13.3333L9.58333 10L6.25 6.66667ZM4.16667 17.5C3.70833 17.5 3.31597 17.3368 2.98958 17.0104C2.66319 16.684 2.5 16.2917 2.5 15.8333V4.16667C2.5 3.70833 2.66319 3.31597 2.98958 2.98958C3.31597 2.66319 3.70833 2.5 4.16667 2.5H15.8333C16.2917 2.5 16.684 2.66319 17.0104 2.98958C17.3368 3.31597 17.5 3.70833 17.5 4.16667V15.8333C17.5 16.2917 17.3368 16.684 17.0104 17.0104C16.684 17.3368 16.2917 17.5 15.8333 17.5H4.16667ZM13.3333 15.8333H15.8333V4.16667H13.3333V15.8333ZM11.6667 15.8333V4.16667H4.16667V15.8333H11.6667Z"
        fill="#1C1B1F"
      />
    </g>
  </svg>
);

const MessageSentIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path
      d="M20 6L9 17l-5-5"
      stroke="#8C72FF"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MicIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"
      stroke="#363538"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"
      stroke="#363538"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SendIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ClosePanelIcon = () => (
  <svg
    className="desktop:w-5 desktop:h-5 2k:w-6 2k:h-6"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <mask
      id="mask0_close_panel"
      style={{ maskType: "alpha" }}
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="24"
      height="24"
    >
      <rect width="23.3333" height="23.3333" fill="#D9D9D9" />
    </mask>
    <g mask="url(#mask0_close_panel)">
      <path
        d="M11.178 15.5556V7.77786L7.28906 11.6667L11.178 15.5556ZM4.85851 20.4167C4.32378 20.4167 3.86603 20.2264 3.48524 19.8456C3.10446 19.4648 2.91406 19.007 2.91406 18.4723V4.86119C2.91406 4.32647 3.10446 3.86872 3.48524 3.48793C3.86603 3.10714 4.32378 2.91675 4.85851 2.91675H18.4696C19.0043 2.91675 19.4621 3.10714 19.8429 3.48793C20.2237 3.86872 20.4141 4.32647 20.4141 4.86119V18.4723C20.4141 19.007 20.2237 19.4648 19.8429 19.8456C19.4621 20.2264 19.0043 20.4167 18.4696 20.4167H4.85851ZM15.553 18.4723H18.4696V4.86119H15.553V18.4723ZM13.6085 18.4723V4.86119H4.85851V18.4723H13.6085Z"
        fill="#1C1B1F"
      />
    </g>
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="13"
    height="8"
    viewBox="0 0 13 8"
    fill="none"
  >
    <path
      d="M1 1L6.5 6.5L12 1"
      stroke="#1C1B1F"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DownloadIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 16L12 8M12 16L9 13M12 16L15 13M6 20H18"
      stroke="#46E9D9"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PDFIcon = () => (
  <svg width="24" height="30" viewBox="0 0 24 30" fill="none">
    <path
      d="M2.5 0C1.125 0 0.0125 1.125 0.0125 2.5L0 27.5C0 28.875 1.1125 30 2.4875 30H21.5C22.875 30 24 28.875 24 27.5V7.5L16.5 0H2.5Z"
      fill="#E8E8E8"
    />
    <path
      d="M17.75 7.5H24L16.5 0V6.25C16.5 6.9375 17.0625 7.5 17.75 7.5Z"
      fill="#B0B0B0"
    />
    <rect x="0" y="15" width="16" height="10" rx="2" fill="#FF5257" />
    <text
      x="8"
      y="22"
      textAnchor="middle"
      fill="white"
      fontSize="6"
      fontWeight="bold"
      fontFamily="Arial, sans-serif"
    >
      PDF
    </text>
  </svg>
);

// Side Menu Component
const SideMenu = ({
  isOpen,
  contact,
  files,
}: {
  isOpen: boolean;
  contact: Contact;
  files: FileInfo[];
}) => {
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [filesOpen, setFilesOpen] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="desktop:w-[260px] 2k:w-[323px] flex-shrink-0 bg-[#FBFBFB] desktop:px-4 desktop:py-5 2k:p-6 border-l border-[rgba(141,141,141,0.2)] rounded-tr-[30px]">
      <div className="flex flex-col desktop:gap-3 2k:gap-4">
        {/* Header */}
        <div className="flex items-center">
          <p className="font-[family-name:var(--font-lexend)] font-bold text-[18px] text-[#001A32]">
            Menu
          </p>
        </div>

        {/* Content area with smaller gap */}
        <div className="flex flex-col desktop:gap-2 2k:gap-3">
          {/* Profile Card */}
          <div className="bg-white desktop:rounded-[10px] 2k:rounded-[20px] shadow-[1px_1px_2px_0px_rgba(191,191,191,0.2)] desktop:px-8 desktop:py-[27px] 2k:px-[43px] 2k:py-[34px]">
            <div className="flex flex-col desktop:gap-1 2k:gap-2 items-center">
              {contact.avatar ? (
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="desktop:w-[50px] desktop:h-[49px] 2k:w-[65px] 2k:h-[65px] rounded-full object-cover"
                />
              ) : (
                <div className="desktop:w-[50px] desktop:h-[49px] 2k:w-[65px] 2k:h-[65px] rounded-full bg-gradient-to-br from-[#8C72FF] to-[#46E9D9] flex items-center justify-center text-white font-bold desktop:text-xl 2k:text-2xl">
                  {contact.name.charAt(0)}
                </div>
              )}
              <div className="flex flex-col desktop:gap-1 2k:gap-1.5 items-center text-center">
                <p className="font-[family-name:var(--font-lexend)] font-bold desktop:text-[16px] 2k:text-[18px] text-[#001A32]">
                  {contact.name}
                </p>
                <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] text-[#001A32]">
                  {contact.company}
                </p>
              </div>
            </div>
          </div>

          {/* Summary Dropdown */}
          <button
            onClick={() => setSummaryOpen(!summaryOpen)}
            className="bg-white desktop:rounded-[8px] 2k:rounded-[15px] shadow-[1px_1px_2px_0px_rgba(191,191,191,0.2)] desktop:px-6 desktop:py-2 2k:px-6 2k:py-4 w-full desktop:h-[48px] 2k:h-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex gap-2 items-center">
                <img
                  src="/Talena-AI-Icon.svg"
                  width="16"
                  height="16"
                  alt="Talena AI"
                />
                <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium desktop:text-[12px] 2k:text-[16px] text-black">
                  Summary
                </span>
              </div>
              <ChevronDownIcon
                className={`transition-transform ${summaryOpen ? "rotate-180" : ""}`}
              />
            </div>
          </button>

          {/* Files Dropdown */}
          <div className="flex flex-col desktop:gap-1 2k:gap-2">
            <button
              onClick={() => setFilesOpen(!filesOpen)}
              className="bg-white desktop:rounded-[8px] 2k:rounded-[15px] shadow-[1px_1px_2px_0px_rgba(191,191,191,0.2)] desktop:px-6 desktop:py-2 2k:px-[30px] 2k:py-[18px] w-full desktop:h-[48px] 2k:h-auto"
            >
              <div className="flex items-center justify-between">
                <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium desktop:text-[12px] 2k:text-[15px] text-black">
                  Files
                </span>
                <ChevronDownIcon
                  className={`transition-transform ${filesOpen ? "rotate-180" : ""}`}
                />
              </div>
            </button>

            {/* Expanded Files List */}
            {filesOpen && (
              <div className="bg-white desktop:rounded-[8px] 2k:rounded-[20px] shadow-[1px_1px_2px_0px_rgba(191,191,191,0.2)] desktop:px-4 desktop:py-5 2k:px-5 2k:py-6">
                <div className="flex flex-col desktop:gap-3 2k:gap-4">
                  {files.map((file, index) => (
                    <div key={file.name}>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-3 items-center">
                          <PDFIcon />
                          <div className="flex flex-col gap-px">
                            <p className="font-[family-name:var(--font-lexend)] font-bold text-[10px] text-[#001A32] desktop:max-w-[100px] 2k:max-w-[108px] truncate">
                              {file.name}
                            </p>
                            <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] text-[rgba(0,26,50,0.6)]">
                              {file.size}
                            </p>
                          </div>
                        </div>
                        <button className="w-6 h-6 bg-[#EEFFFD] rounded flex items-center justify-center hover:bg-[#d5fff9] transition-colors">
                          <DownloadIcon />
                        </button>
                      </div>
                      {/* Divider - not on last item */}
                      {index < files.length - 1 && (
                        <div className="desktop:w-[207px] 2k:w-[226px] h-[0.5px] bg-[rgba(141,141,141,0.3)] mx-auto desktop:mt-3 2k:mt-4" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Types
interface Contact {
  id: string;
  name: string;
  company: string;
  avatar: string;
  time: string;
  summary: string;
  attachmentCount: number;
  status?: "offer_pending" | "active" | "closed";
  isSelected?: boolean;
}

interface Message {
  id: string;
  sender: "user" | "recruiter";
  content: string;
  time: string;
  attachments?: { name: string; size: string }[];
}

// Contact Card Component
// Laptop (xl): px-4 pt-5 pb-4, name 16px, time 10px
// Desktop (2xl): px-6 py-4, name 18px, time 12px
const ContactCard = ({
  contact,
  onClick,
  isFirst,
}: {
  contact: Contact;
  onClick: () => void;
  isFirst: boolean;
}) => {
  const isSelected = contact.isSelected;

  return (
    <div
      onClick={onClick}
      className={`flex flex-col gap-3 cursor-pointer transition-colors desktop:px-4 desktop:pt-5 desktop:pb-4 2k:px-6 2k:py-4 ${
        isSelected
          ? "bg-[#EEFFFD] border border-[#46E9D9]"
          : "bg-[#FBFBFB] border-b border-[rgba(189,189,189,0.4)] hover:bg-gray-50"
      } ${isSelected && isFirst ? "rounded-tl-[30px]" : ""}`}
    >
      <div className="flex items-start justify-between w-full">
        <div className="flex gap-3 items-center">
          {contact.avatar ? (
            <img
              src={contact.avatar}
              alt={contact.name}
              className="w-[33px] h-[33px] rounded-full object-cover"
            />
          ) : (
            <div className="w-[33px] h-[33px] rounded-full bg-gradient-to-br from-[#8C72FF] to-[#46E9D9] flex items-center justify-center text-white font-bold text-sm">
              {contact.name.charAt(0)}
            </div>
          )}
          <div className="flex flex-col">
            <p className="font-[family-name:var(--font-lexend)] font-bold desktop:text-[16px] 2k:text-[18px] text-[#001A32]">
              {contact.name}
            </p>
            <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[12px] text-[#001A32]">
              {contact.company}
            </p>
          </div>
        </div>
        <p className="font-[family-name:var(--font-lexend)] desktop:text-[10px] 2k:text-[12px] text-[#6E6E6E]">
          {contact.time}
        </p>
      </div>

      <div className="flex items-center justify-between pl-[44px]">
        {contact.status === "offer_pending" ? (
          <div className="bg-[#a590fd] px-[8px] py-[4px] rounded-[11px] flex items-center justify-center">
            <span className="font-[family-name:var(--font-lexend)] font-medium text-[12px] text-white">
              Offer Pending
            </span>
          </div>
        ) : contact.summary ? (
          <div className="flex gap-1 items-center flex-1 overflow-hidden">
            <img
              src="/Talena-AI-Icon.svg"
              width="16"
              height="16"
              alt="Talena AI"
              className="flex-shrink-0"
            />
            <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] text-[#001A32] truncate">
              <span className="font-medium">Summary: </span>
              <span className="text-[rgba(0,26,50,0.6)]">
                {contact.summary}
              </span>
            </p>
          </div>
        ) : (
          <div />
        )}

        {contact.attachmentCount > 0 && (
          <div className="flex items-center gap-1 bg-white px-1.5 py-1 rounded-[11px] shadow-[1px_1px_2px_0px_rgba(191,191,191,0.2)]">
            <AttachmentIcon />
            <span className="font-[family-name:var(--font-lexend)] font-medium text-[10px] text-black">
              {contact.attachmentCount}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// PDF File Component
// On laptop (xl): always use smaller/consistent size regardless of menu state
// On desktop (2xl): use full size
const PDFFile = ({ name, size }: { name: string; size: string }) => (
  <div className="bg-white rounded-[12px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] cursor-pointer hover:shadow-md transition-shadow desktop:px-4 desktop:py-2 2k:px-6 2k:py-3">
    <div className="flex items-center desktop:gap-2 2k:gap-3">
      <div className="flex items-center justify-center desktop:w-[36px] desktop:h-[44px] 2k:w-[36px] 2k:h-[44px]">
        <svg
          className="desktop:w-[29px] desktop:h-[36px] 2k:w-[29px] 2k:h-[36px]"
          viewBox="0 0 29 36"
          fill="none"
        >
          <path
            d="M3.5 0C1.575 0 0.0175 1.575 0.0175 3.5L0 32.5C0 34.425 1.5575 36 3.4825 36H25.5C27.425 36 29 34.425 29 32.5V10.5L18.5 0H3.5Z"
            fill="#E8E8E8"
          />
          <path
            d="M20.25 10.5H29L18.5 0V8.75C18.5 9.7125 19.2875 10.5 20.25 10.5Z"
            fill="#B0B0B0"
          />
          <rect x="0" y="18" width="20" height="12" rx="2" fill="#FF5257" />
          <text
            x="10"
            y="26.5"
            textAnchor="middle"
            fill="white"
            fontSize="7"
            fontWeight="bold"
            fontFamily="Arial, sans-serif"
          >
            PDF
          </text>
        </svg>
      </div>
      <div className="flex flex-col desktop:gap-1 2k:gap-2">
        <p className="font-[family-name:var(--font-lexend)] font-bold text-[#001A32] desktop:text-[14px] 2k:text-[14px]">
          {name}
        </p>
        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[rgba(0,26,50,0.6)] desktop:text-[12px] 2k:text-[12px]">
          {size}
        </p>
      </div>
    </div>
  </div>
);

// Message Component
// On laptop (xl): consistent bubble sizes regardless of menu state
// On desktop (2xl): larger bubbles when menu is closed, smaller when open
const MessageBubble = ({
  message,
  isMenuOpen,
  avatar,
}: {
  message: Message;
  isMenuOpen?: boolean;
  avatar?: string | null;
}) => {
  const isUser = message.sender === "user";

  // Responsive max-width for message bubbles
  // Laptop (xl): always use consistent narrower sizes
  // Desktop (2xl): vary based on menu state
  const getBubbleMaxWidth = () => {
    if (isUser) {
      // User messages: laptop always 450px, desktop 550px when menu open, 660px when closed
      return isMenuOpen
        ? "desktop:max-w-[450px] 2k:max-w-[550px]"
        : "desktop:max-w-[450px] 2k:max-w-[660px]";
    }
    // Recruiter messages: laptop always 520px, desktop 660px always
    return "desktop:max-w-[520px] 2k:max-w-[660px]";
  };

  return (
    <div
      className={`flex items-start ${isUser ? "flex-row-reverse" : ""} desktop:gap-4 2k:gap-4`}
    >
      {/* Avatar */}
      {avatar ? (
        <img
          src={avatar}
          alt={isUser ? "User" : "Recruiter"}
          className="w-[43px] h-[43px] rounded-full object-cover flex-shrink-0"
        />
      ) : (
        <div className="w-[43px] h-[43px] rounded-full bg-gradient-to-br from-[#8C72FF] to-[#46E9D9] flex items-center justify-center text-white font-bold flex-shrink-0">
          {isUser ? "U" : "J"}
        </div>
      )}

      {/* Message Content */}
      <div
        className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}
      >
        <div className="flex gap-2 items-end">
          {isUser && (
            <div className="flex flex-col items-end gap-1">
              <MessageSentIcon />
              <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[10px] text-[rgba(141,141,141,0.82)]">
                {message.time}
              </span>
            </div>
          )}

          <div
            className={`p-3 ${getBubbleMaxWidth()} ${
              isUser
                ? "bg-[#8C72FF] rounded-tl-[16px] rounded-bl-[16px] rounded-br-[16px]"
                : "bg-white rounded-tr-[16px] rounded-bl-[16px] rounded-br-[16px]"
            } shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]`}
          >
            <p
              className={`font-[family-name:var(--font-be-vietnam-pro)] text-[12px] leading-[17px] whitespace-pre-line ${
                isUser ? "text-white" : "text-black"
              }`}
            >
              {message.content}
            </p>
          </div>

          {!isUser && (
            <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[10px] text-[rgba(141,141,141,0.82)]">
              {message.time}
            </span>
          )}
        </div>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex mt-2 desktop:gap-3 2k:gap-3">
            {message.attachments.map((attachment, idx) => (
              <PDFFile
                key={idx}
                name={attachment.name}
                size={attachment.size}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Main Chat Page Component
export default function ChatPage() {
  // Hook for API data
  const {
    conversations,
    selectedConversation,
    selectConversation,
    isLoadingHistory,
    isLoadingDetails,
    error,
  } = useConversations();

  // Existing UI state (unchanged)
  const [messageInput, setMessageInput] = useState("");
  const [notifyBySMS, setNotifyBySMS] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Derive contacts for sidebar list (useMemo for performance)
  const contacts = useMemo(
    () =>
      conversations.map((conv) => ({
        id: conv.conversation_id,
        name: conv.contact.name,
        company: conv.contact.company,
        avatar: conv.contact.avatar || "",
        time: conv.time,
        summary: conv.summary,
        attachmentCount: conv.attachment_count,
        status: conv.status as
          | "offer_pending"
          | "active"
          | "closed"
          | undefined,
        isSelected:
          conv.conversation_id === selectedConversation?.conversation_id,
      })),
    [conversations, selectedConversation],
  );

  // Derive messages for chat area (useMemo for performance)
  const messages = useMemo(
    () =>
      selectedConversation?.messages.map((msg) => ({
        id: msg.message_id,
        sender: msg.sender as "user" | "recruiter",
        content: msg.content,
        time: msg.time,
        attachments: msg.attachments || undefined,
      })) || [],
    [selectedConversation],
  );

  // Derive selectedContact for type compatibility (useMemo for performance)
  const selectedContact = useMemo(() => {
    if (!selectedConversation) return null;
    return {
      id: selectedConversation.conversation_id,
      name: selectedConversation.contact.name,
      company: selectedConversation.contact.company,
      avatar: selectedConversation.contact.avatar || "",
      time: selectedConversation.time,
      summary: selectedConversation.summary,
      attachmentCount: selectedConversation.attachment_count,
      status: selectedConversation.status as
        | "offer_pending"
        | "active"
        | "closed"
        | undefined,
      isSelected: true,
    };
  }, [selectedConversation]);

  const handleSelectContact = (contact: Contact) => {
    selectConversation(contact.id);
  };

  return (
    <div className="min-h-screen bg-white">
      <NavigationBar />

      <main className="pl-[80px]">
        {/* Header */}
        {/* Laptop: 48px from top, 105px from screen left (25px from navbar); Desktop: 64px from top, 64px from navbar */}
        <div className="desktop:pl-[25px] desktop:pt-[48px] 2k:pl-[64px] 2k:pt-16">
          <h1 className="font-[family-name:var(--font-lexend)] font-bold text-[24px] text-[#001A32]">
            Conversations
          </h1>
          <p className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[16px] text-[#001A32] mt-2">
            Your ongoing and past conversations, organized with summaries to
            help you track where things stand.
          </p>
        </div>

        {/* Main Content Area - Responsive dimensions */}
        {/* Desktop: 1712x926, margins 64px; Laptop: 1280x770, margins 48px */}
        {/* Uses top positioning to ensure gray area stays below the header */}
        <div className="fixed bottom-0 desktop:left-[112px] desktop:w-[1280px] desktop:top-[140px] 2k:left-[144px] 2k:w-[1712px] 2k:top-[160px] flex bg-[#FBFBFB] rounded-tl-[30px] rounded-tr-[30px] overflow-hidden">
          {/* Toggle Menu Button - Top Right Corner */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="absolute top-6 right-6 z-10 p-1 hover:bg-gray-100 rounded"
          >
            {isMenuOpen ? <ClosePanelIcon /> : <MenuIcon />}
          </button>
          {/* Conversations List */}
          {/* Desktop: 486px normal, 381px when menu open; Laptop: 360px normal, 315px when menu open */}
          <div
            className={`flex-shrink-0 overflow-y-auto transition-all duration-300 ${
              isMenuOpen
                ? "desktop:w-[315px] 2k:w-[381px]"
                : "desktop:w-[360px] 2k:w-[486px]"
            }`}
          >
            {isLoadingHistory ? (
              <div className="flex items-center justify-center h-32">
                <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#6E6E6E]">
                  Loading conversations...
                </p>
              </div>
            ) : error && contacts.length === 0 ? (
              <div className="flex items-center justify-center h-32 px-4">
                <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-red-500 text-center">
                  {error}
                </p>
              </div>
            ) : contacts.length === 0 ? (
              <div className="flex items-center justify-center h-32 px-4">
                <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#6E6E6E] text-center">
                  No conversations yet
                </p>
              </div>
            ) : (
              contacts.map((contact, index) => (
                <ContactCard
                  key={contact.id}
                  contact={contact}
                  onClick={() => handleSelectContact(contact)}
                  isFirst={index === 0}
                />
              ))
            )}
          </div>

          {/* Scrollbar Divider */}
          <div className="w-[10px] bg-[#F4F4F4] relative">
            <div className="absolute top-[5px] left-[2px] w-[6px] h-[43px] bg-[#ADADAD] rounded-[3px]" />
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Chat Header */}
            <div
              className={`bg-[#FBFBFB] border-b border-[rgba(141,141,141,0.4)] px-8 py-5 ${!isMenuOpen ? "rounded-tr-[30px]" : ""}`}
            >
              {selectedConversation ? (
                <div className="flex gap-3 items-start">
                  {/* Company Logo */}
                  <div className="w-[60px] h-[60px] rounded-[5px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] overflow-hidden flex-shrink-0 bg-white flex items-center justify-center">
                    {selectedConversation.job.job_logo_url ? (
                      <img
                        src={selectedConversation.job.job_logo_url}
                        alt={selectedConversation.contact.company}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-bold text-[#8C72FF]">
                        {selectedConversation.contact.company.charAt(0)}
                      </span>
                    )}
                  </div>

                  {/* Job Details */}
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center desktop:gap-4 2k:gap-6">
                        <h2 className="font-[family-name:var(--font-lexend)] font-bold desktop:text-[18px] 2k:text-[24px] text-[#001A32]">
                          {selectedConversation.job.title}
                        </h2>
                        <span className="font-[family-name:var(--font-lexend)] font-medium text-[12px] text-[#8C72FF] whitespace-nowrap">
                          {selectedConversation.job.applied_time}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        {/* Salary */}
                        <div className="flex items-center gap-1 px-1.5 py-1 border border-[#CBCBCB] rounded">
                          <WalletIcon />
                          <span className="font-[family-name:var(--font-lexend)] text-[12px] text-[#4A4A4A] tracking-[-0.48px]">
                            {selectedConversation.job.salary}
                          </span>
                        </div>

                        {/* Match */}
                        <div className="flex items-center gap-1 px-1.5 py-1 border border-[#CBCBCB] rounded">
                          <MatchIcon />
                          <span className="font-[family-name:var(--font-lexend)] text-[12px] text-[#4A4A4A] tracking-[-0.48px]">
                            {selectedConversation.job.match_percentage}% Match
                          </span>
                        </div>

                        {/* Location */}
                        <div className="flex items-center gap-1 px-1.5 py-1 border border-[#CBCBCB] rounded">
                          <LocationIcon />
                          <span className="font-[family-name:var(--font-lexend)] text-[12px] text-[#4A4A4A] tracking-[-0.48px]">
                            {selectedConversation.job.location}
                          </span>
                        </div>
                      </div>

                      {/* SMS Notification */}
                      <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => setNotifyBySMS(!notifyBySMS)}
                      >
                        {notifyBySMS ? (
                          <CheckboxIcon />
                        ) : (
                          <div className="w-[18px] h-[18px] border-2 border-[#CBCBCB] rounded" />
                        )}
                        <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[12px] text-[#001A32]">
                          Notify me via SMS
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-20">
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#6E6E6E]">
                    Select a conversation to view details
                  </p>
                </div>
              )}
            </div>

            {/* Messages Area */}
            {/* Laptop: consistent padding desktop:px-6, Desktop: desktop:px-8 */}
            <div className="flex-1 overflow-y-auto py-4 desktop:px-6 pt-2 2k:px-8">
              {isLoadingDetails ? (
                <div className="flex items-center justify-center h-full">
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#6E6E6E]">
                    Loading messages...
                  </p>
                </div>
              ) : !selectedConversation ? (
                <div className="flex items-center justify-center h-full">
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#6E6E6E]">
                    Select a conversation to view messages
                  </p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#6E6E6E]">
                    No messages yet
                  </p>
                </div>
              ) : (
                <>
                  {/* Date Divider */}
                  <div className="text-center desktop:mb-[18px] 2k:mb-6">
                    <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[12px] text-[rgba(141,141,141,0.82)]">
                      Thursday
                    </span>
                  </div>

                  {/* Messages */}
                  {/* Laptop: gap-6 (24px), Desktop: gap-6 (24px) - consistent */}
                  <div className="flex flex-col gap-6">
                    {messages.map((message) => (
                      <MessageBubble
                        key={message.id}
                        message={message}
                        isMenuOpen={isMenuOpen}
                        avatar={selectedConversation.contact.avatar}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Chat Input */}
            <div className="desktop:px-6 desktop:pb-6 2k:px-8 2k:pb-8">
              <div className="bg-white rounded-[60px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] flex items-center pl-[36px] pr-[8px] py-[4px]">
                <div className="flex-1 flex items-center justify-between h-[36px]">
                  <div className="flex items-center gap-3">
                    <button className="w-[24px] h-[24px] flex items-center justify-center hover:opacity-70 transition-opacity">
                      <AttachmentIconLarge />
                    </button>
                    <input
                      type="text"
                      placeholder="Type your message here..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      className="flex-1 font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#6E6E6E] leading-[17px] outline-none bg-transparent"
                    />
                  </div>
                  <button className="w-[36px] h-[36px] flex items-center justify-center hover:opacity-70 transition-opacity">
                    <MicIcon />
                  </button>
                </div>
                <button className="desktop:w-[52px] desktop:h-[52px] 2k:w-[60px] 2k:h-[60px] bg-[#8C72FF] rounded-full flex items-center justify-center hover:bg-[#7A62E8] transition-colors flex-shrink-0 ml-3">
                  <SendIcon />
                </button>
              </div>
            </div>
          </div>

          {/* Side Menu */}
          {selectedContact && selectedConversation && (
            <SideMenu
              isOpen={isMenuOpen}
              contact={selectedContact}
              files={selectedConversation.files}
            />
          )}
        </div>
      </main>
    </div>
  );
}
