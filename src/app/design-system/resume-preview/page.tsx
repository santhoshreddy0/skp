"use client";

import * as React from "react";

// Import types and state management from signup component
type Profile = {
  firstName: string;
  middleName: string;
  lastName: string;
  phone: string;
  email: string;
};

type ExperienceItem = {
  role: string;
  organization: string;
  location: string;
  dateRange: string;
};

type EducationItem = {
  degree: string;
  institution: string;
  dateRange: string;
};

type CertificationItem = {
  name: string;
  issuer: string;
  dateRange: string;
};

type LicenseItem = {
  name: string;
  issuer: string;
  dateRange: string;
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-gray-800 mb-1">
      {children}
    </label>
  );
}

export default function ResumePreviewPage() {
  // Mock resume file
  const [resumeFile] = React.useState<File | null>(null);
  const [resumePreviewUrl] = React.useState<string | null>(null);

  // Review step data (editable, scrollable)
  const [profile, setProfile] = React.useState<Profile>({
    firstName: "Emily",
    middleName: "",
    lastName: "Watson",
    phone: "+1 (123) 456-7890",
    email: "emily.watson@thetalentix.com",
  });

  const [workExperience, setWorkExperience] = React.useState<ExperienceItem[]>([
    {
      role: "Nurse Practitioner",
      organization: "UCSF Health",
      location: "Palo Alto, CA",
      dateRange: "Jun 2025 - Present",
    },
    {
      role: "Registered Nurse - Clinical Nurse IV",
      organization: "Memorial Sloan Kettering Cancer Center",
      location: "New York City, NY",
      dateRange: "Aug 2018 - May 2025",
    },
    {
      role: "Certified Nursing Assistant",
      organization: "Memorial Sloan Kettering Cancer Center",
      location: "New York City, NY",
      dateRange: "Sep 2017 - Aug 2018",
    },
  ]);

  const [education, setEducation] = React.useState<EducationItem[]>([
    {
      degree: "Bachelor's of Science in Nursing",
      institution: "Samuel Merritt University",
      dateRange: "Sep 2010 - Jun 2014",
    },
  ]);

  const [certifications, setCertifications] = React.useState<
    CertificationItem[]
  >([
    {
      name: "Advanced Cardiovascular Life Support (ACLS)",
      issuer: "American Heart Association",
      dateRange: "Sep 2026",
    },
    {
      name: "Progressive Care Nursing (Adult) (PCCN)",
      issuer: "American Association of Critical-Care Nurses (AACN)",
      dateRange: "Sep 2026",
    },
    {
      name: "Basic Life Support (BLS)",
      issuer: "American Heart Association",
      dateRange: "Sep 2026",
    },
  ]);

  const [licenses, setLicenses] = React.useState<LicenseItem[]>([
    {
      name: "Registered Nurse (RN)",
      issuer: "87654321",
      dateRange: "Jun 2025",
    },
    {
      name: "Family Nurse Practitioner (FNP-BC)",
      issuer: "123456788",
      dateRange: "Jun 2027",
    },
  ]);

  // State for tracking which items are being edited
  const [editingWorkExperience, setEditingWorkExperience] = React.useState<
    number | null
  >(null);
  const [editingEducation, setEditingEducation] = React.useState<number | null>(
    null,
  );
  const [editingCertification, setEditingCertification] = React.useState<
    number | null
  >(null);
  const [editingLicense, setEditingLicense] = React.useState<number | null>(
    null,
  );
  const [hoveredWorkExperience, setHoveredWorkExperience] = React.useState<
    number | null
  >(null);
  const [hoveredEducation, setHoveredEducation] = React.useState<number | null>(
    null,
  );
  const [hoveredCertification, setHoveredCertification] = React.useState<
    number | null
  >(null);
  const [hoveredLicense, setHoveredLicense] = React.useState<number | null>(
    null,
  );

  function removeFile() {
    // Mock function
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Resume Preview Component
          </h1>
          <p className="text-gray-600">
            Step 6 of the signup flow - Preview and edit resume information
          </p>
        </div>

        {/* Step 6 Component */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="space-y-6">
            {/* Resume File Display */}
            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded bg-gray-200 flex items-center justify-center">
                  <span className="text-xs text-gray-500">PDF</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {resumeFile ? resumeFile.name : "Emily_Watson_Resume.pdf"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {resumeFile
                      ? `${Math.ceil(resumeFile.size / 1024)} KB`
                      : "329 KB"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (resumePreviewUrl)
                      window.open(resumePreviewUrl, "_blank");
                  }}
                  className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                >
                  <span>👁️</span>
                  View
                </button>
                <button
                  onClick={removeFile}
                  className="flex items-center justify-center h-8 w-8 rounded border border-red-300 bg-red-50 hover:bg-red-100"
                  aria-label="Delete"
                >
                  <span className="text-red-600 text-xs">🗑️</span>
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="max-h-[600px] overflow-y-auto rounded-lg border border-gray-200 bg-white p-6 space-y-8">
              {/* Profile Section */}
              <div>
                <h4 className="text-base font-semibold text-gray-900 mb-4">
                  Profile
                </h4>
                <div className="grid grid-cols-1 gap-4 laptop:grid-cols-2">
                  <div>
                    <FieldLabel>First Name*</FieldLabel>
                    <input
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      value={profile.firstName}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          firstName: e.currentTarget.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>Middle Name</FieldLabel>
                    <input
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      value={profile.middleName}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          middleName: e.currentTarget.value,
                        })
                      }
                      placeholder="Middle Name"
                    />
                  </div>
                  <div>
                    <FieldLabel>Last Name*</FieldLabel>
                    <input
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      value={profile.lastName}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          lastName: e.currentTarget.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>Phone Number*</FieldLabel>
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-8 rounded bg-gray-100 flex items-center justify-center">
                        <span className="text-xs">🇺🇸</span>
                      </div>
                      <input
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        value={profile.phone}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            phone: e.currentTarget.value,
                          })
                        }
                        placeholder="+1 (123) 456-7890"
                      />
                    </div>
                  </div>
                  <div className="laptop:col-span-2">
                    <FieldLabel>Email*</FieldLabel>
                    <input
                      type="email"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          email: e.currentTarget.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Work Experience Section */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-semibold text-gray-900">
                    Work Experience
                  </h4>
                  <button
                    className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                    onClick={() => {
                      setWorkExperience((arr) => [
                        ...arr,
                        {
                          role: "",
                          organization: "",
                          location: "",
                          dateRange: "",
                        },
                      ]);
                      setEditingWorkExperience(workExperience.length);
                    }}
                  >
                    <span>+</span>
                    Add Work Experience
                  </button>
                </div>
                <div className="space-y-3">
                  {workExperience.map((item, idx) => {
                    const isEditing = editingWorkExperience === idx;
                    const isHovered = hoveredWorkExperience === idx;
                    const [startDate, endDate] = item.dateRange.includes(" - ")
                      ? item.dateRange.split(" - ")
                      : ["", ""];

                    if (isEditing) {
                      return (
                        <div key={idx} className="rounded-lg bg-white p-4">
                          <div className="grid grid-cols-[1fr_auto_auto] gap-4 items-center">
                            <div className="space-y-4">
                              {/* First Row: Role Title */}
                              <div>
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                  value={item.role}
                                  onChange={(e) =>
                                    setWorkExperience((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              role: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="Role Title"
                                />
                              </div>
                              {/* Second Row: Company Name | Location (together equal role title width) */}
                              <div className="grid grid-cols-[1fr_1fr] gap-4">
                                <div>
                                  <input
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                    value={item.organization}
                                    onChange={(e) =>
                                      setWorkExperience((arr) =>
                                        arr.map((it, i) =>
                                          i === idx
                                            ? {
                                                ...it,
                                                organization:
                                                  e.currentTarget.value,
                                              }
                                            : it,
                                        ),
                                      )
                                    }
                                    placeholder="Company Name"
                                  />
                                </div>
                                <div className="relative">
                                  <input
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 pl-8 text-sm"
                                    value={item.location}
                                    onChange={(e) =>
                                      setWorkExperience((arr) =>
                                        arr.map((it, i) =>
                                          i === idx
                                            ? {
                                                ...it,
                                                location: e.currentTarget.value,
                                              }
                                            : it,
                                        ),
                                      )
                                    }
                                    placeholder="Location"
                                  />
                                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                    📍
                                  </span>
                                </div>
                              </div>
                            </div>
                            {/* Date Stack: Start Date and End Date aligned */}
                            <div className="flex flex-col gap-4 items-end">
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-8 text-sm"
                                  value={startDate}
                                  onChange={(e) =>
                                    setWorkExperience((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: `${e.currentTarget.value} - ${endDate}`,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="Start Date"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📅
                                </span>
                              </div>
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-8 text-sm"
                                  value={endDate}
                                  onChange={(e) =>
                                    setWorkExperience((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: `${startDate} - ${e.currentTarget.value}`,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="End Date"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📅
                                </span>
                              </div>
                            </div>
                            {/* Save Button: Centered between the two rows */}
                            <div className="flex items-center justify-center h-full">
                              <button
                                onClick={() => {
                                  setEditingWorkExperience(null);
                                }}
                                className="rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap text-black"
                                style={{
                                  borderColor: "#46E9D9",
                                  backgroundColor: "white",
                                }}
                              >
                                Save
                              </button>
                            </div>
                          </div>

                          <div className="mt-4">
                            <label className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300"
                                checked={endDate?.toLowerCase() === "present"}
                                onChange={(e) =>
                                  setWorkExperience((arr) =>
                                    arr.map((it, i) =>
                                      i === idx
                                        ? {
                                            ...it,
                                            dateRange: e.currentTarget.checked
                                              ? `${startDate} - Present`
                                              : `${startDate} - `,
                                          }
                                        : it,
                                    ),
                                  )
                                }
                              />
                              I currently work here
                            </label>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className="group relative rounded-lg bg-white p-4 cursor-pointer"
                        onMouseEnter={() => setHoveredWorkExperience(idx)}
                        onMouseLeave={() => setHoveredWorkExperience(null)}
                        onClick={() => setEditingWorkExperience(idx)}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="h-10 w-10 rounded bg-gray-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs text-gray-500">📄</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">
                                {item.role || "Role Title"}
                              </p>
                              <p className="text-sm text-gray-600">
                                {item.organization || "Company Name"}
                              </p>
                              <p className="text-xs text-gray-500">
                                {item.location || "Location"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <p className="text-xs text-gray-500 whitespace-nowrap">
                              {item.dateRange || "Date Range"}
                            </p>
                            {isHovered && (
                              <div
                                className="flex items-center gap-2 opacity-100 transition-opacity"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingWorkExperience(idx);
                                  }}
                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                  aria-label="Edit"
                                >
                                  <span className="text-xs">✏️</span>
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setWorkExperience((arr) =>
                                      arr.filter((_, i) => i !== idx),
                                    );
                                  }}
                                  className="h-8 w-8 rounded-full border border-red-300 bg-red-50 hover:bg-red-100 flex items-center justify-center"
                                  aria-label="Delete"
                                >
                                  <span className="text-xs text-red-600">
                                    🗑️
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Education Section */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-semibold text-gray-900">
                    Education
                  </h4>
                  <button
                    className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                    onClick={() => {
                      setEducation((arr) => [
                        ...arr,
                        { degree: "", institution: "", dateRange: "" },
                      ]);
                      setEditingEducation(education.length);
                    }}
                  >
                    <span>+</span>
                    Add Education
                  </button>
                </div>
                <div className="space-y-3">
                  {education.map((item, idx) => {
                    const isEditing = editingEducation === idx;
                    const isHovered = hoveredEducation === idx;
                    const [startDate, endDate] = item.dateRange.includes(" - ")
                      ? item.dateRange.split(" - ")
                      : item.dateRange.includes(" ")
                        ? item.dateRange.split(" ")
                        : ["", ""];

                    if (isEditing) {
                      return (
                        <div key={idx} className="rounded-lg bg-white p-4">
                          <div className="grid grid-cols-[1fr_auto_auto] gap-4 items-center">
                            <div className="space-y-4">
                              {/* First Row: Degree */}
                              <div>
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                  value={item.degree}
                                  onChange={(e) =>
                                    setEducation((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              degree: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="Degree / Field of Study"
                                />
                              </div>
                              {/* Second Row: University Name | Location (together equal degree width) */}
                              <div className="grid grid-cols-[1fr_1fr] gap-4">
                                <div>
                                  <input
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                    value={item.institution}
                                    onChange={(e) =>
                                      setEducation((arr) =>
                                        arr.map((it, i) =>
                                          i === idx
                                            ? {
                                                ...it,
                                                institution:
                                                  e.currentTarget.value,
                                              }
                                            : it,
                                        ),
                                      )
                                    }
                                    placeholder="University Name"
                                  />
                                </div>
                                <div className="relative">
                                  <input
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 pl-8 text-sm"
                                    placeholder="Location"
                                  />
                                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                    📍
                                  </span>
                                </div>
                              </div>
                            </div>
                            {/* Date Stack: Start Date and End Date aligned */}
                            <div className="flex flex-col gap-4 items-end">
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-8 text-sm"
                                  value={startDate}
                                  onChange={(e) =>
                                    setEducation((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: `${e.currentTarget.value} - ${endDate}`,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="Start Date"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📅
                                </span>
                              </div>
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-8 text-sm"
                                  value={endDate}
                                  onChange={(e) =>
                                    setEducation((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: `${startDate} - ${e.currentTarget.value}`,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="End Date"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📅
                                </span>
                              </div>
                            </div>
                            {/* Save Button: Centered between the two rows */}
                            <div className="flex items-center justify-center h-full">
                              <button
                                onClick={() => {
                                  setEditingEducation(null);
                                }}
                                className="rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap text-black"
                                style={{
                                  borderColor: "#46E9D9",
                                  backgroundColor: "white",
                                }}
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className="group relative rounded-lg bg-white p-4 cursor-pointer"
                        onMouseEnter={() => setHoveredEducation(idx)}
                        onMouseLeave={() => setHoveredEducation(null)}
                        onClick={() => setEditingEducation(idx)}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="h-10 w-10 rounded bg-gray-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs text-gray-500">🎓</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">
                                {item.degree || "Degree"}
                              </p>
                              <p className="text-sm text-gray-600">
                                {item.institution || "Institution"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <p className="text-xs text-gray-500 whitespace-nowrap">
                              {item.dateRange || "Date Range"}
                            </p>
                            {isHovered && (
                              <div
                                className="flex items-center gap-2 opacity-100 transition-opacity"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingEducation(idx);
                                  }}
                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                  aria-label="Edit"
                                >
                                  <span className="text-xs">✏️</span>
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEducation((arr) =>
                                      arr.filter((_, i) => i !== idx),
                                    );
                                  }}
                                  className="h-8 w-8 rounded-full border border-red-300 bg-red-50 hover:bg-red-100 flex items-center justify-center"
                                  aria-label="Delete"
                                >
                                  <span className="text-xs text-red-600">
                                    🗑️
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Certifications Section */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-semibold text-gray-900">
                    Certifications
                  </h4>
                  <button
                    className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                    onClick={() => {
                      setCertifications((arr) => [
                        ...arr,
                        { name: "", issuer: "", dateRange: "" },
                      ]);
                      setEditingCertification(certifications.length);
                    }}
                  >
                    <span>+</span>
                    Add Certification
                  </button>
                </div>
                <div className="space-y-3">
                  {certifications.map((item, idx) => {
                    const isEditing = editingCertification === idx;
                    const isHovered = hoveredCertification === idx;

                    if (isEditing) {
                      return (
                        <div key={idx} className="rounded-lg bg-white p-4">
                          <div className="grid grid-cols-[1fr_auto] gap-4 items-center">
                            <div className="space-y-4">
                              {/* First Row: Certification */}
                              <div>
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                  value={item.name}
                                  onChange={(e) =>
                                    setCertifications((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              name: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="Certification"
                                />
                              </div>
                              {/* Second Row: Issuing Organization (same length as Certification) */}
                              <div>
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                  value={item.issuer}
                                  onChange={(e) =>
                                    setCertifications((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              issuer: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="Issuing Organization"
                                />
                              </div>
                            </div>
                            {/* Expiration Date and Save: Centered between the two rows */}
                            <div className="flex items-center justify-center h-full">
                              <div className="flex items-center gap-3">
                                <div className="relative w-32">
                                  <input
                                    type="text"
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-8 text-sm"
                                    value={item.dateRange}
                                    onChange={(e) =>
                                      setCertifications((arr) =>
                                        arr.map((it, i) =>
                                          i === idx
                                            ? {
                                                ...it,
                                                dateRange:
                                                  e.currentTarget.value,
                                              }
                                            : it,
                                        ),
                                      )
                                    }
                                    placeholder="Expiration Date"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                    📅
                                  </span>
                                </div>
                                <button
                                  onClick={() => {
                                    setEditingCertification(null);
                                  }}
                                  className="rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap text-black"
                                  style={{
                                    borderColor: "#46E9D9",
                                    backgroundColor: "white",
                                  }}
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className="group relative rounded-lg bg-white p-4 cursor-pointer"
                        onMouseEnter={() => setHoveredCertification(idx)}
                        onMouseLeave={() => setHoveredCertification(null)}
                        onClick={() => setEditingCertification(idx)}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">
                              {item.name || "Certification"}
                            </p>
                            <p className="text-sm text-gray-600">
                              {item.issuer || "Issuing Organization"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <p className="text-xs text-gray-500 whitespace-nowrap">
                              Valid Through: {item.dateRange || "Date"}
                            </p>
                            {isHovered && (
                              <div
                                className="flex items-center gap-2 opacity-100 transition-opacity"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingCertification(idx);
                                  }}
                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                  aria-label="Edit"
                                >
                                  <span className="text-xs">✏️</span>
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCertifications((arr) =>
                                      arr.filter((_, i) => i !== idx),
                                    );
                                  }}
                                  className="h-8 w-8 rounded-full border border-red-300 bg-red-50 hover:bg-red-100 flex items-center justify-center"
                                  aria-label="Delete"
                                >
                                  <span className="text-xs text-red-600">
                                    🗑️
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Licenses Section */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-semibold text-gray-900">
                    Licenses
                  </h4>
                  <button
                    className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                    onClick={() => {
                      setLicenses((arr) => [
                        ...arr,
                        { name: "", issuer: "", dateRange: "" },
                      ]);
                      setEditingLicense(licenses.length);
                    }}
                  >
                    <span>+</span>
                    Add License
                  </button>
                </div>
                <div className="space-y-3">
                  {licenses.map((item, idx) => {
                    const isEditing = editingLicense === idx;
                    const isHovered = hoveredLicense === idx;

                    if (isEditing) {
                      return (
                        <div key={idx} className="rounded-lg bg-white p-4">
                          <div className="grid grid-cols-[1fr_auto_auto] gap-4 items-center">
                            <div className="space-y-4">
                              {/* First Row: License Name */}
                              <div>
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                  value={item.name}
                                  onChange={(e) =>
                                    setLicenses((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              name: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="License Name"
                                />
                              </div>
                              {/* Second Row: License Number (same length as License Name) */}
                              <div>
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                  placeholder="License Number"
                                />
                              </div>
                            </div>
                            {/* Stack: State of Licensure and Expiration Date */}
                            <div className="flex flex-col gap-4 items-end">
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 pl-8 text-sm"
                                  value={item.issuer}
                                  onChange={(e) =>
                                    setLicenses((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              issuer: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="State"
                                />
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📍
                                </span>
                              </div>
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-8 text-sm"
                                  value={item.dateRange}
                                  onChange={(e) =>
                                    setLicenses((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    )
                                  }
                                  placeholder="Valid Through"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📅
                                </span>
                              </div>
                            </div>
                            {/* Save Button: Centered between the two rows */}
                            <div className="flex items-center justify-center h-full">
                              <button
                                onClick={() => {
                                  setEditingLicense(null);
                                }}
                                className="rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap text-black"
                                style={{
                                  borderColor: "#46E9D9",
                                  backgroundColor: "white",
                                }}
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className="group relative rounded-lg bg-white p-4 cursor-pointer"
                        onMouseEnter={() => setHoveredLicense(idx)}
                        onMouseLeave={() => setHoveredLicense(null)}
                        onClick={() => setEditingLicense(idx)}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">
                              {item.name || "License"}
                            </p>
                            <p className="text-sm text-gray-600">
                              License #: {item.issuer || "Number"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <p className="text-xs text-gray-500 whitespace-nowrap">
                              Valid Through: {item.dateRange || "Date"} •
                              California
                            </p>
                            {isHovered && (
                              <div
                                className="flex items-center gap-2 opacity-100 transition-opacity"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingLicense(idx);
                                  }}
                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                  aria-label="Edit"
                                >
                                  <span className="text-xs">✏️</span>
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setLicenses((arr) =>
                                      arr.filter((_, i) => i !== idx),
                                    );
                                  }}
                                  className="h-8 w-8 rounded-full border border-red-300 bg-red-50 hover:bg-red-100 flex items-center justify-center"
                                  aria-label="Delete"
                                >
                                  <span className="text-xs text-red-600">
                                    🗑️
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
