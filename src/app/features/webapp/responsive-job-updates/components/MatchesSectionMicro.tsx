// TODO: Implement this component later when responsive job updates are implemented

// /**
//  * Matches Section - Micro Layout
//  *
//  * Step 3: Component Internal Layout (Micro)
//  *
//  * Micro Layout Principles:
//  * - Flexible sizing (no fixed widths)
//  * - Relative units (rem) for spacing
//  * - Flexbox for 1D vertical layout (scrollable list)
//  * - Container-adaptive (works in any container width)
//  * - Mobile-first: Stack header vertically, then horizontal on larger screens
//  * - Responsive from mobile to desktop
//  */

// import * as React from "react";
// import Image from "next/image";
// import { JobUpdateCard } from "@components/ui/JobUpdateCards";
// import { formatSalary, formatLocation } from "@app/features/webapp/job-updates/utils/formatters";
// import type { SavedMatchedJobSmallCard } from "@app/features/webapp/job-updates/types";

// interface MatchesSectionMicroProps {
//   matchTuningJobs: SavedMatchedJobSmallCard[];
//   screenSize: "laptop" | "desktop";
//   isLoading: boolean;
//   onApply: (jobId: string) => Promise<void>;
//   onExpand: (jobId: string) => void;
// }

// export function MatchesSectionMicro({
//   matchTuningJobs,
//   screenSize,
//   isLoading,
//   onApply,
//   onExpand,
// }: MatchesSectionMicroProps) {
//   return (
//     <div
//       className="bg-[#fbfbfb] border border-[#d9d9d9] rounded-tl-[30px] rounded-tr-[30px] overflow-hidden w-full flex flex-col min-h-[20rem] laptop:min-h-[25rem] desktop:min-h-[36rem]"
//       style={{
//         padding: 'clamp(1rem, 3vw, 3rem)', // Fluid padding: 16px to 48px
//       }}
//     >
//       {/* Header Section */}
//       {/* Micro Layout: Flexbox for 1D layout - stack on mobile, row on desktop */}
//       <div
//         className="flex flex-col laptop:flex-row items-start laptop:items-center justify-between shrink-0 w-full"
//         style={{
//           marginBottom: 'clamp(0.75rem, 2vw, 1.5rem)', // Fluid margin: 12px to 24px
//           gap: 'clamp(1rem, 2vw, 0)', // Fluid gap: 16px on mobile, 0 on desktop
//         }}
//       >
//         <div
//           className="flex flex-col items-start w-full laptop:w-auto"
//           style={{
//             gap: 'clamp(0.25rem, 1vw, 0.5rem)', // Fluid gap: 4px to 8px
//           }}
//         >
//           <p
//             className="font-bold text-[#001a32] leading-normal"
//             style={{
//               fontFamily: "var(--font-lexend), sans-serif",
//               // Fluid typography: scales from 18px to 24px
//               fontSize: 'clamp(1.125rem, 1.5vw, 1.5rem)',
//             }}
//           >
//             We don&apos;t always get the Matches right - you help us improve
//           </p>
//           <p
//             className="font-medium text-[#001a32] leading-normal"
//             style={{
//               fontFamily: "var(--font-be-vietnam-pro), sans-serif",
//               // Fluid typography: scales from 14px to 16px
//               fontSize: 'clamp(0.875rem, 1vw, 1rem)',
//             }}
//           >
//             Let us know what hits the mark, we&apos;ll do better next round.
//           </p>
//         </div>
//         <button
//           className="flex items-center justify-center gap-2.5 h-11 w-full laptop:w-auto laptop:min-w-[202px] px-4 laptop:px-[18px] rounded-[27.391px] border-[1.5px] border-[#8c72ff] bg-[#e8e3ff] text-[#8c72ff] text-sm font-medium hover:bg-[#ddd6ff] transition-colors shrink-0"
//           style={{ fontFamily: "var(--font-lexend), sans-serif" }}
//         >
//           <Image
//             src="/Talena-AI-Icon.svg"
//             alt="Talena AI"
//             width={24}
//             height={24}
//             className="flex-shrink-0"
//             unoptimized
//           />
//           My Preferences
//         </button>
//       </div>

//       {/* Matches Cards Container */}
//       {/* Micro Layout: Flexbox for 1D vertical scrollable list with fluid spacing */}
//       <div
//         className="flex-1 overflow-y-auto overflow-x-visible flex flex-col min-h-0 w-full [&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#cbcbcb] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-[#fbfbfb] [&::-webkit-scrollbar-thumb]:hover:bg-[#a0a0a0]"
//         style={{
//           scrollbarWidth: "thin",
//           scrollbarColor: "#cbcbcb transparent",
//           // Fluid gap: scales from 16px (mobile) to 20px (desktop)
//           gap: 'clamp(1rem, 1.5vw, 1.25rem)',
//         }}
//       >
//         {isLoading ? (
//           <div className="flex items-center justify-center h-full min-h-[12rem]">
//             <p className="text-[#001a32]">Loading match-tuning jobs...</p>
//           </div>
//         ) : matchTuningJobs.length === 0 ? (
//           <div className="flex items-center justify-center h-full min-h-[12rem]">
//             <p className="text-[#001a32]">No match-tuning jobs found</p>
//           </div>
//         ) : (
//           matchTuningJobs.map((job) => {
//             if ("progress_bar" in job) return null;
//             return (
//               <div key={job.job_id} className="shrink-0">
//                 <JobUpdateCard
//                   variant="match"
//                   size={screenSize}
//                   updateTitle={job.title}
//                   updateSalary={`${formatSalary(job.salary, job.salary_type)}k/yr`}
//                   updateMatch={job.match_percentage}
//                   updateLocation={formatLocation(
//                     job.location_city,
//                     job.location_state,
//                     job.employer_name,
//                   )}
//                   updateActionLabel="Apply"
//                   onUpdateAction={() => onApply(job.job_id)}
//                   onExpand={() => onExpand(job.job_id)}
//                 />
//               </div>
//             );
//           })
//         )}
//       </div>
//     </div>
//   );
// }
