// src/app/design-system/icons/page.tsx
"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, memo } from "react";
import Image from "next/image";

/* =========================================================
   RemoteIcon — safe wrapper for remote SVGs (e.g., Figma)
   - Works for SVG/PNG/JPG
   - Avoids dangerouslyAllowSVG warnings
   - Falls back to <img> if next/image errors
   - Make sure next.config.ts allows www.figma.com in images.remotePatterns
========================================================= */
type Size = number | "sm" | "md" | "lg" | "xl";
const pxFor = (s: Size) =>
  typeof s === "number" ? s : ({ sm: 16, md: 24, lg: 32, xl: 48 }[s] ?? 24);

const RemoteIconBase = ({
  src,
  alt,
  size = "md",
  className,
  draggable = false,
}: {
  src: string;
  alt: string;
  size?: Size;
  className?: string;
  draggable?: boolean;
}) => {
  const [errored, setErrored] = useState(false);
  const px = pxFor(size);

  if (errored) {
    return (
      <img
        src={src}
        alt={alt}
        width={px}
        height={px}
        loading="lazy"
        decoding="async"
        draggable={draggable}
        className={className}
      />
    );
  }

  return (
    <Image
      alt={alt}
      src={src}
      width={px}
      height={px}
      unoptimized
      onError={() => setErrored(true)}
      draggable={draggable}
      className={className}
    />
  );
};
const RemoteIcon = memo(RemoteIconBase);

