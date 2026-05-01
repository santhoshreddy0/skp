"use client";

import * as React from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@lib/utils";
import { useUserProfile } from "@app/lib/hooks/useUserProfile";
import {
  firstNameFromProfileFullName,
  resolveScreeningPreflightRoleTitle,
} from "@app/lib/screening/screening-preflight-identity";
import { ScreeningPreflightLiveShell } from "@app/features/webapp/onboarding/lite/ScreeningPreflightLiveShell";
import {
  VIDEO_RESUME_HUB_ENTRY_CARD_MOCK,
  VIDEO_RESUME_HUB_LANDING_ASSETS,
  VIDEO_RESUME_HUB_LANDING_JOURNALING_MODE_CARD_STYLE,
  VIDEO_RESUME_HUB_LANDING_UI,
  type VideoResumeHubEntryCardMeta,
} from "../constants/video-resume-hub-landing.constants";
import { ScreeningFigmaNisaIcon20 } from "./ScreeningLiveSessionView";
import { JournalingAudioSessionModal } from "./JournalingAudioSessionModal";
import { JournalingHubVideoResumeModal } from "./JournalingHubVideoResumeModal";
import { ScreeningRequestSection } from "./ScreeningRequestSection";
import { VideoResumeEntryDetailModal } from "./VideoResumeEntryDetailModal";
import { VIDEO_RESUME_ENTRY_DETAIL_ASSETS } from "../constants/video-resume-entry-detail-modal.constants";

const CARD_SHADOW = "shadow-[1px_1px_8px_0px_rgba(191,191,191,0.4)]";

type HubTabId = "all" | "journaling" | "screening" | "pivot";

function ModeTagGradient({
  label,
  stars,
}: {
  label: string;
  stars: { s1: string; s2: string; s3: string };
}) {
  return (
    <span className="inline-flex items-center gap-[5px] rounded-full border border-[#7E67E5] bg-white px-3 py-1">
      <span
        className="relative flex size-[14px] shrink-0 items-center justify-center overflow-hidden"
        aria-hidden
      >
        <span className="pointer-events-none scale-[0.68]">
          <ScreeningFigmaNisaIcon20
            star1={stars.s1}
            star2={stars.s2}
            star3={stars.s3}
          />
        </span>
      </span>
      <span
        className="bg-clip-text font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-transparent"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.1) 100%), linear-gradient(136.62deg, rgb(140, 114, 255) 0.67%, rgb(70, 233, 217) 97.423%)",
        }}
      >
        {label}
      </span>
    </span>
  );
}

