import { roleProfileToMeta } from "./career-map";

// ---------------------------------------------------------------------------
// Minimal ExpandedRoleDataResponse fixture
// ---------------------------------------------------------------------------
function makeProfile(
  overrides: Partial<Parameters<typeof roleProfileToMeta>[0]> = {},
): Parameters<typeof roleProfileToMeta>[0] {
  return {
    postgresId: "abc-123",
    roleTitle: "Senior Nurse",
    providers: ["Stanford", "UCSF"],
    yearsToTransition: [
      {
        avgYears: 2.5,
        estimatedYears: 1.8,
        dropdownRoles: [
          {
            postgresIds: ["role-001"],
            roleTitles: ["Staff Nurse"],
            zState: 0,
            yearsOfExperience: 2,
          },
        ],
      },
    ],
    avgSalary: 95000,
    matchPercentage: 72,
    description: ["Provides patient care", "Leads team"],
    requirements: [
      { title: "BLS Certification", value: true },
      { title: "2 years experience", value: false },
    ],
    education: [
      { title: "BSN", value: true },
      { title: "MSN", value: false },
    ],
    certifications: [
      { title: "ACLS", value: true },
      { title: "PALS", value: false },
    ],
    keySkills: [
      { title: "IV Insertion", value: true },
      { title: "Critical Thinking", value: false },
    ],
    zState: 0,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// 1. Full data, expanded=true — all fields mapped correctly
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — expanded=true, full data", () => {
  const result = roleProfileToMeta(makeProfile(), true);

  it("converts avgSalary to K string", () => {
    expect(result.salaryAmount).toBe("95"); // 95000 / 1000 = 95
  });

  it("maps matchPercentage to matchPercent", () => {
    expect(result.matchPercent).toBe(72);
  });

  it("uses estimatedYears for totalYears (rounds)", () => {
    expect(result.totalYears).toBe(2); // Math.round(1.8)
  });

  it("sets completedYears to 0", () => {
    expect(result.completedYears).toBe(0);
  });

  it("picks first matched certification as certificate field", () => {
    expect(result.certificate).toBe("ACLS");
  });

  it("includes extras", () => {
    expect(result.extras).toBeDefined();
  });

  it("maps certifications with matched status", () => {
    expect(result.extras?.certifications).toEqual([
      { text: "ACLS", matched: true },
      { text: "PALS", matched: false },
    ]);
  });

  it("joins description strings", () => {
    expect(result.extras?.description).toBe("Provides patient care Leads team");
  });

  it("maps requirements with matched status", () => {
    expect(result.extras?.requirements).toEqual([
      { text: "BLS Certification", matched: true },
      { text: "2 years experience", matched: false },
    ]);
  });

  it("maps education with matched status", () => {
    expect(result.extras?.education).toEqual([
      { text: "BSN", matched: true },
      { text: "MSN", matched: false },
    ]);
  });

  it("formats avgTimeToNextRole from avgYears", () => {
    expect(result.extras?.avgTimeToNextRole).toBe("2.5 years");
  });

  it("maps keySkillsMatch", () => {
    expect(result.extras?.keySkillsMatch).toEqual([
      { label: "IV Insertion", matched: true },
      { label: "Critical Thinking", matched: false },
    ]);
  });

  it("flattens dropdownRoles from yearsToTransition", () => {
    expect(result.extras?.dropdownRoles).toHaveLength(1);
    expect(result.extras?.dropdownRoles?.[0]?.roleTitles).toEqual([
      "Staff Nurse",
    ]);
  });

  it("counts providers", () => {
    expect(result.extras?.providersCount).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// 2. Full data, expanded=false — base shape only, no extras
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — expanded=false, full data", () => {
  const result = roleProfileToMeta(makeProfile(), false);

  it("converts salary correctly", () => {
    expect(result.salaryAmount).toBe("95");
  });

  it("does NOT include extras", () => {
    expect(result.extras).toBeUndefined();
  });

  it("sets certificate to dash", () => {
    expect(result.certificate).toBe("—");
  });

  it("uses estimatedYears for totalYears", () => {
    expect(result.totalYears).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// 3. Null yearsToTransition — totalYears and avgTimeToNextRole fallbacks
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — null yearsToTransition", () => {
  const result = roleProfileToMeta(
    makeProfile({ yearsToTransition: null as never }),
    true,
  );

  it("sets totalYears to 0", () => {
    expect(result.totalYears).toBe(0);
  });

  it("sets avgTimeToNextRole to dash", () => {
    expect(result.extras?.avgTimeToNextRole).toBe("—");
  });

  it("sets dropdownRoles to empty array", () => {
    expect(result.extras?.dropdownRoles).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 4. Null providers — providersCount is 0
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — null providers", () => {
  const result = roleProfileToMeta(
    makeProfile({ providers: null as never }),
    true,
  );

  it("sets providersCount to 0", () => {
    expect(result.extras?.providersCount).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 5. Empty certifications/requirements arrays — extras contain []
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — empty DetailsItem arrays", () => {
  const result = roleProfileToMeta(
    makeProfile({
      certifications: [],
      requirements: [],
      education: [],
      keySkills: [],
    }),
    true,
  );

  it("certifications extras is []", () => {
    expect(result.extras?.certifications).toEqual([]);
  });

  it("requirements extras is []", () => {
    expect(result.extras?.requirements).toEqual([]);
  });

  it("certificate field is dash when no matched cert", () => {
    expect(result.certificate).toBe("—");
  });
});

// ---------------------------------------------------------------------------
// 6. avgSalary = 0 — salaryAmount is "0"
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — avgSalary zero", () => {
  it('returns salaryAmount "0"', () => {
    const result = roleProfileToMeta(makeProfile({ avgSalary: 0 }), false);
    expect(result.salaryAmount).toBe("0");
  });
});

// ---------------------------------------------------------------------------
// 7. matchPercentage = 0 — matchPercent is 0
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — matchPercentage zero", () => {
  it("returns matchPercent 0", () => {
    const result = roleProfileToMeta(
      makeProfile({ matchPercentage: 0 }),
      false,
    );
    expect(result.matchPercent).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 8. DetailsItem titles are empty strings or "0" — filtered out
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — sanitize DetailsItem invalid titles", () => {
  const result = roleProfileToMeta(
    makeProfile({
      certifications: [
        { title: "", value: true },
        { title: "0", value: true },
        { title: "  ", value: false },
        { title: "Valid Cert", value: true },
      ],
      keySkills: [
        { title: "0", value: true },
        { title: "Real Skill", value: false },
      ],
    }),
    true,
  );

  it("filters out empty/zero certification titles, keeps valid ones", () => {
    expect(result.extras?.certifications).toEqual([
      { text: "Valid Cert", matched: true },
    ]);
  });

  it("filters out zero keySkill titles, keeps valid ones", () => {
    expect(result.extras?.keySkillsMatch).toEqual([
      { label: "Real Skill", matched: false },
    ]);
  });
});

// ---------------------------------------------------------------------------
// 9. description array with empty/invalid strings — filtered, falls back to "—"
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — sanitize description strings", () => {
  it('filters empty strings and falls back to "—"', () => {
    const result = roleProfileToMeta(
      makeProfile({ description: ["", "0", "  "] }),
      true,
    );
    expect(result.extras?.description).toBe("—");
  });

  it("joins valid description strings with space", () => {
    const result = roleProfileToMeta(
      makeProfile({ description: ["First sentence", "Second sentence"] }),
      true,
    );
    expect(result.extras?.description).toBe("First sentence Second sentence");
  });
});

// ---------------------------------------------------------------------------
// 10. expanded=true with no certification where value=true — certificate is "—"
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — no matched certification", () => {
  it('sets certificate to "—" when all certs are value=false', () => {
    const result = roleProfileToMeta(
      makeProfile({
        certifications: [
          { title: "ACLS", value: false },
          { title: "PALS", value: false },
        ],
      }),
      true,
    );
    expect(result.certificate).toBe("—");
  });
});

// ---------------------------------------------------------------------------
// 11. estimatedYears missing (null) — falls back to avgYears for totalYears
// ---------------------------------------------------------------------------
describe("roleProfileToMeta — estimatedYears missing, falls back to avgYears", () => {
  it("uses avgYears when estimatedYears is null", () => {
    const result = roleProfileToMeta(
      makeProfile({
        yearsToTransition: [
          {
            avgYears: 3.7,
            estimatedYears: null as never,
            dropdownRoles: [],
          },
        ],
      }),
      false,
    );
    expect(result.totalYears).toBe(4); // Math.round(3.7)
  });
});
