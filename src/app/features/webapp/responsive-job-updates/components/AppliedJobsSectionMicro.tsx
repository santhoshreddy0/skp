// TODO: Implement this component later when responsive job updates are implemented

// /**
//  * Applied Jobs Section - Micro Layout
//  *
//  * Step 3: Component Internal Layout (Micro)
//  *
//  * Micro Layout Principles:
//  * - Flexible sizing (no fixed widths)
//  * - Relative units (rem) for spacing
//  * - Grid for 2D layout (left cards + right details)
//  * - Container-adaptive (works in any container width)
//  * - Mobile-first: Stack vertically, then side-by-side on larger screens
//  * - Responsive from mobile to desktop
//  */

// import * as React from "react";
// import { JobUpdateCard, AppliedJobExpandedCard } from "@components/ui/JobUpdateCards";
// import { cn } from "@lib/utils";
// import { formatAppliedTime, formatSalary, formatLocation } from "@app/features/webapp/job-updates/utils/formatters";
// import { transformJobExpandedCard } from "@app/features/webapp/job-updates/utils/transformers";
// import type { JobSmallCard, JobExpandedCard } from "@app/features/webapp/job-updates/types";

// interface AppliedJobsSectionMicroProps {
//   appliedJobs: JobSmallCard[];
//   selectedJobId: string | null;
//   selectedJobDetails: JobExpandedCard | null;
//   hoveredJobId: string | null;
//   screenSize: "laptop" | "desktop";
//   isLoadingApplied: boolean;
//   isLoadingJobDetails: boolean;
//   onJobSelect: (jobId: string) => void;
//   onJobHover: (jobId: string | null) => void;
//   scrollbarState?: {
//     hasScrollableContent: boolean;
//     thumbHeight: number;
//     thumbTop: number;
//   };
//   leftCardsRef?: React.RefObject<HTMLDivElement>;
//   scrollbarRef?: React.RefObject<HTMLDivElement>;
// }

// export function AppliedJobsSectionMicro({
//   appliedJobs,
//   selectedJobId,
//   selectedJobDetails,
//   hoveredJobId,
//   screenSize,
//   isLoadingApplied,
//   isLoadingJobDetails,
//   onJobSelect,
//   onJobHover,
//   scrollbarState,
//   leftCardsRef,
//   scrollbarRef,
// }: AppliedJobsSectionMicroProps) {
//   const transformedJobDetails = selectedJobDetails
//     ? transformJobExpandedCard(selectedJobDetails, screenSize === "laptop")
//     : null;

//   return (
//     <div
//       className="bg-[#fbfbfb] border border-[#d9d9d9] rounded-tl-[30px] rounded-tr-[30px] overflow-hidden w-full flex flex-col desktop:flex-row min-h-[20rem] laptop:min-h-[25rem] desktop:min-h-[36rem]"
//     >
//       {/* Micro Layout: Grid for 2D layout using fluid patterns */}
//       {/* Mobile/Tablet: Stack vertically, Desktop: Side-by-side with flexible ratios */}
//       <div
//         className="flex flex-col desktop:grid w-full flex-1"
//         style={{
//           // Fluid grid: Left panel (min 300px, max 40%), Right panel (min 400px, max 60%)
//           // On mobile/tablet: single column (handled by flex-col)
//           // On desktop: two columns with flexible ratios
//           gridTemplateColumns: 'minmax(300px, 40%) minmax(400px, 60%)',
//           gap: 0,
//         }}
//       >
//         {/* Left Side - Applied Jobs List */}
//         {/* Micro Layout: Flexible container for job cards */}
//         <div
//           ref={leftCardsRef}
//           className="flex flex-col overflow-y-auto w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] min-h-[12rem] laptop:min-h-[16rem] desktop:min-h-[36rem]"
//         >
//           {isLoadingApplied ? (
//             <div className="flex items-center justify-center h-full p-4">
//               <p className="text-[#001a32]">Loading applied jobs...</p>
//             </div>
//           ) : appliedJobs.length === 0 ? (
//             <div className="flex items-center justify-center h-full p-4">
//               <p className="text-[#001a32]">No applied jobs found</p>
//             </div>
//           ) : (
//             appliedJobs.map((job, index) => {
//               const isSelected = selectedJobId === job.job_id;
//               const isHovered = hoveredJobId === job.job_id;
//               const isFirst = index === 0;
//               const position = isFirst ? ("Top" as const) : ("Regular" as const);
//               const state = isSelected
//                 ? ("Hover/Selected" as const)
//                 : ("Default" as const);

//               return (
//                 <JobUpdateCard
//                   key={job.job_id}
//                   variant="applied"
//                   size={screenSize}
//                   updateTitle={job.title}
//                   updateSalary={formatSalary(job.salary, job.salary_type)}
//                   updateMatch={job.match_percentage}
//                   updateLocation={formatLocation(
//                     job.location_city,
//                     job.location_state,
//                     job.employer_name,
//                   )}
//                   appliedTime={formatAppliedTime(
//                     job.applied_ago_int,
//                     job.applied_ago_type,
//                   )}
//                   appliedPosition={position}
//                   appliedState={state}
//                   isHovered={isHovered && !isSelected}
//                   onUpdateAction={() => onJobSelect(job.job_id)}
//                   onMouseEnter={() => onJobHover(job.job_id)}
//                   onMouseLeave={() => onJobHover(null)}
//                   className={cn(isFirst && "rounded-tl-[29px]")}
//                 />
//               );
//             })
//           )}
//         </div>

//         {/* Right Side - Job Details */}
//         {/* Micro Layout: Flexible container for job details with fluid spacing */}
//         <div
//           className="flex flex-col overflow-y-auto overflow-x-hidden w-full min-h-[12rem] laptop:min-h-[16rem]"
//           style={{
//             padding: 'clamp(1rem, 3vw, 2rem)', // Fluid padding: 16px to 32px
//             gap: 'clamp(1rem, 2vw, 1.5rem)', // Fluid gap: 16px to 24px
//           }}
//         >
//           {isLoadingJobDetails ? (
//             <div className="flex items-center justify-center h-full">
//               <p className="text-[#001a32]">Loading job details...</p>
//             </div>
//           ) : transformedJobDetails ? (
//             <AppliedJobExpandedCard
//               size={screenSize}
//               jobTitle={transformedJobDetails.jobTitle}
//               hospitalName={transformedJobDetails.hospitalName}
//               applicantsCount={transformedJobDetails.applicantsCount}
//               hospitalLogo={transformedJobDetails.hospitalLogo}
//               aboutTheRole={transformedJobDetails.aboutTheRole}
//               requirements={transformedJobDetails.requirements}
//               keySkills={transformedJobDetails.keySkills}
//               matchPercentage={transformedJobDetails.matchPercentage}
//               startDate={transformedJobDetails.startDate}
//               shiftType={transformedJobDetails.shiftType}
//               shiftSchedule={transformedJobDetails.shiftSchedule}
//               locationName={transformedJobDetails.locationName}
//               locationAddress={transformedJobDetails.locationAddress}
//               currentStep={transformedJobDetails.currentStep}
//               totalSteps={transformedJobDetails.totalSteps}
//               nextStep={transformedJobDetails.nextStep}
//             />
//           ) : (
//             <div className="flex items-center justify-center h-full">
//               <p className="text-[#001a32]">Select a job to view details</p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