function ModeTagSolid({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center justify-center rounded-full border border-[#7E67E5] bg-white px-3 py-1">
      <span className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#4e3aa6]">
        {label}
      </span>
    </span>
  );
}

function HubModeIcon({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="relative size-6 shrink-0 overflow-hidden">
      <Image
        alt={alt}
        src={src}
        width={24}
        height={24}
        className="block size-full"
        unoptimized
      />
    </span>
  );
}

function VideoResumeHubTabs({
  active,
  onChange,
  assets,
}: {
  active: HubTabId;
  onChange: (id: HubTabId) => void;
  assets: typeof VIDEO_RESUME_HUB_LANDING_ASSETS;
}) {
  const tabBtn = (id: HubTabId, nodeId: string, children: ReactNode) => (
    <button
      type="button"
      onClick={id === "pivot" ? undefined : () => onChange(id)}
      disabled={id === "pivot"}
      className={cn(
        "flex shrink-0 flex-row items-center gap-2 border-b-[3px] px-1.5 pb-2 pt-0.5 -mb-px transition-colors sm:gap-2 sm:px-2.5",
        active === id ? "border-[#001a32]" : "border-transparent",
        id === "pivot" && "cursor-not-allowed opacity-60",
      )}
      data-node-id={nodeId}
    >
      {children}
    </button>
  );

  return (
    <div
      className="flex w-full min-w-0 justify-end"
      data-node-id="16559:1376"
      data-name="VideoResumeTabs"
    >
      <div
        className="flex flex-wrap items-end justify-end gap-x-1 gap-y-1 sm:gap-x-4 sm:gap-y-0"
        data-name="Tabs"
      >
        {tabBtn(
          "all",
          "16559:1381",
          <>
            <span className="relative size-6 shrink-0 overflow-hidden">
              <Image
                alt=""
                src={assets.tabCheckbox}
                width={24}
                height={24}
                className="block size-full"
                unoptimized
              />
            </span>
            <span className="whitespace-nowrap font-[family-name:var(--font-be-vietnam-pro)] text-sm font-semibold leading-[1.4] tracking-[-0.28px] text-[#001a32]">
              {VIDEO_RESUME_HUB_LANDING_UI.TAB_ALL}
            </span>
          </>,
        )}
        {tabBtn(
          "journaling",
          "16559:1384",
          <>
            <HubModeIcon src={assets.modeBook} alt="" />
            <span className="whitespace-nowrap font-[family-name:var(--font-be-vietnam-pro)] text-sm font-semibold leading-[1.4] tracking-[-0.28px] text-[#001a32]">
              {VIDEO_RESUME_HUB_LANDING_UI.TAB_JOURNALING}
            </span>
          </>,
        )}
        {tabBtn(
          "screening",
          "16559:1387",
          <>
            <HubModeIcon src={assets.modeVideo} alt="" />
            <span className="whitespace-nowrap font-[family-name:var(--font-be-vietnam-pro)] text-sm font-semibold leading-[1.4] tracking-[-0.28px] text-[#001a32]">
              {VIDEO_RESUME_HUB_LANDING_UI.TAB_SCREENING}
            </span>
          </>,
        )}
        {tabBtn(
          "pivot",
          "16559:1390",
          <>
            <span className="relative size-6 shrink-0 overflow-hidden">
              <Image
                alt=""
                src={assets.tabExplore}
                width={24}
                height={24}
                className="block size-full"
                unoptimized
              />
            </span>
            <span className="whitespace-nowrap font-[family-name:var(--font-be-vietnam-pro)] text-sm font-semibold leading-[1.4] tracking-[-0.28px] text-[#cbcbcb]">
              {VIDEO_RESUME_HUB_LANDING_UI.TAB_PIVOT}
            </span>
          </>,
        )}
      </div>
    </div>
  );
}

function EntryCardHoverOverlay({
  meta,
  density,
}: {
  meta: VideoResumeHubEntryCardMeta;
  density: "large" | "small" | "audio";
}) {
  const subline = `${meta.duration} • ${meta.category} • ${VIDEO_RESUME_HUB_LANDING_UI.ENTRY_READ_MORE}`;
  const isLarge = density === "large";
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/55 p-2 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 sm:p-4"
      aria-hidden
    >
      <div
        className={cn(
          "flex max-w-full items-center text-white",
          isLarge ? "gap-3 sm:gap-4" : "gap-2 sm:gap-3",
        )}
      >
        <div
          className={cn(
            "flex shrink-0 flex-col items-end leading-none",
            isLarge ? "min-w-[2.25rem]" : "min-w-[1.75rem]",
          )}
        >
          <span
            className={cn(
              "font-[family-name:var(--font-lexend)] font-semibold uppercase tracking-wide text-white/95",
              isLarge ? "text-[11px] sm:text-xs" : "text-[9px] sm:text-[10px]",
            )}
          >
            {meta.month}
          </span>
          <span
            className={cn(
              "mt-0.5 font-[family-name:var(--font-lexend)] font-bold text-white",
              isLarge ? "text-xl sm:text-2xl" : "text-base sm:text-lg",
            )}
          >
            {meta.day}
          </span>
        </div>
        <div
          className={cn(
            "w-px shrink-0 bg-white/90",
            isLarge ? "h-12 sm:h-14" : "h-9 sm:h-11",
          )}
          aria-hidden
        />
        <div className="min-w-0 flex-1 text-left">
          <p
            className={cn(
              "font-[family-name:var(--font-lexend)] font-semibold leading-snug text-white",
              isLarge
                ? "text-sm sm:text-base lg:text-lg"
                : "line-clamp-2 text-[11px] leading-tight sm:text-xs",
            )}
          >
            {meta.title}
          </p>
          <p
            className={cn(
              "mt-1 font-[family-name:var(--font-be-vietnam-pro)] font-normal leading-snug text-white/90",
              isLarge ? "text-xs sm:text-sm" : "text-[9px] sm:text-[11px]",
            )}
          >
            {subline}
          </p>
        </div>
      </div>
    </div>
  );
}

