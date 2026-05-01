"use client";

import * as React from "react";

// Types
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
    <label
      className="block mb-1 text-[#001A32] text-sm 2k:text-base"
      style={{
        fontFamily: "Lexend, sans-serif",
        fontWeight: 600,
      }}
    >
      {children}
    </label>
  );
}

export default function SignupComponentsPage() {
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
  ]);

  const [licenses, setLicenses] = React.useState<LicenseItem[]>([
    {
      name: "Registered Nurse (RN)",
      issuer: "87654321",
      dateRange: "Jun 2025",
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

  // Preferences state for testing
  const [yearsInPractice, setYearsInPractice] = React.useState("");
  const [currentRole, setCurrentRole] = React.useState("");
  const [readyForChange, setReadyForChange] = React.useState<string[]>([]);
  const [hardSoFar, setHardSoFar] = React.useState<string[]>([]);
  const [pressureSkills, setPressureSkills] = React.useState<string[]>([]);
  const [proofText, setProofText] = React.useState("");
  const [nonNegotiables, setNonNegotiables] = React.useState<string[]>([]);
  const [salaryMin, setSalaryMin] = React.useState("");
  const [salaryMax, setSalaryMax] = React.useState("");
  const [statesCanPractice, setStatesCanPractice] = React.useState<string[]>(
    [],
  );
  const [resultUnlockFirst, setResultUnlockFirst] = React.useState<string[]>(
    [],
  );
  const [consentChecked, setConsentChecked] = React.useState<boolean>(false);

  function ToggleChip({
    label,
    selected,
    onToggle,
  }: {
    label: string;
    selected: boolean;
    onToggle: () => void;
  }) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className={`rounded-lg border px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 transition-colors cursor-pointer
          h-9 text-xs leading-none
          2k:h-11 2k:text-sm 2k:border-[1.5px]
          ${
            selected
              ? "border-[#46E9D9] bg-[#46E9D9] text-[#001A32] 2k:border-[1.5px]"
              : "border-[#CBCBCB] text-[#001A32] bg-white hover:border-[#46E9D9] hover:bg-[#D6FFFA]"
          }`}
        style={{
          fontFamily: "Be Vietnam Pro, sans-serif",
        }}
      >
        {label}
      </button>
    );
  }

  function SingleSelectListbox({
    selected,
    onChange,
    options,
    placeholder = "Select",
  }: {
    selected: string;
    onChange: (v: string) => void;
    options: string[];
    placeholder?: string;
  }) {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [showAll, setShowAll] = React.useState(false);
    const ref = React.useRef<HTMLDivElement | null>(null);
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    // Close dropdown on outside click
    React.useEffect(() => {
      function onDoc(e: PointerEvent) {
        if (!ref.current) return;
        const t = e.target as Node | null;
        if (t && !ref.current.contains(t)) {
          setOpen(false);
          setSearch("");
          setShowAll(false);
        }
      }
      document.addEventListener("pointerdown", onDoc);
      return () => document.removeEventListener("pointerdown", onDoc);
    }, []);

    const filtered = options.filter((opt) =>
      opt.toLowerCase().includes(search.toLowerCase()),
    );

    const displayOptions = showAll ? filtered : filtered.slice(0, 10);
    const hasMore = filtered.length > 10 && !showAll;

    const selectOption = (val: string) => {
      onChange(val);
      setOpen(false);
      setSearch("");
    };

    return (
      <div className="relative max-w-md" ref={ref}>
        {/* Search input */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            className="w-full rounded-lg border px-3 pr-10 h-9 2k:h-11 text-xs 2k:text-sm outline-none focus:ring-0"
            style={{
              borderColor: open ? "#001A32" : "#CBCBCB",
              fontFamily: "Be Vietnam Pro, sans-serif",
              color: (open ? search : selected) ? "#001A32" : "#6E6E6E",
            }}
            onFocus={(e) => {
              setOpen(true);
              setSearch("");
              e.currentTarget.style.borderColor = "#001A32";
            }}
            onBlur={(e) => {
              if (!open) {
                e.currentTarget.style.borderColor = "#CBCBCB";
              }
            }}
            placeholder={placeholder}
            value={open ? search : selected || ""}
            onChange={(e) => {
              setSearch(e.target.value);
              e.currentTarget.style.color = e.target.value
                ? "#001A32"
                : "#6E6E6E";
            }}
            onClick={() => {
              setOpen(true);
              setSearch("");
            }}
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            onClick={() => {
              setOpen(!open);
              if (!open) inputRef.current?.focus();
            }}
          >
            <svg
              className={`h-5 w-5 transform transition-transform duration-150 ${
                open ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Dropdown */}
        {open && (
          <div
            role="listbox"
            className="absolute z-10 mt-2 max-h-60 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-md"
          >
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No options found
              </div>
            ) : (
              <>
                {displayOptions.map((opt) => {
                  const isSelected = selected === opt;
                  return (
                    <div
                      key={opt}
                      role="option"
                      aria-selected={isSelected}
                      className="cursor-pointer px-3 py-2 text-xs 2k:text-sm transition-colors duration-100 ease-in-out"
                      style={{
                        fontFamily: "Be Vietnam Pro, sans-serif",
                        color: "#001A32",
                        backgroundColor: isSelected ? "#D6FFFA" : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = "#D6FFFA";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                      onClick={() => selectOption(opt)}
                    >
                      {opt}
                    </div>
                  );
                })}
                {hasMore && (
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm text-blue-600 hover:bg-gray-50"
                    onClick={() => setShowAll(true)}
                  >
                    More... ({filtered.length - 10} more options)
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  function MultiSelectListbox({
    selected,
    onChange,
    options,
    placeholder = "Select",
  }: {
    selected: string[];
    onChange: (v: string[]) => void;
    options: string[];
    placeholder?: string;
  }) {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [showAll, setShowAll] = React.useState(false);
    const ref = React.useRef<HTMLDivElement | null>(null);
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    // Close dropdown on outside click
    React.useEffect(() => {
      function onDoc(e: PointerEvent) {
        if (!ref.current) return;
        const t = e.target as Node | null;
        if (t && !ref.current.contains(t)) {
          setOpen(false);
          setSearch("");
          setShowAll(false);
        }
      }
      document.addEventListener("pointerdown", onDoc);
      return () => document.removeEventListener("pointerdown", onDoc);
    }, []);

    const filtered = options.filter((opt) =>
      opt.toLowerCase().includes(search.toLowerCase()),
    );

    const displayOptions = showAll ? filtered : filtered.slice(0, 10);
    const hasMore = filtered.length > 10 && !showAll;

    const addOption = (val: string) => {
      if (!selected.includes(val)) {
        onChange([...selected, val]);
      }
    };

    const removeOption = (val: string) => {
      onChange(selected.filter((v) => v !== val));
    };

    return (
      <div className="relative max-w-md" ref={ref}>
        {/* Selected chips */}
        {selected.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2 max-h-24 overflow-y-auto">
            {selected.map((state) => (
              <div
                key={state}
                className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-sm text-teal-800"
              >
                <span>{state}</span>
                <button
                  type="button"
                  onClick={() => removeOption(state)}
                  className="hover:text-teal-600"
                  aria-label={`Remove ${state}`}
                >
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Search input */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            className="w-full rounded-lg border px-3 pr-10 h-9 2k:h-11 text-xs 2k:text-sm outline-none focus:ring-0"
            style={{
              borderColor: open ? "#001A32" : "#CBCBCB",
              fontFamily: "Be Vietnam Pro, sans-serif",
              color: search ? "#001A32" : "#6E6E6E",
            }}
            onFocus={(e) => {
              setOpen(true);
              e.currentTarget.style.borderColor = "#001A32";
            }}
            onBlur={(e) => {
              if (!open) {
                e.currentTarget.style.borderColor = "#CBCBCB";
              }
            }}
            placeholder={
              selected.length > 0 ? "Add more states..." : placeholder
            }
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              e.currentTarget.style.color = e.target.value
                ? "#001A32"
                : "#6E6E6E";
            }}
            onClick={() => setOpen(true)}
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            onClick={() => {
              setOpen(!open);
              if (!open) inputRef.current?.focus();
            }}
          >
            <svg
              className={`h-5 w-5 transform transition-transform duration-150 ${
                open ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Dropdown */}
        {open && (
          <div
            role="listbox"
            aria-multiselectable
            className="absolute z-10 mt-2 max-h-60 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-md"
          >
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No states found
              </div>
            ) : (
              <>
                {displayOptions.map((opt) => {
                  const isSelected = selected.includes(opt);
                  return (
                    <div
                      key={opt}
                      role="option"
                      aria-selected={isSelected}
                      className="cursor-pointer px-3 py-2 text-xs 2k:text-sm transition-colors duration-100 ease-in-out"
                      style={{
                        fontFamily: "Be Vietnam Pro, sans-serif",
                        color: "#001A32",
                        backgroundColor: isSelected ? "#D6FFFA" : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = "#D6FFFA";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                      onClick={() => {
                        if (isSelected) removeOption(opt);
                        else addOption(opt);
                        setSearch("");
                      }}
                    >
                      {opt}
                    </div>
                  );
                })}
                {hasMore && (
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm text-blue-600 hover:bg-gray-50"
                    onClick={() => setShowAll(true)}
                  >
                    More... ({filtered.length - 10} more states)
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  function multiToggle(
    state: string[],
    setState: (v: string[]) => void,
    label: string,
  ) {
    setState(
      state.includes(label)
        ? state.filter((x) => x !== label)
        : [...state, label],
    );
  }

  function removeFile() {
    // Mock function
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Signup Components - No Auth Required
          </h1>
          <p className="text-gray-600">
            Test all signup flow components including ToggleChips, dropdowns,
            and resume preview
          </p>
        </div>

        {/* Step 2: Preferences */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Step 2: Preferences
          </h2>
          <div className="space-y-6">
            <div>
              <FieldLabel>Years in practice:</FieldLabel>
              <input
                className="w-40 rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                style={{
                  borderColor: "#CBCBCB",
                  fontFamily: "Be Vietnam Pro, sans-serif",
                  color: yearsInPractice ? "#001A32" : "#6E6E6E",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#001A32";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#CBCBCB";
                }}
                value={yearsInPractice}
                onChange={(e) => {
                  setYearsInPractice(e.currentTarget.value);
                  e.currentTarget.style.color = e.currentTarget.value
                    ? "#001A32"
                    : "#6E6E6E";
                }}
                placeholder="Enter"
              />
            </div>
            <div>
              <FieldLabel>Current Role</FieldLabel>
              <SingleSelectListbox
                selected={currentRole}
                onChange={setCurrentRole}
                options={[
                  "Pediatric Charge Nurse",
                  "Critical Care RN",
                  "Staff Nurse",
                ]}
                placeholder="Select role"
              />
            </div>
            <div>
              <FieldLabel>What change are you ready to make</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {[
                  "Explore",
                  "Transition",
                  "Advance",
                  "Return",
                  "Relocate",
                  "Upskill",
                  "Leadership",
                  "New Specialty",
                ].map((lbl) => (
                  <ToggleChip
                    key={lbl}
                    label={lbl}
                    selected={readyForChange.includes(lbl)}
                    onToggle={() =>
                      multiToggle(readyForChange, setReadyForChange, lbl)
                    }
                  />
                ))}
              </div>
            </div>
            <div>
              <FieldLabel>What has made it hard so far</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {[
                  "Time",
                  "Clarity",
                  "Confidence",
                  "Access",
                  "Cost",
                  "Support",
                ].map((lbl) => (
                  <ToggleChip
                    key={lbl}
                    label={lbl}
                    selected={hardSoFar.includes(lbl)}
                    onToggle={() => multiToggle(hardSoFar, setHardSoFar, lbl)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: What Drives You */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Step 3: What Drives You
          </h2>
          <div className="space-y-6">
            <div>
              <FieldLabel>Skills you rely on under pressure</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {[
                  "Critical Thinking",
                  "Communication",
                  "Leadership",
                  "Clinical",
                  "Teamwork",
                  "Adaptability",
                  "Problem Solving",
                  "Calmness",
                ].map((lbl) => (
                  <ToggleChip
                    key={lbl}
                    label={lbl}
                    selected={pressureSkills.includes(lbl)}
                    onToggle={() =>
                      multiToggle(pressureSkills, setPressureSkills, lbl)
                    }
                  />
                ))}
              </div>
            </div>
            <div>
              <FieldLabel>Give one proof that travels with you</FieldLabel>
              <input
                className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                style={{
                  borderColor: "#CBCBCB",
                  fontFamily: "Be Vietnam Pro, sans-serif",
                  color: proofText ? "#001A32" : "#6E6E6E",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#001A32";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#CBCBCB";
                }}
                value={proofText}
                onChange={(e) => {
                  setProofText(e.currentTarget.value);
                  e.currentTarget.style.color = e.currentTarget.value
                    ? "#001A32"
                    : "#6E6E6E";
                }}
                placeholder="eg.: Consistency and accountability define my practice wherever I go."
              />
            </div>
            <div>
              <FieldLabel>What cannot change for you</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {[
                  "Schedule",
                  "Location",
                  "Team",
                  "Salary",
                  "Mission",
                  "Benefits",
                  "Culture",
                  "Growth",
                ].map((lbl) => (
                  <ToggleChip
                    key={lbl}
                    label={lbl}
                    selected={nonNegotiables.includes(lbl)}
                    onToggle={() =>
                      multiToggle(nonNegotiables, setNonNegotiables, lbl)
                    }
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 laptop:grid-cols-[1fr_auto_1fr] laptop:items-end laptop:max-w-[520px]">
              <div>
                <FieldLabel>Minimum salary</FieldLabel>
                <input
                  className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                  style={{
                    borderColor: "#CBCBCB",
                    fontFamily: "Be Vietnam Pro, sans-serif",
                    color: salaryMin ? "#001A32" : "#6E6E6E",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#001A32";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#CBCBCB";
                  }}
                  value={salaryMin}
                  onChange={(e) => {
                    setSalaryMin(e.currentTarget.value);
                    e.currentTarget.style.color = e.currentTarget.value
                      ? "#001A32"
                      : "#6E6E6E";
                  }}
                  placeholder="$ Enter"
                />
              </div>
              <div
                className="text-center text-xs 2k:text-sm"
                style={{
                  fontFamily: "Be Vietnam Pro, sans-serif",
                  color: "#001A32",
                }}
              >
                to
              </div>
              <div>
                <FieldLabel>Maximum salary</FieldLabel>
                <input
                  className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                  style={{
                    borderColor: "#CBCBCB",
                    fontFamily: "Be Vietnam Pro, sans-serif",
                    color: salaryMax ? "#001A32" : "#6E6E6E",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#001A32";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#CBCBCB";
                  }}
                  value={salaryMax}
                  onChange={(e) => {
                    setSalaryMax(e.currentTarget.value);
                    e.currentTarget.style.color = e.currentTarget.value
                      ? "#001A32"
                      : "#6E6E6E";
                  }}
                  placeholder="$ Enter"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Step 7: Experience */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Step 7: Experience
          </h2>
          <div className="space-y-6">
            <div>
              <FieldLabel>Where can you practice?</FieldLabel>
              <MultiSelectListbox
                selected={statesCanPractice}
                onChange={setStatesCanPractice}
                options={"AL,AK,AZ,AR,CA,CO,CT,DC,DE,FL,GA,HI,IA,ID,IL,IN,KS,KY,LA,MA,MD,ME,MI,MN,MO,MS,MT,NC,ND,NE,NH,NJ,NM,NV,NY,OH,OK,OR,PA,RI,SC,SD,TN,TX,UT,VA,VT,WA,WI,WV,WY".split(
                  ",",
                )}
                placeholder="Select states"
              />
            </div>
            <div>
              <FieldLabel>What result should we unlock first</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {[
                  "Better Pay",
                  "New Role",
                  "Work-Life",
                  "Faster Commute",
                  "Remote",
                ].map((lbl) => (
                  <ToggleChip
                    key={lbl}
                    label={lbl}
                    selected={resultUnlockFirst.includes(lbl)}
                    onToggle={() =>
                      multiToggle(resultUnlockFirst, setResultUnlockFirst, lbl)
                    }
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="consent"
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.currentTarget.checked)}
              />
              <label htmlFor="consent" className="text-sm text-gray-700">
                By checking this box, you agree to our Terms of Service and
                Privacy Policy, and allow us to use your information to create a
                personalized experience for you.
              </label>
            </div>
          </div>
        </div>

        {/* Step 6: Resume Preview */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Step 6: Resume Preview
          </h2>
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
                      className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                      style={{
                        borderColor: "#CBCBCB",
                        fontFamily: "Be Vietnam Pro, sans-serif",
                        color: profile.firstName ? "#001A32" : "#6E6E6E",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#001A32";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "#CBCBCB";
                      }}
                      value={profile.firstName}
                      onChange={(e) => {
                        setProfile({
                          ...profile,
                          firstName: e.currentTarget.value,
                        });
                        e.currentTarget.style.color = e.currentTarget.value
                          ? "#001A32"
                          : "#6E6E6E";
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>Middle Name</FieldLabel>
                    <input
                      className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                      style={{
                        borderColor: "#CBCBCB",
                        fontFamily: "Be Vietnam Pro, sans-serif",
                        color: profile.middleName ? "#001A32" : "#6E6E6E",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#001A32";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "#CBCBCB";
                      }}
                      value={profile.middleName}
                      onChange={(e) => {
                        setProfile({
                          ...profile,
                          middleName: e.currentTarget.value,
                        });
                        e.currentTarget.style.color = e.currentTarget.value
                          ? "#001A32"
                          : "#6E6E6E";
                      }}
                      placeholder="Middle Name"
                    />
                  </div>
                  <div>
                    <FieldLabel>Last Name*</FieldLabel>
                    <input
                      className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                      style={{
                        borderColor: "#CBCBCB",
                        fontFamily: "Be Vietnam Pro, sans-serif",
                        color: profile.lastName ? "#001A32" : "#6E6E6E",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#001A32";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "#CBCBCB";
                      }}
                      value={profile.lastName}
                      onChange={(e) => {
                        setProfile({
                          ...profile,
                          lastName: e.currentTarget.value,
                        });
                        e.currentTarget.style.color = e.currentTarget.value
                          ? "#001A32"
                          : "#6E6E6E";
                      }}
                    />
                  </div>
                  <div>
                    <FieldLabel>Phone Number*</FieldLabel>
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-8 rounded bg-gray-100 flex items-center justify-center">
                        <span className="text-xs">🇺🇸</span>
                      </div>
                      <input
                        className="flex-1 rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                        style={{
                          borderColor: "#CBCBCB",
                          fontFamily: "Be Vietnam Pro, sans-serif",
                          color: profile.phone ? "#001A32" : "#6E6E6E",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = "#001A32";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = "#CBCBCB";
                        }}
                        value={profile.phone}
                        onChange={(e) => {
                          setProfile({
                            ...profile,
                            phone: e.currentTarget.value,
                          });
                          e.currentTarget.style.color = e.currentTarget.value
                            ? "#001A32"
                            : "#6E6E6E";
                        }}
                        placeholder="+1 (123) 456-7890"
                      />
                    </div>
                  </div>
                  <div className="laptop:col-span-2">
                    <FieldLabel>Email*</FieldLabel>
                    <input
                      type="email"
                      className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                      style={{
                        borderColor: "#CBCBCB",
                        fontFamily: "Be Vietnam Pro, sans-serif",
                        color: profile.email ? "#001A32" : "#6E6E6E",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#001A32";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "#CBCBCB";
                      }}
                      value={profile.email}
                      onChange={(e) => {
                        setProfile({
                          ...profile,
                          email: e.currentTarget.value,
                        });
                        e.currentTarget.style.color = e.currentTarget.value
                          ? "#001A32"
                          : "#6E6E6E";
                      }}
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
                                  className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: item.role ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={item.role}
                                  onChange={(e) => {
                                    setWorkExperience((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              role: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
                                  placeholder="Role Title"
                                />
                              </div>
                              {/* Second Row: Company Name | Location (together equal role title width) */}
                              <div className="grid grid-cols-[1fr_1fr] gap-4">
                                <div>
                                  <input
                                    className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                    style={{
                                      borderColor: "#CBCBCB",
                                      fontFamily: "Be Vietnam Pro, sans-serif",
                                      color: item.organization
                                        ? "#001A32"
                                        : "#6E6E6E",
                                    }}
                                    onFocus={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#001A32";
                                    }}
                                    onBlur={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#CBCBCB";
                                    }}
                                    value={item.organization}
                                    onChange={(e) => {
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
                                      );
                                      e.currentTarget.style.color = e
                                        .currentTarget.value
                                        ? "#001A32"
                                        : "#6E6E6E";
                                    }}
                                    placeholder="Company Name"
                                  />
                                </div>
                                <div className="relative">
                                  <input
                                    className="w-full rounded-lg border px-3 pl-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                    style={{
                                      borderColor: "#CBCBCB",
                                      fontFamily: "Be Vietnam Pro, sans-serif",
                                      color: item.location
                                        ? "#001A32"
                                        : "#6E6E6E",
                                    }}
                                    onFocus={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#001A32";
                                    }}
                                    onBlur={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#CBCBCB";
                                    }}
                                    value={item.location}
                                    onChange={(e) => {
                                      setWorkExperience((arr) =>
                                        arr.map((it, i) =>
                                          i === idx
                                            ? {
                                                ...it,
                                                location: e.currentTarget.value,
                                              }
                                            : it,
                                        ),
                                      );
                                      e.currentTarget.style.color = e
                                        .currentTarget.value
                                        ? "#001A32"
                                        : "#6E6E6E";
                                    }}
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
                                  className="w-full rounded-lg border px-3 pr-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: startDate ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={startDate}
                                  onChange={(e) => {
                                    setWorkExperience((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: `${e.currentTarget.value} - ${endDate}`,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
                                  placeholder="Start Date"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📅
                                </span>
                              </div>
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border px-3 pr-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: endDate ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={endDate}
                                  onChange={(e) => {
                                    setWorkExperience((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: `${startDate} - ${e.currentTarget.value}`,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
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
                                  className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: item.degree ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={item.degree}
                                  onChange={(e) => {
                                    setEducation((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              degree: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
                                  placeholder="Degree / Field of Study"
                                />
                              </div>
                              {/* Second Row: University Name | Location (together equal degree width) */}
                              <div className="grid grid-cols-[1fr_1fr] gap-4">
                                <div>
                                  <input
                                    className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                    style={{
                                      borderColor: "#CBCBCB",
                                      fontFamily: "Be Vietnam Pro, sans-serif",
                                      color: item.institution
                                        ? "#001A32"
                                        : "#6E6E6E",
                                    }}
                                    onFocus={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#001A32";
                                    }}
                                    onBlur={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#CBCBCB";
                                    }}
                                    value={item.institution}
                                    onChange={(e) => {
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
                                      );
                                      e.currentTarget.style.color = e
                                        .currentTarget.value
                                        ? "#001A32"
                                        : "#6E6E6E";
                                    }}
                                    placeholder="University Name"
                                  />
                                </div>
                                <div className="relative">
                                  <input
                                    className="w-full rounded-lg border px-3 pl-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                    style={{
                                      borderColor: "#CBCBCB",
                                      fontFamily: "Be Vietnam Pro, sans-serif",
                                      color: "#6E6E6E",
                                    }}
                                    onFocus={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#001A32";
                                    }}
                                    onBlur={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#CBCBCB";
                                    }}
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
                                  className="w-full rounded-lg border px-3 pr-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: startDate ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={startDate}
                                  onChange={(e) => {
                                    setEducation((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: `${e.currentTarget.value} - ${endDate}`,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
                                  placeholder="Start Date"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📅
                                </span>
                              </div>
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border px-3 pr-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: endDate ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={endDate}
                                  onChange={(e) => {
                                    setEducation((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: `${startDate} - ${e.currentTarget.value}`,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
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
                                  className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: item.name ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={item.name}
                                  onChange={(e) => {
                                    setCertifications((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              name: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
                                  placeholder="Certification"
                                />
                              </div>
                              {/* Second Row: Issuing Organization (same length as Certification) */}
                              <div>
                                <input
                                  className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: item.issuer ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={item.issuer}
                                  onChange={(e) => {
                                    setCertifications((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              issuer: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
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
                                    className="w-full rounded-lg border px-3 pr-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                    style={{
                                      borderColor: "#CBCBCB",
                                      fontFamily: "Be Vietnam Pro, sans-serif",
                                      color: item.dateRange
                                        ? "#001A32"
                                        : "#6E6E6E",
                                    }}
                                    onFocus={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#001A32";
                                    }}
                                    onBlur={(e) => {
                                      e.currentTarget.style.borderColor =
                                        "#CBCBCB";
                                    }}
                                    value={item.dateRange}
                                    onChange={(e) => {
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
                                      );
                                      e.currentTarget.style.color = e
                                        .currentTarget.value
                                        ? "#001A32"
                                        : "#6E6E6E";
                                    }}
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
                                  className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: item.name ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={item.name}
                                  onChange={(e) => {
                                    setLicenses((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              name: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
                                  placeholder="License Name"
                                />
                              </div>
                              {/* Second Row: License Number (same length as License Name) */}
                              <div>
                                <input
                                  className="w-full rounded-lg border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  placeholder="License Number"
                                />
                              </div>
                            </div>
                            {/* Stack: State of Licensure and Expiration Date */}
                            <div className="flex flex-col gap-4 items-end">
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border px-3 pl-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: item.issuer ? "#001A32" : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={item.issuer}
                                  onChange={(e) => {
                                    setLicenses((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              issuer: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
                                  placeholder="State"
                                />
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                                  📍
                                </span>
                              </div>
                              <div className="relative w-32">
                                <input
                                  type="text"
                                  className="w-full rounded-lg border px-3 pr-8 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0"
                                  style={{
                                    borderColor: "#CBCBCB",
                                    fontFamily: "Be Vietnam Pro, sans-serif",
                                    color: item.dateRange
                                      ? "#001A32"
                                      : "#6E6E6E",
                                  }}
                                  onFocus={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#001A32";
                                  }}
                                  onBlur={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#CBCBCB";
                                  }}
                                  value={item.dateRange}
                                  onChange={(e) => {
                                    setLicenses((arr) =>
                                      arr.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              dateRange: e.currentTarget.value,
                                            }
                                          : it,
                                      ),
                                    );
                                    e.currentTarget.style.color = e
                                      .currentTarget.value
                                      ? "#001A32"
                                      : "#6E6E6E";
                                  }}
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
