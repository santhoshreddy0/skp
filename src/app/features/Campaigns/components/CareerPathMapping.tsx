"use client";

export interface CareerNode {
  id: string;
  label: string;
  x: number;
  y: number;
  type: "start" | "intermediate" | "end" | "you";
  description?: string;
  salary?: string;
  matchPercentage?: number;
  icon?: string;
}

export interface CareerEdge {
  from: string;
  to: string;
  type: "primary" | "secondary" | "alternate";
  isDashed?: boolean;
  isHighlighted?: boolean;
}

export interface CareerPathData {
  layout: "vertical" | "horizontal" | "alternate";
  nodes: CareerNode[];
  edges: CareerEdge[];
  promptText: string;
  color: string;
}

export const careerPathsMapping: { [key: string]: CareerPathData } = {
  "Travel RN": {
    layout: "alternate",
    color: "#F59E0B",
    nodes: [
      {
        id: "you",
        label: "You",
        x: 100,
        y: 200,
        type: "you",
        description: "Your current position",
      },
      {
        id: "crna",
        label: "Certified Registered Nurse Anesthetist (CRNA)",
        x: 400,
        y: 100,
        type: "end",
        salary: "$150k",
        matchPercentage: 80,
        icon: "🎯",
      },
      {
        id: "clinical-info",
        label: "Clinical Information Nurse",
        x: 250,
        y: 150,
        type: "intermediate",
        salary: "$110k",
        matchPercentage: 75,
        icon: "💻",
      },
      {
        id: "clinical-manager",
        label: "Clinical Information Manager",
        x: 400,
        y: 250,
        type: "end",
        salary: "$130k",
        matchPercentage: 70,
        icon: "👔",
      },
      {
        id: "pediatric",
        label: "Pediatric RN",
        x: 300,
        y: 300,
        type: "intermediate",
        salary: "$85k",
        matchPercentage: 88,
        icon: "👶",
      },
      {
        id: "specialty",
        label: "Specialty Certification",
        x: 500,
        y: 200,
        type: "end",
        salary: "$120k",
        matchPercentage: 85,
        icon: "🏆",
      },
    ],
    edges: [
      { from: "you", to: "crna", type: "primary", isHighlighted: true },
      { from: "you", to: "clinical-info", type: "secondary" },
      {
        from: "clinical-info",
        to: "clinical-manager",
        type: "primary",
        isHighlighted: true,
      },
      { from: "you", to: "pediatric", type: "alternate", isDashed: true },
      { from: "crna", to: "specialty", type: "alternate", isDashed: true },
    ],
    promptText: "Ask about Travel RN career opportunities and pathways",
  },
  "Cathlab Tech": {
    layout: "horizontal",
    color: "#1E40AF",
    nodes: [
      {
        id: "you",
        label: "You",
        x: 100,
        y: 200,
        type: "you",
        description: "Your current position",
      },
      {
        id: "rad-tech",
        label: "Radiology Tech",
        x: 200,
        y: 200,
        type: "intermediate",
        salary: "$60k",
        matchPercentage: 85,
        icon: "📷",
      },
      {
        id: "cathlab",
        label: "Cathlab Tech",
        x: 300,
        y: 200,
        type: "end",
        salary: "$75k",
        matchPercentage: 88,
        icon: "❤️",
      },
      {
        id: "advanced",
        label: "Advanced Cathlab Tech",
        x: 400,
        y: 200,
        type: "end",
        salary: "$90k",
        matchPercentage: 80,
        icon: "⚡",
      },
      {
        id: "supervisor",
        label: "Cathlab Supervisor",
        x: 500,
        y: 200,
        type: "end",
        salary: "$105k",
        matchPercentage: 75,
        icon: "👥",
      },
    ],
    edges: [
      { from: "you", to: "rad-tech", type: "primary", isHighlighted: true },
      { from: "rad-tech", to: "cathlab", type: "primary", isHighlighted: true },
      { from: "cathlab", to: "advanced", type: "secondary" },
      { from: "advanced", to: "supervisor", type: "alternate", isDashed: true },
    ],
    promptText: "Ask about Cathlab Tech career progression and opportunities",
  },
  "ICU RN": {
    layout: "vertical",
    color: "#46E9D9",
    nodes: [
      {
        id: "you",
        label: "You",
        x: 200,
        y: 100,
        type: "you",
        description: "Your current position",
      },
      {
        id: "med-surg",
        label: "Med-Surg Nurse",
        x: 200,
        y: 200,
        type: "intermediate",
        salary: "$68k",
        matchPercentage: 87,
        icon: "🏥",
      },
      {
        id: "icu",
        label: "ICU RN",
        x: 200,
        y: 300,
        type: "end",
        salary: "$85k",
        matchPercentage: 95,
        icon: "🚨",
      },
      {
        id: "ccrn",
        label: "CCRN Certified",
        x: 200,
        y: 400,
        type: "end",
        salary: "$100k",
        matchPercentage: 88,
        icon: "🎓",
      },
      {
        id: "charge",
        label: "ICU Charge Nurse",
        x: 200,
        y: 500,
        type: "end",
        salary: "$110k",
        matchPercentage: 82,
        icon: "👑",
      },
    ],
    edges: [
      { from: "you", to: "med-surg", type: "primary", isHighlighted: true },
      { from: "med-surg", to: "icu", type: "primary", isHighlighted: true },
      { from: "icu", to: "ccrn", type: "secondary" },
      { from: "ccrn", to: "charge", type: "alternate", isDashed: true },
    ],
    promptText: "Ask about ICU RN career development and certifications",
  },
  "Float Pool Nurse": {
    layout: "alternate",
    color: "#9CBB8F",
    nodes: [
      {
        id: "you",
        label: "You",
        x: 100,
        y: 200,
        type: "you",
        description: "Your current position",
      },
      {
        id: "staff-rn",
        label: "Staff RN",
        x: 200,
        y: 150,
        type: "intermediate",
        salary: "$75k",
        matchPercentage: 90,
        icon: "👩‍⚕️",
      },
      {
        id: "float-pool",
        label: "Float Pool Nurse",
        x: 300,
        y: 100,
        type: "end",
        salary: "$78k",
        matchPercentage: 85,
        icon: "🔄",
      },
      {
        id: "diverse-exp",
        label: "Diverse Experience",
        x: 300,
        y: 300,
        type: "end",
        salary: "$85k",
        matchPercentage: 88,
        icon: "🌟",
      },
      {
        id: "specialist",
        label: "Unit Specialist",
        x: 400,
        y: 200,
        type: "end",
        salary: "$95k",
        matchPercentage: 80,
        icon: "🎯",
      },
    ],
    edges: [
      { from: "you", to: "staff-rn", type: "secondary" },
      { from: "you", to: "float-pool", type: "primary", isHighlighted: true },
      {
        from: "float-pool",
        to: "diverse-exp",
        type: "alternate",
        isDashed: true,
      },
      {
        from: "diverse-exp",
        to: "specialist",
        type: "primary",
        isHighlighted: true,
      },
    ],
    promptText: "Ask about Float Pool Nurse flexibility and career growth",
  },
  "Staff RN": {
    layout: "horizontal",
    color: "#8C72FF",
    nodes: [
      {
        id: "you",
        label: "You",
        x: 100,
        y: 200,
        type: "you",
        description: "Your current position",
      },
      {
        id: "new-grad",
        label: "New Grad RN",
        x: 200,
        y: 200,
        type: "intermediate",
        salary: "$60k",
        matchPercentage: 85,
        icon: "🎓",
      },
      {
        id: "staff-rn",
        label: "Staff RN",
        x: 300,
        y: 200,
        type: "end",
        salary: "$75k",
        matchPercentage: 95,
        icon: "👩‍⚕️",
      },
      {
        id: "charge",
        label: "Charge Nurse",
        x: 400,
        y: 200,
        type: "end",
        salary: "$85k",
        matchPercentage: 80,
        icon: "👑",
      },
      {
        id: "manager",
        label: "Nurse Manager",
        x: 500,
        y: 200,
        type: "end",
        salary: "$100k",
        matchPercentage: 75,
        icon: "👔",
      },
    ],
    edges: [
      { from: "you", to: "new-grad", type: "primary", isHighlighted: true },
      {
        from: "new-grad",
        to: "staff-rn",
        type: "primary",
        isHighlighted: true,
      },
      { from: "staff-rn", to: "charge", type: "secondary" },
      { from: "charge", to: "manager", type: "alternate", isDashed: true },
    ],
    promptText:
      "Ask about Staff RN career advancement and leadership opportunities",
  },
  Telemetry: {
    layout: "vertical",
    color: "#F5CE56",
    nodes: [
      {
        id: "you",
        label: "You",
        x: 200,
        y: 100,
        type: "you",
        description: "Your current position",
      },
      {
        id: "med-surg",
        label: "Med-Surg",
        x: 200,
        y: 200,
        type: "intermediate",
        salary: "$68k",
        matchPercentage: 87,
        icon: "🏥",
      },
      {
        id: "telemetry",
        label: "Telemetry Nurse",
        x: 200,
        y: 300,
        type: "end",
        salary: "$80k",
        matchPercentage: 91,
        icon: "📊",
      },
      {
        id: "cardiac",
        label: "Cardiac Certification",
        x: 200,
        y: 400,
        type: "end",
        salary: "$90k",
        matchPercentage: 86,
        icon: "❤️",
      },
      {
        id: "cardiac-icu",
        label: "Cardiac ICU Nurse",
        x: 200,
        y: 500,
        type: "end",
        salary: "$95k",
        matchPercentage: 83,
        icon: "🚨",
      },
    ],
    edges: [
      { from: "you", to: "med-surg", type: "primary", isHighlighted: true },
      {
        from: "med-surg",
        to: "telemetry",
        type: "primary",
        isHighlighted: true,
      },
      { from: "telemetry", to: "cardiac", type: "secondary" },
      { from: "cardiac", to: "cardiac-icu", type: "alternate", isDashed: true },
    ],
    promptText:
      "Ask about Telemetry Nurse cardiac monitoring and certification paths",
  },
};

export const getCareerPathData = (chip: string): CareerPathData => {
  const data = careerPathsMapping[chip as keyof typeof careerPathsMapping];
  return (
    data ||
    careerPathsMapping["Travel RN"] || {
      layout: "vertical",
      nodes: [],
      edges: [],
      promptText: "Default career path",
      color: "#46E9D9",
    }
  );
};

export const getHighlightedEdges = (chip: string): CareerEdge[] => {
  const data = getCareerPathData(chip);
  return data.edges.filter((edge) => edge.isHighlighted);
};

export const getDashedEdges = (chip: string): CareerEdge[] => {
  const data = getCareerPathData(chip);
  return data.edges.filter((edge) => edge.isDashed);
};
