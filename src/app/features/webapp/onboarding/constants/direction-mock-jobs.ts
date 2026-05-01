export interface DirectionMockJob {
  id: string;
  variant: "purple" | "green";
  title: string;
  employer: string;
  applicantsLabel: string;
  salary: string;
  postedLabel: string;
}

export const DIRECTION_MOCK_JOBS: DirectionMockJob[] = [
  {
    id: "j1",
    variant: "green",
    title: "Clinical Research Coordinator",
    employer: "Stanford Health Care",
    applicantsLabel: "35 Applicants",
    salary: "$160k/yr",
    postedLabel: "Posted 1 hour ago",
  },
  {
    id: "j2",
    variant: "purple",
    title: "Clinical Data Manager",
    employer: "Stanford Health Care",
    applicantsLabel: "35 Applicants",
    salary: "$160k/yr",
    postedLabel: "Posted 1 hour ago",
  },
  {
    id: "j3",
    variant: "green",
    title: "Critical Care RN",
    employer: "Stanford Health Care",
    applicantsLabel: "35 Applicants",
    salary: "$160k/yr",
    postedLabel: "Posted 1 hour ago",
  },
  {
    id: "j4",
    variant: "purple",
    title: "Clinical Trial Manager",
    employer: "Stanford Health Care",
    applicantsLabel: "28 Applicants",
    salary: "$155k/yr",
    postedLabel: "Posted 3 hours ago",
  },
];