function EntryCardShell({
  meta,
  density,
  className,
  children,
  nodeId,
  onOpen,
}: {
  meta: VideoResumeHubEntryCardMeta;
  density: "large" | "small" | "audio";
  className?: string;
  children: ReactNode;
  nodeId?: string;
  onOpen?: () => void;
}) {
  return (
    <div
      role={onOpen ? "button" : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={
        onOpen
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpen();
              }
            }
          : undefined
      }
      className={cn(
        "group relative cursor-pointer overflow-hidden",
        onOpen &&
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c72ff]",
        className,
      )}
      data-node-id={nodeId}
    >
      {children}
      <EntryCardHoverOverlay meta={meta} density={density} />
    </div>
  );
}

function EntryThumbLarge({
  src,
  meta,
  onOpen,
}: {
  src: string;
  meta: VideoResumeHubEntryCardMeta;
  onOpen?: () => void;
}) {
  return (
    <EntryCardShell
      meta={meta}
      density="large"
      nodeId="16522:21748"
      onOpen={onOpen}
      className="relative h-[200px] w-full min-w-0 shrink-0 rounded-[11.852px] sm:h-[280px] sm:max-w-[400px] lg:h-[320px] lg:min-w-[260px] lg:flex-1 lg:max-w-[520px] lg:basis-[400px]"
    >
      <Image
        alt=""
        src={src}
        fill
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, (max-width: 1536px) 400px, 520px"
        unoptimized
      />
    </EntryCardShell>
  );
}

function EntryThumbSmall({
  src,
  meta,
  onOpen,
}: {
  src: string;
  meta: VideoResumeHubEntryCardMeta;
  onOpen?: () => void;
}) {
  return (
    <EntryCardShell
      meta={meta}
      density="small"
      onOpen={onOpen}
      className="relative h-[120px] w-full shrink-0 rounded-[10px] sm:h-[154px] sm:w-[204px]"
    >
      <Image
        alt=""
        src={src}
        fill
        className="object-cover"
        sizes="204px"
        unoptimized
      />
    </EntryCardShell>
  );
}

function EntryThumbAudio({
  assets,
  meta,
  onOpen,
}: {
  assets: typeof VIDEO_RESUME_HUB_LANDING_ASSETS;
  meta: VideoResumeHubEntryCardMeta;
  onOpen?: () => void;
}) {
  return (
    <EntryCardShell
      meta={meta}
      density="audio"
      nodeId="16522:21999"
      onOpen={onOpen}
      className="relative flex h-[120px] w-full flex-col items-center justify-center gap-2 rounded-[10px] bg-[#ede9ff] p-2.5 sm:h-[154px] sm:w-[204px]"
    >
      <div className="flex w-full max-w-[130px] flex-col gap-2">
        <div className="flex items-center gap-1.5">
          <span className="relative size-[15px] shrink-0 overflow-hidden">
            <Image
              alt=""
              src={assets.audioRecord}
              width={15}
              height={15}
              className="block size-full"
              unoptimized
            />
          </span>
          <span className="font-[family-name:var(--font-lexend)] text-[9px] font-medium leading-[1.2] text-[#8c72ff] sm:text-[8.67px]">
            Julio Hernandez
          </span>
        </div>
        <div className="relative mx-auto h-7 w-full max-w-[120px] rounded-full bg-white px-2 py-1">
          <Image
            alt=""
            src={assets.audioWave}
            width={94}
            height={16}
            className="h-4 w-full object-contain object-left"
            unoptimized
          />
          <span className="absolute right-2 top-1/2 size-4 -translate-y-1/2">
            <Image
              alt=""
              src={assets.audioAvatar}
              width={16}
              height={16}
              className="size-full rounded-full object-cover ring-2 ring-white"
              unoptimized
            />
          </span>
        </div>
      </div>
    </EntryCardShell>
  );
}

