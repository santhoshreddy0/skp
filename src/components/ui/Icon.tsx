"use client";

import {
  LucideIcon,
  LucideProps,
  Home,
  Search,
  Settings,
  User,
  Mail,
  Phone,
  Heart,
  Star,
  Bookmark,
  BookmarkX,
  Share,
  Download,
  Upload,
  Edit,
  Trash2,
  Plus,
  Minus,
  X,
  Check,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Menu,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Play,
  Pause,
  Square,
  Volume2,
  Camera,
  Image as ImageIcon,
  Video,
  Code,
  Terminal,
  Database,
  GitBranch,
  Github,
  Linkedin,
  Twitter,
  Facebook,
  Instagram,
  Youtube,
  Briefcase,
  Building,
  Users,
  Calendar,
  Clock,
  MapPin,
  Smartphone,
  Laptop,
  Monitor,
  Wifi,
  Bluetooth,
  Battery,
  Lock,
  Unlock,
  Shield,
  Key,
  Fingerprint,
  DollarSign,
  CreditCard,
  Wallet,
  TrendingUp,
  TrendingDown,
  MessageCircle,
  Send,
  Inbox,
  Bell,
  File,
  Folder,
  Copy,
  Scissors,
  Clipboard,
  Sun,
  Moon,
  Cloud,
  CloudRain,
  Snowflake,
  Trophy,
  Target,
  Zap,
  Flame,
  TreePine,
  Leaf,
  Flower,
  Fish,
  Loader2,
  Award,
  ArrowUpRight,
  ArrowLeftRight,
  Shuffle,
  ThumbsUp,
  Mic,
  Circle,
} from "lucide-react";
import { cn } from "@lib/utils";
import { useState, useEffect } from "react";

export interface IconProps extends Omit<LucideProps, "size"> {
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "linear" | "solid";
  className?: string;
  width?: number;
  height?: number;
}

const iconSizes = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

// Icon mapping for the most common icons from the Figma library
const iconMap: Record<string, LucideIcon> = {
  // Essentials
  home: Home,
  search: Search,
  settings: Settings,
  user: User,
  mail: Mail,
  phone: Phone,
  heart: Heart,
  star: Star,
  bookmark: Bookmark,
  "bookmark-off": BookmarkX,
  share: Share,
  download: Download,
  upload: Upload,
  edit: Edit,
  trash: Trash2,
  plus: Plus,
  minus: Minus,
  close: X,
  check: Check,
  "arrow-right": ArrowRight,
  "arrow-left": ArrowLeft,
  "arrow-up": ArrowUp,
  "arrow-down": ArrowDown,

  // Navigation
  menu: Menu,
  "chevron-right": ChevronRight,
  "chevron-left": ChevronLeft,
  "chevron-up": ChevronUp,
  "chevron-down": ChevronDown,

  // Media
  play: Play,
  pause: Pause,
  stop: Square,
  volume: Volume2,
  camera: Camera,
  image: ImageIcon,
  video: Video,

  // Development
  code: Code,
  terminal: Terminal,
  database: Database,
  "git-branch": GitBranch,
  github: Github,

  // Social
  linkedin: Linkedin,
  twitter: Twitter,
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,

  // Business
  briefcase: Briefcase,
  building: Building,
  users: Users,
  calendar: Calendar,
  clock: Clock,
  "map-pin": MapPin,

  // Technology
  smartphone: Smartphone,
  laptop: Laptop,
  monitor: Monitor,
  wifi: Wifi,
  bluetooth: Bluetooth,
  battery: Battery,

  // Security
  lock: Lock,
  unlock: Unlock,
  shield: Shield,
  key: Key,
  fingerprint: Fingerprint,

  // Finance
  "dollar-sign": DollarSign,
  "credit-card": CreditCard,
  wallet: Wallet,
  "trending-up": TrendingUp,
  "trending-down": TrendingDown,

  // Communication
  message: MessageCircle,
  send: Send,
  inbox: Inbox,
  notification: Bell,

  // Files
  file: File,
  folder: Folder,
  copy: Copy,
  cut: Scissors,
  paste: Clipboard,

  // Weather
  sun: Sun,
  moon: Moon,
  cloud: Cloud,
  rain: CloudRain,
  snow: Snowflake,

  // Sports
  trophy: Trophy,
  target: Target,
  zap: Zap,
  flame: Flame,

  // Nature
  tree: TreePine,
  leaf: Leaf,
  flower: Flower,
  fish: Fish,

  // Loading
  "loader-2": Loader2,

  // Additional icons
  award: Award,
  x: X,
  "arrow-up-right": ArrowUpRight,
  "arrow-outward": ArrowUpRight,
  "arrow-left-right": ArrowLeftRight,
  shuffle: Shuffle,
  "thumbs-up": ThumbsUp,
  mic: Mic,
  circle: Circle,
};

