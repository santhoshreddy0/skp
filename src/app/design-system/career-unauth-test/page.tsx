"use client";

import { useState } from "react";
import CareerPageTest from "./career-unauth-page-test";
import Button from "../../../components/ui/Button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../../components/ui/Card";
import {
  CHIP_TO_PATH_TYPE,
  pathTypeToColor,
  ROLE_ID_TO_DEFAULT_PATH_TYPE,
} from "./constants/pathMapping";

// Role-specific career path data (aligned with career-unauth.tsx)
type RoleCareerPathData = {
  currentRole: string;
  greenNodes: [string, string, string]; // first, second, third layer
  blueNodes: [string, string, string];
  orangeNodes: [string, string, string];
};

const ROLE_CAREER_PATHS: Record<string, RoleCareerPathData> = {
  "physician-assistant": {
    currentRole: "Physician Assistant",
    greenNodes: [
      "Manager of Advanced Practices",
      "Executive Director of Advanced Practices",
      "Chief Advanced Practices Officer",
    ],
    blueNodes: [
      "CME Content Reviewer",
      "Lead Physician Assistant",
      "Director of PA Services",
    ],
    orangeNodes: [
      "Epic Analyst",
      "Clinical Research PA",
      "Healthcare Administrator",
    ],
  },
  "aesthetic-nurse": {
    currentRole: "Aesthetic Nurse",
    greenNodes: [
      "Aesthetic Nurse Practitioner",
      "Aesthetic Injector",
      "Medical Spa Director",
    ],
    blueNodes: ["Plastic SurgeryNurse", "Lateral Role #2", "Lateral Role #3"],
    orangeNodes: [
      "Brand Clinical Advisor",
      "Alternate Role #2",
      "Alternate Role #3",
    ],
  },
  "travel-rn": {
    currentRole: "Travel RN",
    greenNodes: [
      "Senior Travel Nurse",
      "Travel Nurse Manager",
      "Director of Travel Nursing",
    ],
    blueNodes: [
      "Specialty Travel Nurse",
      "Travel Nurse Coordinator",
      "Regional Travel Director",
    ],
    orangeNodes: [
      "Travel Nurse Educator",
      "Recruitment Specialist",
      "Healthcare Staffing Director",
    ],
  },
  "nurse-practitioner": {
    currentRole: "Nurse Practitioner",
    greenNodes: [
      "Advanced Nurse Practitioner",
      "NP Program Director",
      "Chief Nursing Officer",
    ],
    blueNodes: [
      "Child & Adolescent Psychiatric NP",
      "Telehealth Nurse Practitioner",
      "Behavioral Nurse Practitioner",
    ],
    orangeNodes: [
      "Clinical Informatics Specialist",
      "Clinical Researcher",
      "Healthcare Executive",
    ],
  },
  "icu-nurse": {
    currentRole: "ICU Nurse",
    greenNodes: [
      "ICU Charge Nurse",
      "ICU Nurse Manager",
      "Critical Care Director",
    ],
    blueNodes: ["PCU RN", "Emergency Department RN", "Oncology RN"],
    orangeNodes: [
      "Clinical Research Coordinator",
      "Critical Care Researcher",
      "Healthcare Administrator",
    ],
  },
  "registered-nurse": {
    currentRole: "Registered Nurse",
    greenNodes: [
      "Pediatric Charge Nurse",
      "Nurse Manager",
      "Director of Nursing",
    ],
    blueNodes: ["Pediatric RN", "Nursing Supervisor", "Chief Nursing Officer"],
    orangeNodes: [
      "Clinical Research Associate",
      "Drug Safety Associate",
      "Clinical/Drug Safety Scientist",
    ],
  },
  "staff-rn": {
    currentRole: "Staff RN",
    greenNodes: ["Charge Nurse", "Unit Manager", "Nursing Director"],
    blueNodes: ["NICU RN", "Department Supervisor", "Director of Patient Care"],
    orangeNodes: [
      "Clinical Systems Analyst",
      "Clinical Informatics Specialist",
      "Senior Clinical Analyst",
    ],
  },
};