function EntriesDemoGrid({
  assets,
  onEntryOpen,
}: {
  assets: typeof VIDEO_RESUME_HUB_LANDING_ASSETS;
  onEntryOpen: (payload: {
    meta: VideoResumeHubEntryCardMeta;
    posterSrc: string;
  }) => void;
}) {
  /** Figma `16566:1435` / `16566:1444` — `gap-[0px_11.852px]`; `gap-y` when `flex-wrap` stacks. */
  const entryRowClass = cn(
    "flex w-full min-w-0 flex-wrap items-start justify-start gap-x-[11.852px] gap-y-[11.852px]",
    "xl:justify-between",
  );
  const screening = VIDEO_RESUME_HUB_ENTRY_CARD_MOCK.screening;
  const journaling = VIDEO_RESUME_HUB_ENTRY_CARD_MOCK.journaling;
  const audioMeta = VIDEO_RESUME_HUB_ENTRY_CARD_MOCK.audio;
  const audioPoster = VIDEO_RESUME_ENTRY_DETAIL_ASSETS.videoPoster;
  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col gap-5 rounded-[15px] bg-white px-5 py-[30px]",
        CARD_SHADOW,
      )}
      data-name="Entry chart"
    >
      <div className={entryRowClass}>
        <EntryThumbLarge
          src={assets.thumbLarge}
          meta={screening}
          onOpen={() =>
            onEntryOpen({ meta: screening, posterSrc: assets.thumbLarge })
          }
        />
        <div className="flex w-full shrink-0 flex-col gap-[11.852px] sm:w-[203.852px]">
          <EntryThumbSmall
            src={assets.thumbSmall}
            meta={screening}
            onOpen={() =>
              onEntryOpen({ meta: screening, posterSrc: assets.thumbSmall })
            }
          />
          <EntryThumbAudio
            assets={assets}
            meta={audioMeta}
            onOpen={() =>
              onEntryOpen({ meta: audioMeta, posterSrc: audioPoster })
            }
          />
        </div>
        <EntryThumbLarge
          src={assets.thumbLarge}
          meta={screening}
          onOpen={() =>
            onEntryOpen({ meta: screening, posterSrc: assets.thumbLarge })
          }
        />
        <div className="flex w-full shrink-0 flex-col gap-[11.852px] sm:w-[203.852px]">
          <EntryThumbSmall
            src={assets.thumbSmall}
            meta={journaling}
            onOpen={() =>
              onEntryOpen({ meta: journaling, posterSrc: assets.thumbSmall })
            }
          />
          <EntryThumbSmall
            src={assets.thumbSmall}
            meta={screening}
            onOpen={() =>
              onEntryOpen({ meta: screening, posterSrc: assets.thumbSmall })
            }
          />
        </div>
      </div>
      <div className={entryRowClass}>
        <EntryThumbLarge
          src={assets.thumbLarge}
          meta={journaling}
          onOpen={() =>
            onEntryOpen({ meta: journaling, posterSrc: assets.thumbLarge })
          }
        />
        <div className="flex w-full shrink-0 flex-col gap-[11.852px] sm:w-[203.852px]">
          <EntryThumbSmall
            src={assets.thumbSmall}
            meta={screening}
            onOpen={() =>
              onEntryOpen({ meta: screening, posterSrc: assets.thumbSmall })
            }
          />
          <EntryThumbAudio
            assets={assets}
            meta={audioMeta}
            onOpen={() =>
              onEntryOpen({ meta: audioMeta, posterSrc: audioPoster })
            }
          />
        </div>
        <div className="flex w-full shrink-0 flex-col gap-[11.852px] sm:w-[203.852px]">
          <EntryThumbAudio
            assets={assets}
            meta={audioMeta}
            onOpen={() =>
              onEntryOpen({ meta: audioMeta, posterSrc: audioPoster })
            }
          />
          <EntryThumbSmall
            src={assets.thumbSmall}
            meta={journaling}
            onOpen={() =>
              onEntryOpen({ meta: journaling, posterSrc: assets.thumbSmall })
            }
          />
        </div>
        <EntryThumbLarge
          src={assets.thumbLarge}
          meta={screening}
          onOpen={() =>
            onEntryOpen({ meta: screening, posterSrc: assets.thumbLarge })
          }
        />
      </div>
      <div className={entryRowClass}>
        <EntryThumbLarge
          src={assets.thumbLarge}
          meta={screening}
          onOpen={() =>
            onEntryOpen({ meta: screening, posterSrc: assets.thumbLarge })
          }
        />
        <div className="flex w-full shrink-0 flex-col gap-[11.852px] sm:w-[203.852px]">
          <EntryThumbSmall
            src={assets.thumbSmall}
            meta={screening}
            onOpen={() =>
              onEntryOpen({ meta: screening, posterSrc: assets.thumbSmall })
            }
          />
          <EntryThumbAudio
            assets={assets}
            meta={audioMeta}
            onOpen={() =>
              onEntryOpen({ meta: audioMeta, posterSrc: audioPoster })
            }
          />
        </div>
        <div className="flex w-full shrink-0 flex-col gap-[11.852px] sm:w-[203.852px]">
          <EntryThumbSmall
            src={assets.thumbSmall}
            meta={journaling}
            onOpen={() =>
              onEntryOpen({ meta: journaling, posterSrc: assets.thumbSmall })
            }
          />
          <EntryThumbAudio
            assets={assets}
            meta={audioMeta}
            onOpen={() =>
              onEntryOpen({ meta: audioMeta, posterSrc: audioPoster })
            }
          />
        </div>
        <EntryThumbLarge
          src={assets.thumbLarge}
          meta={journaling}
          onOpen={() =>
            onEntryOpen({ meta: journaling, posterSrc: assets.thumbLarge })
          }
        />
      </div>
    </div>
  );
}