// Icons that have SVG files in public/ - these will be loaded from SVGs
// All icons are SVGs from Figma - never create your own icons
const svgIconNames = [
  "wallet",
  "like",
  "location",
  "arrow-outward",
  "arrow-target",
  "chevron-down",
  "bookmark",
  "bookmark-off",
  "calendar",
  "clockshift",
  "tick",
  "checkbox-checked",
  "rocket",
  "dollar",
  "flash",
  "users",
] as const;

type SvgIconName = (typeof svgIconNames)[number];

function isSvgIcon(name: string): name is SvgIconName {
  return svgIconNames.includes(name as SvgIconName);
}

// Component to render SVG inline for currentColor support
function InlineSvg({
  name,
  width,
  height,
  className,
}: {
  name: SvgIconName;
  width: number;
  height: number;
  className?: string;
}) {
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Fetch SVG content
    fetch(`/${name}.svg`)
      .then((res) => res.text())
      .then((text) => {
        // Extract inner content (paths, etc.) from the SVG
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, "image/svg+xml");
        const svgElement = doc.querySelector("svg");
        if (svgElement) {
          // Get the innerHTML (all paths and elements)
          const innerContent = svgElement.innerHTML;
          setSvgContent(innerContent);
        } else {
          setError(true);
        }
      })
      .catch(() => setError(true));
  }, [name]);

  if (error || !svgContent) {
    // Fallback: render as image if fetch fails
    return (
      <img
        src={`/${name}.svg`}
        alt={name}
        width={width}
        height={height}
        className={cn("inline-block", className)}
        style={{ width: `${width}px`, height: `${height}px` }}
      />
    );
  }

  // Render inline SVG with preserved viewBox and currentColor support
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("inline-block", className)}
      style={{ width: `${width}px`, height: `${height}px` }}
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
}

export function Icon({
  name,
  size = "md",
  variant = "linear",
  className,
  width,
  height,
  ...props
}: IconProps) {
  const iconSize = iconSizes[size];
  // Use custom width/height if provided, otherwise use size-based dimensions
  const finalWidth = width ?? iconSize;
  const finalHeight = height ?? iconSize;

  // Priority 1: Use SVG from public/ if available (from Figma)
  // Render inline to support currentColor
  if (isSvgIcon(name)) {
    return (
      <InlineSvg
        name={name}
        width={finalWidth}
        height={finalHeight}
        className={className}
      />
    );
  }

  // Priority 2: Fall back to Lucide React icons
  const IconComponent = iconMap[name];

  if (!IconComponent) {
    return null;
  }

  // For Lucide icons, use size prop (they're typically square)
  // If custom width/height provided, use the average for size
  const lucideSize = width && height ? (width + height) / 2 : iconSize;

  return (
    <IconComponent
      size={lucideSize}
      className={cn(
        "inline-block",
        variant === "solid" && "fill-current",
        className,
      )}
      style={{
        width: `${finalWidth}px`,
        height: `${finalHeight}px`,
      }}
      {...props}
    />
  );
}