// Mapping constants are now imported from pathMapping.ts
// CHIP_TO_ROLE_ID is still defined here for the test page UI
const CHIP_TO_ROLE_ID: Record<string, string> = {
  "Physician Assistant": "physician-assistant",
  "Aesthetic Nurse": "aesthetic-nurse",
  "Nurse Practitioner": "nurse-practitioner",
  "ICU Nurse": "icu-nurse",
  "Registered Nurse": "registered-nurse",
  "Staff RN": "staff-rn",
  "Travel RN": "travel-rn",
};

const AVAILABLE_ROLES = Object.keys(CHIP_TO_ROLE_ID);

export default function CareerUnauthTestPage() {
  const [selectedRole, setSelectedRole] = useState<string>(
    "Physician Assistant",
  );
  const [selectedPathType, setSelectedPathType] = useState<
    "vertical" | "lateral" | "alternate"
  >("vertical");
  const [roleId, setRoleId] = useState<string>("physician-assistant");
  const [visiblePathway, setVisiblePathway] = useState<
    "green" | "blue" | "orange"
  >("green");

  // Update roleId and pathType when role changes
  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
    const newRoleId = CHIP_TO_ROLE_ID[role] || "registered-nurse";
    const newPathType = CHIP_TO_PATH_TYPE[role] || "vertical";
    setRoleId(newRoleId);
    setSelectedPathType(newPathType);
    setVisiblePathway(pathTypeToColor(newPathType));
  };

  // Update pathType and visiblePathway when pathType changes
  const handlePathTypeChange = (
    pathType: "vertical" | "lateral" | "alternate",
  ) => {
    setSelectedPathType(pathType);
    setVisiblePathway(pathTypeToColor(pathType));
  };

  // Manual override for testing
  const handleManualOverride = () => {
    const defaultPathType = ROLE_ID_TO_DEFAULT_PATH_TYPE[roleId] || "vertical";
    setSelectedPathType(defaultPathType);
    setVisiblePathway(pathTypeToColor(defaultPathType));
  };

  return (
    <div className="min-h-screen bg-[#FCFCFC] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Career Unauth - Path Mapping Test
          </h1>
          <p className="text-gray-600">
            Test the implementation plan for dynamic path highlighting with
            roleId-specific data
          </p>
        </div>

        {/* Control Panel */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Test Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Select Role (Chip)
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_ROLES.map((role) => (
                  <Button
                    key={role}
                    size="sm"
                    variant={selectedRole === role ? "primary" : "outline"}
                    onClick={() => handleRoleChange(role)}
                  >
                    {role}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Selected: <strong>{selectedRole}</strong> → roleId:{" "}
                <code>{roleId}</code>
              </p>
            </div>

            {/* Path Type Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Path Type
              </label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={
                    selectedPathType === "vertical" ? "primary" : "outline"
                  }
                  onClick={() => handlePathTypeChange("vertical")}
                >
                  Vertical (Green)
                </Button>
                <Button
                  size="sm"
                  variant={
                    selectedPathType === "lateral" ? "primary" : "outline"
                  }
                  onClick={() => handlePathTypeChange("lateral")}
                >
                  Lateral (Blue)
                </Button>
                <Button
                  size="sm"
                  variant={
                    selectedPathType === "alternate" ? "primary" : "outline"
                  }
                  onClick={() => handlePathTypeChange("alternate")}
                >
                  Alternate (Orange)
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Selected: <strong>{selectedPathType}</strong> → visiblePathway:{" "}
                <code>{visiblePathway}</code>
              </p>
            </div>

            {/* Current State Display */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Current State</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">roleId:</span>{" "}
                  <code className="bg-white px-2 py-1 rounded">{roleId}</code>
                </div>
                <div>
                  <span className="text-gray-600">pathType:</span>{" "}
                  <code className="bg-white px-2 py-1 rounded">
                    {selectedPathType}
                  </code>
                </div>
                <div>
                  <span className="text-gray-600">visiblePathway:</span>{" "}
                  <code className="bg-white px-2 py-1 rounded">
                    {visiblePathway}
                  </code>
                </div>
                <div>
                  <span className="text-gray-600">Expected Color:</span>{" "}
                  <span
                    className="inline-block w-6 h-6 rounded"
                    style={{
                      backgroundColor:
                        visiblePathway === "green"
                          ? "#9CBB8F"
                          : visiblePathway === "blue"
                            ? "#8C72FF"
                            : "#F5CE56",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Mapping Info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">
                Mapping Logic (from pathMapping.ts)
              </h3>
              <div className="text-sm space-y-1">
                <p>
                  <strong>CHIP_TO_PATH_TYPE:</strong> {selectedRole} →{" "}
                  {CHIP_TO_PATH_TYPE[selectedRole] || "N/A"}
                </p>
                <p>
                  <strong>CHIP_TO_ROLE_ID:</strong> {selectedRole} →{" "}
                  {CHIP_TO_ROLE_ID[selectedRole] || "N/A"}
                </p>
                <p>
                  <strong>pathTypeToColor:</strong> {selectedPathType} →{" "}
                  {visiblePathway}
                </p>
                <p>
                  <strong>ROLE_ID_TO_DEFAULT_PATH_TYPE:</strong> {roleId} →{" "}
                  {ROLE_ID_TO_DEFAULT_PATH_TYPE[roleId] || "N/A"}
                </p>
              </div>
            </div>

            {/* Simulated URL */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">
                Simulated URL (CampaignPage → career-unauth)
              </h3>
              <div className="text-sm">
                <code className="bg-white px-2 py-1 rounded block break-all">
                  /career-unauth?roleId={roleId}&pathType={selectedPathType}
                </code>
                <p className="text-xs text-gray-600 mt-2">
                  This is what CampaignPage.tsx would generate when routing to
                  the career-unauth page.
                </p>
              </div>
            </div>

            {/* Reset Button */}
            <div>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleManualOverride}
              >
                Reset to Role Default Path Type
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Role Data Display */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Role-Specific Node Data</CardTitle>
            <p className="text-sm text-gray-600">
              Showing node data from ROLE_CAREER_PATHS for:{" "}
              <strong>{roleId}</strong>
            </p>
          </CardHeader>
          <CardContent>
            {ROLE_CAREER_PATHS[roleId] ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Current Role:</h3>
                  <p className="text-lg">
                    {ROLE_CAREER_PATHS[roleId].currentRole}
                  </p>
                </div>
                <div className="grid grid-cols-1 laptop:grid-cols-3 gap-4">
                  {/* Green Nodes (Vertical) */}
                  <div className="border-l-4 border-green-500 pl-4">
                    <h3 className="font-semibold mb-2 text-green-700">
                      Green Nodes (Vertical)
                    </h3>
                    <ul className="space-y-1 text-sm">
                      {ROLE_CAREER_PATHS[roleId].greenNodes.map((node, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="mr-2 text-green-600">•</span>
                          <span
                            className={
                              visiblePathway === "green" &&
                              selectedPathType === "vertical"
                                ? "font-semibold"
                                : ""
                            }
                          >
                            {node}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {/* Blue Nodes (Lateral) */}
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h3 className="font-semibold mb-2 text-blue-700">
                      Blue Nodes (Lateral)
                    </h3>
                    <ul className="space-y-1 text-sm">
                      {ROLE_CAREER_PATHS[roleId].blueNodes.map((node, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="mr-2 text-blue-600">•</span>
                          <span
                            className={
                              visiblePathway === "blue" &&
                              selectedPathType === "lateral"
                                ? "font-semibold"
                                : ""
                            }
                          >
                            {node}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {/* Orange Nodes (Alternate) */}
                  <div className="border-l-4 border-orange-500 pl-4">
                    <h3 className="font-semibold mb-2 text-orange-700">
                      Orange Nodes (Alternate)
                    </h3>
                    <ul className="space-y-1 text-sm">
                      {ROLE_CAREER_PATHS[roleId].orangeNodes.map(
                        (node, idx) => (
                          <li key={idx} className="flex items-start">
                            <span className="mr-2 text-orange-600">•</span>
                            <span
                              className={
                                visiblePathway === "orange" &&
                                selectedPathType === "alternate"
                                  ? "font-semibold"
                                  : ""
                              }
                            >
                              {node}
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg text-sm">
                  <p className="font-semibold mb-1">
                    Currently Active Pathway:
                  </p>
                  <p>
                    <strong>{visiblePathway.toUpperCase()}</strong> (
                    {selectedPathType}) - These nodes should be highlighted in
                    the component below.
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-red-600">No data found for roleId: {roleId}</p>
            )}
          </CardContent>
        </Card>

        {/* Test Scenarios */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Test Scenarios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">
                  Scenario 1: Physician Assistant (Vertical/Green)
                </h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    handleRoleChange("Physician Assistant");
                    handlePathTypeChange("vertical");
                  }}
                >
                  Load Scenario
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  Scenario 2: Aesthetic Nurse (Vertical/Green)
                </h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    handleRoleChange("Aesthetic Nurse");
                    handlePathTypeChange("vertical");
                  }}
                >
                  Load Scenario
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  Scenario 3: Nurse Practitioner (Lateral/Blue)
                </h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    handleRoleChange("Nurse Practitioner");
                    handlePathTypeChange("lateral");
                  }}
                >
                  Load Scenario
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  Scenario 4: ICU Nurse (Lateral/Blue)
                </h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    handleRoleChange("ICU Nurse");
                    handlePathTypeChange("lateral");
                  }}
                >
                  Load Scenario
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  Scenario 5: Registered Nurse (Alternate/Orange)
                </h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    handleRoleChange("Registered Nurse");
                    handlePathTypeChange("alternate");
                  }}
                >
                  Load Scenario
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  Scenario 6: Staff RN (Alternate/Orange)
                </h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    handleRoleChange("Staff RN");
                    handlePathTypeChange("alternate");
                  }}
                >
                  Load Scenario
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  Scenario 7: Override Path Type
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  Test Physician Assistant with Lateral path (should show blue
                  pathway)
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    handleRoleChange("Physician Assistant");
                    handlePathTypeChange("lateral");
                  }}
                >
                  Load Scenario
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Component Render */}
        <Card>
          <CardHeader>
            <CardTitle>
              CareerPageTest Component (Implementation Test)
            </CardTitle>
            <p className="text-sm text-gray-600">
              Simulated URL params: roleId={roleId}, pathType={selectedPathType}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              This component simulates the routing logic from CampaignPage →
              career-unauth/page.tsx
            </p>
          </CardHeader>
          <CardContent>
            <div
              className="border border-gray-200 rounded-lg p-4 bg-white"
              style={{ minHeight: "600px" }}
            >
              <CareerPageTest
                roleId={roleId}
                pathType={selectedPathType}
                onOpenSignup={() => {
                  console.log("Signup requested");
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Implementation Notes */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Implementation Notes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <p>
              <strong>Current Status:</strong> This test page demonstrates the
              mapping logic from the implementation plan.
            </p>
            <p>
              <strong>What to Test:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>
                Verify that selecting different roles updates roleId correctly
              </li>
              <li>
                Verify that pathType maps to the correct visiblePathway color
              </li>
              <li>
                Verify that the CareerMapPreSignup component receives the
                correct props
              </li>
              <li>
                Verify that the correct pathway (green/blue/orange) is
                highlighted
              </li>
              <li>
                Verify that role-specific data is displayed (check node labels)
              </li>
            </ul>
            <p className="mt-4">
              <strong>Implementation Status:</strong> This test page
              demonstrates the complete implementation plan:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4 mt-2">
              <li>
                ✅ Step 1: Created <code>constants/pathMapping.ts</code> with
                all mapping constants
              </li>
              <li>
                ✅ Step 2: Simulated routing logic in test controls (Option A)
              </li>
              <li>
                ✅ Step 3: Created <code>career-unauth-page-test.tsx</code> that
                extracts pathType and maps to visiblePathway
              </li>
              <li>
                ✅ Step 4: Created <code>career-unauth-test.tsx</code> that uses
                roleId + visiblePathway for hardcoded data
              </li>
            </ul>
            <p className="mt-4">
              <strong>Next Steps:</strong> Once verified, apply these changes to
              the actual production files:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4 mt-2">
              <li>
                Create{" "}
                <code>src/app/features/Campaigns/constants/pathMapping.ts</code>
              </li>
              <li>
                Update <code>CampaignPage.tsx</code> routing logic
              </li>
              <li>
                Update <code>career-unauth/page.tsx</code> to extract pathType
                from URL
              </li>
              <li>
                Update <code>career-unauth.tsx</code> hardcoded data useEffect
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