/* =========================================================
   Page
========================================================= */
export default function IconsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Icon data extracted from Figma
  const iconCategories = {
    all: "All Icons",
    linear: "Linear Icons",
    solid: "Solid Icons",
    additional: "Additional Icons",
    pathway: "Pathway Icons",
  };

  const linearIcons = [
    {
      name: "Users",
      component: "UsersIcon",
      description: "Multiple users icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Like",
      component: "LikeIcon",
      description: "Like or favorite icon",
      url: "https://www.figma.com/api/mcp/asset/42a2efed-8626-4ba9-8145-1cc83ef46e5d",
    },
    {
      name: "Tick",
      component: "TickIcon",
      description: "Checkmark or tick icon",
      url: "https://www.figma.com/api/mcp/asset/bbe62303-e80d-46eb-bac0-bb631dc345f8",
    },
    {
      name: "Suitcase",
      component: "SuitcaseIcon",
      description: "Briefcase or job icon",
      url: "https://www.figma.com/api/mcp/asset/6cc2faca-12c3-42cf-96b0-e28f1505ed23",
    },
    {
      name: "Mail",
      component: "MailIcon",
      description: "Email or mail icon",
      url: "https://www.figma.com/api/mcp/asset/1baf947b-827b-48e7-801b-129de3a58c91",
    },
    {
      name: "Export",
      component: "ExportIcon",
      description: "Export or download icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Location",
      component: "LocationIcon",
      description: "Location or GPS icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Arrow Right",
      component: "ArrowRightIcon",
      description: "Right arrow icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Arrow Left",
      component: "ArrowLeftIcon",
      description: "Left arrow icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Add",
      component: "AddIcon",
      description: "Add or plus icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Dollar",
      component: "DollarIcon",
      description: "Money or dollar icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Flag",
      component: "FlagIcon",
      description: "Flag or bookmark icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Edit",
      component: "EditIcon",
      description: "Edit or pencil icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Arrow Outwards",
      component: "ArrowOutwardsIcon",
      description: "External link icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Close",
      component: "CloseIcon",
      description: "Close or X icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Document Upload",
      component: "DocumentUploadIcon",
      description: "Document upload icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "GPS",
      component: "GPSIcon",
      description: "GPS or location icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Pause",
      component: "PauseIcon",
      description: "Pause icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Fire",
      component: "FireIcon",
      description: "Fire or hot icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Video",
      component: "VideoIcon",
      description: "Video or play icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Call",
      component: "CallIcon",
      description: "Phone or call icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Facebook",
      component: "FacebookIcon",
      description: "Facebook social icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "LinkedIn",
      component: "LinkedInIcon",
      description: "LinkedIn social icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Text Left Align",
      component: "TextLeftAlignIcon",
      description: "Text alignment icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Audio",
      component: "AudioIcon",
      description: "Audio or sound icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Eye",
      component: "EyeIcon",
      description: "Eye or view icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Eye Slash",
      component: "EyeSlashIcon",
      description: "Hidden or private icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Trash",
      component: "TrashIcon",
      description: "Delete or trash icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
  ];

  const solidIcons = [
    {
      name: "Eye",
      component: "SolidEyeIcon",
      description: "Solid eye icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Eye Slash",
      component: "SolidEyeSlashIcon",
      description: "Solid hidden icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Trash",
      component: "SolidTrashIcon",
      description: "Solid trash icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "User",
      component: "SolidUserIcon",
      description: "Solid user icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Users",
      component: "SolidUsersIcon",
      description: "Solid users icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Checkbox Checked",
      component: "SolidCheckboxCheckedIcon",
      description: "Solid checked checkbox",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Fire",
      component: "SolidFireIcon",
      description: "Solid fire icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
  ];

  const additionalIcons = [
    {
      name: "Flash",
      component: "FlashIcon",
      description: "Flash or lightning icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Talena AI",
      component: "TalenaAIIcon",
      description: "Talena AI logo icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Verified",
      component: "VerifiedIcon",
      description: "Verified checkmark icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Rocket",
      component: "RocketIcon",
      description: "Rocket or launch icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Calendar",
      component: "CalendarIcon",
      description: "Calendar icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Clock Shift",
      component: "ClockShiftIcon",
      description: "Time shift icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Arrow Target",
      component: "ArrowTargetIcon",
      description: "Target arrow icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Talentix Logo",
      component: "TalentixLogoIcon",
      description: "Talentix company logo",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Remove Save",
      component: "RemoveSaveIcon",
      description: "Remove save icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Time In Role",
      component: "TimeInRoleIcon",
      description: "Time in role icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Upload",
      component: "UploadIcon",
      description: "Upload icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
  ];

  const pathwayIcons = [
    {
      name: "Vertical Pathway",
      component: "VerticalPathwayIcon",
      description: "Vertical career pathway icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Lateral Pathway",
      component: "LateralPathwayIcon",
      description: "Lateral career pathway icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
    {
      name: "Alternate Pathway",
      component: "AlternatePathwayIcon",
      description: "Alternate career pathway icon",
      url: "https://www.figma.com/api/mcp/asset/eb91d9ec-5415-4bb2-859f-5644cb466a1b",
    },
  ];

  const getAllIcons = () => [
    ...linearIcons.map((icon) => ({ ...icon, category: "linear" })),
    ...solidIcons.map((icon) => ({ ...icon, category: "solid" })),
    ...additionalIcons.map((icon) => ({ ...icon, category: "additional" })),
    ...pathwayIcons.map((icon) => ({ ...icon, category: "pathway" })),
  ];

  const getFilteredIcons = () => {
    if (selectedCategory === "all") return getAllIcons();
    if (selectedCategory === "linear")
      return linearIcons.map((icon) => ({ ...icon, category: "linear" }));
    if (selectedCategory === "solid")
      return solidIcons.map((icon) => ({ ...icon, category: "solid" }));
    if (selectedCategory === "additional")
      return additionalIcons.map((icon) => ({
        ...icon,
        category: "additional",
      }));
    if (selectedCategory === "pathway")
      return pathwayIcons.map((icon) => ({ ...icon, category: "pathway" }));
    return [];
  };

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-display-2 text-text-primary mb-4">
            Icon Library
          </h1>
          <p className="text-body-lg text-text-secondary">
            Complete collection of icons from the design system
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Category Filter */}
        <div className="mb-8">
          <h2 className="text-h3 text-text-primary mb-4">Icon Categories</h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(iconCategories).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedCategory === key
                    ? "bg-primary-teal text-white"
                    : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Icons Grid */}
        <div className="grid grid-cols-2 laptop:grid-cols-4 desktop:grid-cols-6 2k:grid-cols-8 gap-6">
          {getFilteredIcons().map((icon, index) => (
            <div
              key={`${icon.component}-${index}`}
              className="flex flex-col items-center p-4 bg-white rounded-lg border border-neutral-200 hover:border-primary-teal hover:shadow-md transition-all cursor-pointer"
            >
              {/* Icon */}
              <div className="w-12 h-12 flex items-center justify-center mb-3">
                <RemoteIcon
                  alt={icon.name}
                  src={icon.url}
                  size={24}
                  className="block max-w-none"
                />
              </div>

              {/* Icon Info */}
              <div className="text-center">
                <h3 className="text-body-sm font-medium text-text-primary mb-1">
                  {icon.name}
                </h3>
                <p className="text-body-xs text-text-tertiary mb-2">
                  {icon.description}
                </p>
                <code className="text-body-xs text-primary-teal bg-primary-teal/10 px-2 py-1 rounded">
                  {icon.component}
                </code>
              </div>
            </div>
          ))}
        </div>

        {/* Usage Instructions */}
        <div className="mt-12 p-6 bg-neutral-100 rounded-lg">
          <h3 className="text-h5 text-text-primary mb-4">Usage Instructions</h3>
          <div className="space-y-4">
            <div>
              <h4 className="text-body font-medium text-text-primary mb-2">
                Import Icons
              </h4>
              <code className="block bg-white p-3 rounded border text-body-sm">
                import {"{ Icon }"} from &quot;@/components/ui/Icon&quot;;
              </code>
            </div>
            <div>
              <h4 className="text-body font-medium text-text-primary mb-2">
                Use in Components
              </h4>
              <code className="block bg-white p-3 rounded border text-body-sm">
                {`<Icon name="users" size={24} className="text-[#001A32]" />`}
              </code>
            </div>
            <div>
              <h4 className="text-body font-medium text-text-primary mb-2">
                Available Sizes
              </h4>
              <p className="text-body-sm text-text-secondary">
                sm (16px), md (24px), lg (32px), xl (48px) — or pass a number.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
