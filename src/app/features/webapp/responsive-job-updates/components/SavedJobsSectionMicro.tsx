// TODO: Implement this component later when responsive job updates are implemented

// /**
//  * Saved Jobs Section - Micro Layout
//  *
//  * Step 3: Component Internal Layout (Micro)
//  *
//  * Micro Layout Principles:
//  * - Flexible sizing (no fixed widths)
//  * - Relative units (rem) for spacing
//  * - Grid for 2D layout (card grid)
//  * - Container-adaptive (works in any container width)
//  * - Mobile-first: Single column, then multi-column on larger screens
//  * - Responsive from mobile to desktop
//  */

// import * as React from "react";
// import { JobUpdateCard } from "@components/ui/JobUpdateCards";
// import { formatSalary, formatLocation } from "@app/features/webapp/job-updates/utils/formatters";
// import type { SavedMatchedJobSmallCard } from "@app/features/webapp/job-updates/types";

// interface SavedJobsSectionMicroProps {
//   savedJobs: SavedMatchedJobSmallCard[];
//   screenSize: "laptop" | "desktop";
//   isLoading: boolean;
//   onRemove: (jobId: string) => Promise<void>;
//   onApply: (jobId: string) => Promise<void>;
//   onExpand: (jobId: string) => void;
// }

// export function SavedJobsSectionMicro({
//   savedJobs,
//   screenSize,
//   isLoading,
//   onRemove,
//   onApply,
//   onExpand,
// }: SavedJobsSectionMicroProps) {
//   const bannerTones: ("green" | "blue" | "yellow")[] = ["green", "yellow", "blue"];

//   return (
//     <div
//       className="bg-[#fbfbfb] border border-[#d9d9d9] rounded-tl-[30px] rounded-tr-[30px] overflow-hidden w-full flex flex-col min-h-[20rem] laptop:min-h-[25rem] desktop:min-h-[36rem]"
//     >
//       {/* Header Section */}
//       {/* Micro Layout: Flexible header with fluid padding and typography */}
//       <div
//         className="flex flex-col gap-2 items-start shrink-0"
//         style={{
//           padding: 'clamp(1rem, 3vw, 2.5rem)', // Fluid padding: 16px to 40px
//         }}
//       >
//         <p
//           className="font-bold text-[#001a32] leading-normal"
//           style={{
//             fontFamily: "var(--font-lexend), sans-serif",
//             // Fluid typography: scales from 18px to 24px
//             fontSize: 'clamp(1.125rem, 1.5vw, 1.5rem)',
//           }}
//         >
//           Your personal picks, all in one place.
//         </p>
//         <p
//           className="font-medium text-[#001a32] leading-normal"
//           style={{
//             fontFamily: "var(--font-be-vietnam-pro), sans-serif",
//             // Fluid typography: scales from 14px to 16px
//             fontSize: 'clamp(0.875rem, 1vw, 1rem)',
//           }}
//         >
//           Whether you saved them to think — they&apos;re all here, waiting for
//           your next move.
//         </p>
//       </div>

//       {/* Saved Job Cards Container */}
//       {/* Micro Layout: Grid for 2D card layout using RAM Pattern (Repeat, Auto, Minmax) */}
//       {/* Fluid grid: Cards automatically fit based on available space */}
//       {/* Minimum card width: 280px (mobile-friendly), maximum: 1fr (fills available space) */}
//       <div
//         className="flex-1 overflow-y-auto overflow-x-hidden min-h-0"
//         style={{
//           padding: 'clamp(1rem, 3vw, 3rem)', // Fluid padding: 16px to 48px
//         }}
//       >
//         <div
//           className="grid w-full"
//           style={{
//             // RAM Pattern: repeat(auto-fit, minmax(min-width, 1fr))
//             // Cards automatically fit based on container width
//             // min(100%, 280px) ensures single column on mobile, then auto-fit on larger screens
//             gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
//             gap: 'clamp(1rem, 2vw, 1.25rem)', // Fluid gap: 16px to 20px
//             maxWidth: "100%",
//           }}
//         >
//           {isLoading ? (
//             <div className="flex items-center justify-center h-full col-span-full min-h-[12rem]">
//               <p className="text-[#001a32]">Loading saved jobs...</p>
//             </div>
//           ) : savedJobs.length === 0 ? (
//             <div className="flex items-center justify-center h-full col-span-full min-h-[12rem]">
//               <p className="text-[#001a32]">No saved jobs found</p>
//             </div>
//           ) : (
//             savedJobs.map((job, index) => {
//               const bannerTone = bannerTones[index % bannerTones.length];
//               return (
//                 <JobUpdateCard
//                   key={job.job_id}
//                   variant="saved"
//                   size={screenSize}
//                   bannerTone={bannerTone}
//                   updateTitle={job.title}
//                   updateSalary={`${formatSalary(job.salary, job.salary_type)}k/yr`}
//                   updateMatch={job.match_percentage}
//                   updateLocation={formatLocation(
//                     job.location_city,
//                     job.location_state,
//                     job.employer_name,
//                   )}
//                   updateActionLabel="Apply"
//                   onRemove={() => onRemove(job.job_id)}
//                   onUpdateAction={() => onApply(job.job_id)}
//                   onExpand={() => onExpand(job.job_id)}
//                 />
//               );
//             })
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
