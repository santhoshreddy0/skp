// Map chip names to path types
export const CHIP_TO_PATH_TYPE: Record<
  string,
  "vertical" | "lateral" | "alternate"
> = {
  "Physician Assistant": "vertical",
  "Aesthetic Nurse": "vertical",
  "Nurse Practitioner": "lateral",
  "ICU RN": "lateral",
  // "Registered Nurse": "alternate",
  RN: "alternate",
  "Staff RN": "alternate",
  // "Travel RN": "alternate",
};

// Map path type to color
export function pathTypeToColor(
  pathType: "vertical" | "lateral" | "alternate",
): "green" | "blue" | "orange" {
  switch (pathType) {
    case "vertical":
      return "green";
    case "lateral":
      return "blue";
    case "alternate":
      return "orange";
    default:
      return "green";
  }
}

// Map roleId to default pathType (for fallback when no URL param)
// This ensures each role has a sensible default
export const ROLE_ID_TO_DEFAULT_PATH_TYPE: Record<
  string,
  "vertical" | "lateral" | "alternate"
> = {
  "physician-assistant": "vertical",
  "aesthetic-nurse": "vertical",
  "nurse-practitioner": "lateral",
  "icu-rn": "lateral",
  "registered-nurse": "alternate",
  "staff-rn": "alternate",
  "travel-rn": "alternate",
};