type VideoResumeHubLandingProps = {
  className?: string;
};

export function VideoResumeHubLanding({
  className,
}: VideoResumeHubLandingProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { profile } = useUserProfile();

  const assets = VIDEO_RESUME_HUB_LANDING_ASSETS;
  const stars = {
    s1: assets.nisaStar1,
    s2: assets.nisaStar2,
    s3: assets.nisaStar3,
  };

  const [hubTab, setHubTab] = React.useState<HubTabId>("all");
  const [journalingHubVideoResumeOpen, setJournalingHubVideoResumeOpen] =
    React.useState(false);
  const [journalingAudioSessionOpen, setJournalingAudioSessionOpen] =
    React.useState(false);
  const [screeningHubOpen, setScreeningHubOpen] = React.useState(false);
  const [entryDetail, setEntryDetail] = React.useState<{
    meta: VideoResumeHubEntryCardMeta;
    posterSrc: string;
  } | null>(null);

  const screeningFirstName = React.useMemo(
    () => firstNameFromProfileFullName(profile?.full_name),
    [profile?.full_name],
  );
  const screeningRoleTitle = React.useMemo(
    () => resolveScreeningPreflightRoleTitle(profile),
    [profile],
  );

  const openScreeningParam = searchParams.get("openScreening");
  React.useEffect(() => {
    if (openScreeningParam !== "1") return;
    setScreeningHubOpen(true);
    const next = new URLSearchParams(searchParams.toString());
    next.delete("openScreening");
    const q = next.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }, [openScreeningParam, pathname, router, searchParams]);

  const openScreeningPreflight = React.useCallback(() => {
    setScreeningHubOpen(true);
  }, []);

  const handleOpenHubJournalVideoResume = () => {
    setJournalingHubVideoResumeOpen(true);
  };

  const handleHubJournalRecordAudio = () => {
    setJournalingHubVideoResumeOpen(false);
    setJournalingAudioSessionOpen(true);
  };

  const modeCardLayout = cn(
    "flex min-h-[155px] w-full flex-col justify-between rounded-[15px] px-6 py-4 text-left transition",
  );
  const modeCardBase = cn(modeCardLayout, "bg-white", CARD_SHADOW);

  return (
    <div
      className={cn(
        "mx-auto flex w-full min-w-0 max-w-[min(1920px,100%)] flex-col gap-10",
        className,
      )}
    >
      <header
        className="flex w-full min-w-0 max-w-[min(658px,100%)] flex-col gap-2.5"
        data-node-id="15671:3001"
      >
        <h1 className="font-[family-name:var(--font-lexend)] text-2xl font-semibold leading-[1.2] text-[#001a32]">
          {VIDEO_RESUME_HUB_LANDING_UI.TITLE}
        </h1>
        <p className="max-w-[min(658px,100%)] font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] tracking-normal text-[#001a32]">
          {VIDEO_RESUME_HUB_LANDING_UI.SUBTITLE}
        </p>
      </header>

      <section className="flex w-full flex-col gap-5" data-node-id="15671:2992">
        <h2 className="font-[family-name:var(--font-lexend)] text-lg font-semibold uppercase leading-[1.2] tracking-[-0.36px] text-[#001a32]">
          {VIDEO_RESUME_HUB_LANDING_UI.CHOOSE_MODE}
        </h2>

        <div className="flex w-full flex-col gap-5 lg:flex-row lg:items-stretch lg:gap-5">
          <button
            type="button"
            onClick={handleOpenHubJournalVideoResume}
            className={cn(
              modeCardLayout,
              CARD_SHADOW,
              "hover:opacity-[0.98] lg:min-h-0 lg:flex-1",
            )}
            style={VIDEO_RESUME_HUB_LANDING_JOURNALING_MODE_CARD_STYLE}
          >
            <div className="flex w-full flex-col gap-5">
              <div className="flex w-full items-center gap-2.5">
                <HubModeIcon src={assets.modeBook} alt="" />
                <div className="flex min-w-0 flex-1 justify-end">
                  <ModeTagGradient
                    label={VIDEO_RESUME_HUB_LANDING_UI.TAG_SUGGESTED}
                    stars={stars}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-0">
                <span className="font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.36px] text-[#001a32]">
                  {VIDEO_RESUME_HUB_LANDING_UI.MODE_JOURNALING}
                </span>
                <p className="mt-0 max-w-[365px] font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] text-[#001a32]">
                  {VIDEO_RESUME_HUB_LANDING_UI.MODE_JOURNALING_DESC}
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={openScreeningPreflight}
            className={cn(modeCardBase, "hover:shadow-md lg:min-h-0 lg:flex-1")}
            data-node-id="16520:21049"
          >
            <div className="flex w-full flex-col gap-5">
              <div className="flex w-full items-center gap-2.5">
                <HubModeIcon src={assets.modeVideo} alt="" />
                <div className="flex min-w-0 flex-1 justify-end">
                  <ModeTagSolid
                    label={VIDEO_RESUME_HUB_LANDING_UI.TAG_PENDING}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-0">
                <span className="font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.36px] text-[#001a32]">
                  {VIDEO_RESUME_HUB_LANDING_UI.MODE_SCREENING}
                </span>
                <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] text-[#001a32]">
                  {VIDEO_RESUME_HUB_LANDING_UI.MODE_SCREENING_DESC}
                </p>
              </div>
            </div>
          </button>

          <div
            className={cn(
              modeCardBase,
              "cursor-not-allowed opacity-90 lg:h-[155px] lg:w-[420px] lg:shrink-0",
            )}
            aria-disabled
            data-node-id="15671:2997"
          >
            <div className="flex w-full flex-col gap-5">
              <div className="flex w-full items-center gap-2.5">
                <HubModeIcon src={assets.modeExplore} alt="" />
                <div className="flex min-w-0 flex-1 justify-end">
                  <ModeTagGradient
                    label={VIDEO_RESUME_HUB_LANDING_UI.TAG_COMING_SOON}
                    stars={stars}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-0">
                <span className="font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.36px] text-[#001a32]">
                  {VIDEO_RESUME_HUB_LANDING_UI.MODE_PIVOT}
                </span>
                <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] text-[#001a32]">
                  {VIDEO_RESUME_HUB_LANDING_UI.MODE_PIVOT_DESC}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          className="flex w-full flex-col gap-2.5 text-sm leading-[1.4] text-[#001a32]"
          data-node-id="15671:2998"
        >
          <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic tracking-normal">
            {VIDEO_RESUME_HUB_LANDING_UI.SUGGESTED_LABEL}
          </p>
          <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium tracking-[-0.28px]">
            {VIDEO_RESUME_HUB_LANDING_UI.SUGGESTED_PROMPT}
          </p>
        </div>
      </section>

      <ScreeningRequestSection onStartScreening={openScreeningPreflight} />

      <section className="flex w-full flex-col gap-5" data-node-id="15671:2984">
        <div
          className="flex w-full flex-row flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-[#e8e8e8]"
          data-node-id="15671:2985"
        >
          <h2 className="shrink-0 pb-2 font-[family-name:var(--font-lexend)] text-lg font-semibold uppercase leading-[1.2] tracking-[-0.36px] text-[#001a32]">
            {VIDEO_RESUME_HUB_LANDING_UI.YOUR_ENTRIES}
          </h2>
          <div className="min-w-0 flex-1 sm:ml-auto sm:flex sm:max-w-none sm:flex-none sm:justify-end">
            <VideoResumeHubTabs
              active={hubTab}
              onChange={setHubTab}
              assets={assets}
            />
          </div>
        </div>

        <EntriesDemoGrid
          assets={assets}
          onEntryOpen={(payload) => setEntryDetail(payload)}
        />
      </section>

      <VideoResumeEntryDetailModal
        open={entryDetail != null}
        meta={entryDetail?.meta ?? null}
        posterSrc={entryDetail?.posterSrc ?? null}
        onClose={() => setEntryDetail(null)}
      />

      <JournalingHubVideoResumeModal
        open={journalingHubVideoResumeOpen}
        onClose={() => setJournalingHubVideoResumeOpen(false)}
        onRecordAudio={handleHubJournalRecordAudio}
      />

      <JournalingAudioSessionModal
        open={journalingAudioSessionOpen}
        onClose={() => setJournalingAudioSessionOpen(false)}
      />

      <ScreeningPreflightLiveShell
        preflightOpen={screeningHubOpen}
        setPreflightOpen={setScreeningHubOpen}
        roleTitle={screeningRoleTitle}
        firstName={screeningFirstName}
        onExitPreflight={() => setScreeningHubOpen(false)}
        onExitLiveSession={() => setScreeningHubOpen(false)}
        onNavigateAfterSummary={() => setScreeningHubOpen(false)}
        screeningHubModalClassNames={{
          backdropClassName: "!bg-white !p-0",
          shellClassName:
            "!w-[1092px] !h-[655px] !max-w-[calc(100vw-48px)] !max-h-[calc(100dvh-48px)] !rounded-[24px] !bg-white !p-[40px] !gap-[43px] !shadow-none",
          instructionDescriptionClassName:
            "font-lexend text-xs font-normal leading-tight tracking-[-0.48px] text-[#001a32]",
        }}
      />
    </div>
  );
}
