"use client";

import { RoleCard } from "@components/ui/role-cards";
import { JobCard } from "@components/ui/job-cards";
import { MatchCard } from "@components/ui/compare-cards";

export default function CardsV2Page() {
  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-display-2 text-text-primary mb-4">Cards V2</h1>
          <p className="text-body-lg text-text-secondary">
            Role Cards, Job Cards, and Match Cards with Desktop and Laptop
            variants
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-16">
        {/* Role Cards Section */}
        <section>
          <h2 className="text-h3 text-text-primary mb-8">Role Cards</h2>

          <div className="space-y-12">
            {/* Desktop Variants */}
            <div>
              <h3 className="text-h5 text-text-primary mb-6">Desktop</h3>
              <div className="space-y-8">
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Role Card
                  </h4>
                  <RoleCard
                    variant="desktop-small"
                    roleTitle="Certified Registered Nurse Anesth..."
                    salary="100"
                    matchPercent={80}
                    timeToRole="2 years"
                    colorBar="yellow"
                    withFaster={true}
                    fasterText="2x faster to role"
                    onCompare={() => console.log("Compare clicked")}
                    onSeeDetails={() => console.log("See details clicked")}
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Role Card (No Faster Tag)
                  </h4>
                  <RoleCard
                    variant="desktop-small-NoFaster"
                    roleTitle="Epic Credentialed Trainer"
                    salary="160"
                    matchPercent={78}
                    timeToRole="2 years"
                    colorBar="green"
                    withFaster={false}
                    onCompare={() => console.log("Compare clicked")}
                    onSeeDetails={() => console.log("See details clicked")}
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Expanded Role Card
                  </h4>
                  <div className="overflow-x-auto">
                    <RoleCard
                      variant="desktop-expanded"
                      roleTitle="Certified Registered Nurse Anesthetist (CRNA)"
                      salary="145,000"
                      matchPercent={78}
                      timeToRole="2 Years"
                      colorBar="yellow"
                      providers={10}
                      description="Leads training programs for nursing staff on epic modules, developing learning materials, delivering classroom and one-on-one sessions, and ensuring clinical staff uses EHR tools effectively."
                      requirements={[
                        {
                          text: "Epic credentialed in ≥1 module",
                          matched: true,
                        },
                        {
                          text: "2 years Clinical RN experience",
                          matched: true,
                        },
                        {
                          text: "Epic credentialed in ≥1 module",
                          matched: false,
                        },
                        {
                          text: "2 years Clinical RN experience",
                          matched: false,
                        },
                      ]}
                      education={[
                        {
                          text: "school of nursing",
                          matched: true,
                        },
                        {
                          text: "Bachelor of Science in Nursing",
                          matched: true,
                        },
                        {
                          text: "school of nursing",
                          matched: false,
                        },
                        {
                          text: "Bachelor of Science in Nursing",
                          matched: false,
                        },
                      ]}
                      certifications={[
                        {
                          text: "Certified Registered Nurse Anesthetist (CRNA)",
                          matched: true,
                        },
                        {
                          text: "Certified Registered Nurse Anesthetist (CRNA)",
                          matched: false,
                        },
                      ]}
                      keySkills={[
                        { label: "Epic Module Proficiency", matched: false },
                        {
                          label: "Adult Education & Curriculum Design",
                          matched: true,
                        },
                        {
                          label: "Communication & Presentation",
                          matched: false,
                        },
                        { label: "Technical Troubleshooting", matched: false },
                        {
                          label: "Cross-functional Collaboration",
                          matched: false,
                        },
                      ]}
                      avgTimeToRole="4 Years"
                      careerProgression={[
                        {
                          roleTitle: "Pediatric Registered Nurse",
                          isCurrent: true,
                          timeToNext: "1 yr",
                        },
                        {
                          roleTitle: "Pediatric Charge Nurse",
                          isCompleted: false,
                          timeToNext: "1 yr",
                        },
                        {
                          roleTitle: "Pediatric Nurse Manager",
                          isCompleted: false,
                          timeToNext: "1 yr",
                        },
                        {
                          roleTitle: "Pediatric Unit Director",
                          isCompleted: false,
                        },
                      ]}
                      onExplore={() => console.log("Explore clicked")}
                      onJobMatches={() => console.log("Job Matches clicked")}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Variants */}
            <div>
              <h3 className="text-h5 text-text-primary mb-6">Laptop</h3>
              <div className="space-y-8">
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Role Card
                  </h4>
                  <RoleCard
                    variant="laptop-small"
                    roleTitle="Certified Registered Nurse Anesth..."
                    salary="100"
                    matchPercent={80}
                    timeToRole="2 years"
                    colorBar="yellow"
                    withFaster={true}
                    fasterText="2x faster to role"
                    onCompare={() => console.log("Compare clicked")}
                    onSeeDetails={() => console.log("See details clicked")}
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Role Card (No Faster Tag)
                  </h4>
                  <RoleCard
                    variant="laptop-small-NoFaster"
                    roleTitle="Epic Credentialed Trainer"
                    salary="160"
                    matchPercent={78}
                    timeToRole="2 years"
                    colorBar="green"
                    withFaster={false}
                    onCompare={() => console.log("Compare clicked")}
                    onSeeDetails={() => console.log("See details clicked")}
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Expanded Role Card
                  </h4>
                  <div className="overflow-x-auto">
                    <RoleCard
                      variant="laptop-expanded"
                      roleTitle="Certified Registered Nurse Anesthetist (CRNA)"
                      salary="145,000"
                      matchPercent={78}
                      timeToRole="2 Years"
                      colorBar="yellow"
                      providers={10}
                      description="Leads training programs for nursing staff on epic modules, developing learning materials, delivering classroom and one-on-one sessions, and ensuring clinical staff uses EHR tools effectively."
                      education={[
                        {
                          text: "school of nursing",
                          matched: true,
                        },
                        {
                          text: "Bachelor of Science in Nursing",
                          matched: true,
                        },
                        {
                          text: "school of nursing",
                          matched: false,
                        },
                        {
                          text: "Bachelor of Science in Nursing",
                          matched: false,
                        },
                      ]}
                      certifications={[
                        {
                          text: "Certified Registered Nurse Anesthetist (CRNA)",
                          matched: true,
                        },
                        {
                          text: "Certified Registered Nurse Anesthetist (CRNA)",
                          matched: false,
                        },
                      ]}
                      requirements={[
                        {
                          text: "Epic credentialed in ≥1 module",
                          matched: true,
                        },
                        {
                          text: "2 years Clinical RN experience",
                          matched: true,
                        },
                        {
                          text: "Epic credentialed in ≥1 module",
                          matched: false,
                        },
                        {
                          text: "2 years Clinical RN experience",
                          matched: false,
                        },
                      ]}
                      keySkills={[
                        { label: "Epic Module Proficiency", matched: false },
                        {
                          label: "Adult Education & Curriculum Design",
                          matched: true,
                        },
                        {
                          label: "Communication & Presentation",
                          matched: false,
                        },
                        { label: "Technical Troubleshooting", matched: false },
                        {
                          label: "Cross-functional Collaboration",
                          matched: false,
                        },
                      ]}
                      avgTimeToRole="6 Years"
                      careerProgression={[
                        {
                          roleTitle: "Pediatric Registered Nurse",
                          isCurrent: true,
                          timeToNext: "1 yr",
                        },
                        {
                          roleTitle: "Pediatric Charge Nurse",
                          isCompleted: false,
                          timeToNext: "1 yr",
                        },
                        {
                          roleTitle: "Pediatric Nurse Manager",
                          isCompleted: false,
                          timeToNext: "1 yr",
                        },
                        {
                          roleTitle: "Pediatric Unit Director",
                          isCompleted: false,
                        },
                      ]}
                      onExplore={() => console.log("Explore clicked")}
                      onJobMatches={() => console.log("Job Matches clicked")}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Job Cards Section */}
        <section>
          <h2 className="text-h3 text-text-primary mb-8">Job Cards</h2>

          <div className="space-y-12">
            {/* Desktop Variants */}
            <div>
              <h3 className="text-h5 text-text-primary mb-6">Desktop</h3>
              <div className="space-y-8">
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Job Match Card
                  </h4>
                  <JobCard
                    variant="desktop-small"
                    jobTitle="Critical Care RN"
                    company="Stanford Health Care"
                    applicants="35 Applicants"
                    matchPercentage={80}
                    location="Burgess Pediatrics - Menlo Park, CA"
                    shift="Day Shift (3 X 12)"
                    startDate="July 15th, 2025"
                    salary="$160k/yr"
                    postedTime="Posted 1 hour ago"
                    isBestMatch={true}
                    bannerTone="purple"
                    onSave={() => console.log("Save clicked")}
                    onApply={() => console.log("Apply clicked")}
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Expanded Job Match Card
                  </h4>
                  <div className="overflow-x-auto">
                    <JobCard
                      variant="desktop-expanded"
                      jobTitle="Healthcare Program Manager - Maternal & Child Health"
                      company="Stanford Health Care"
                      applicants="35 Applicants"
                      matchPercentage={80}
                      location="Burgess Pediatrics - 401 Burgess Dr C, Menlo Park, CA 94025"
                      shift="Day Shift (3X12)"
                      startDate="July 15th, 2025"
                      salary="$160k/yr"
                      postedTime="Posted 1 hour ago"
                      isBestMatch={true}
                      bannerTone="purple"
                      matchLabels={[
                        "Salary",
                        "Location Match",
                        "Day Shift Match",
                      ]}
                      description="Provide routine care and wellness checks to pediatric patients in an outpatient clinic setting. Responsible for vitals, immunizations, and patient/family education."
                      requirements={[
                        {
                          text: "State License - CA RN license active at time of application.",
                          matched: true,
                        },
                        { text: "Certifications - PALS, BLS", matched: true },
                        {
                          text: "Specialty Experience - 1+ year outpatient pediatrics in last 3 years.",
                          matched: true,
                        },
                        {
                          text: "Skills Assessment - Pediatric vitals, vaccines, and family education.",
                          matched: false,
                        },
                        {
                          text: "References - 1 Charge RN and 1 Supervisor within 2 years.",
                          matched: false,
                        },
                        {
                          text: "Requested Time Off - Up to 5 days of time off can be requested.",
                          matched: true,
                        },
                      ]}
                      keySkills={[
                        { label: "Leadership Training", matched: true },
                        { label: "Clinical Specialization", matched: true },
                        { label: "Research Opportunities", matched: true },
                        { label: "Pediatric Vitals", matched: false },
                        {
                          label: "Immunization Administration",
                          matched: false,
                        },
                        { label: "EMR Use", matched: false },
                        { label: "Patient Counseling", matched: false },
                      ]}
                      onSave={() => console.log("Save clicked")}
                      onApply={() => console.log("Apply clicked")}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Variants */}
            <div>
              <h3 className="text-h5 text-text-primary mb-6">Laptop</h3>
              <div className="space-y-8">
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Job Match Card
                  </h4>
                  <JobCard
                    variant="laptop-small"
                    jobTitle="Critical Care RN"
                    company="Stanford Health Care"
                    applicants="35 Applicants"
                    matchPercentage={80}
                    location="Burgess Pediatrics - Menlo Park, CA"
                    shift="Day Shift (3 X 12)"
                    startDate="July 15th, 2025"
                    salary="$160k/yr"
                    postedTime="Posted 1 hour ago"
                    isBestMatch={true}
                    bannerTone="purple"
                    onSave={() => console.log("Save clicked")}
                    onApply={() => console.log("Apply clicked")}
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Expanded Job Match Card
                  </h4>
                  <div className="overflow-x-auto">
                    <JobCard
                      variant="laptop-expanded"
                      jobTitle="Healthcare Program Manager - Maternal & Child Health"
                      company="Stanford Health Care"
                      applicants="35 Applicants"
                      matchPercentage={80}
                      location="Burgess Pediatrics - Menlo Park, CA"
                      shift="Day Shift (3X12)"
                      startDate="July 15th, 2025"
                      salary="$160k/yr"
                      postedTime="Posted 1 hour ago"
                      isBestMatch={true}
                      bannerTone="purple"
                      matchLabels={["Salary", "Location Match"]}
                      description="Provide routine care and wellness checks to pediatric patients in an outpatient clinic setting. Responsible for vitals, immunizations, and patient/family education."
                      requirements={[
                        {
                          text: "State License - CA RN license active at time of application.",
                          matched: true,
                        },
                        { text: "Certifications - PALS, BLS", matched: true },
                        {
                          text: "Specialty Experience - 1+ year outpatient pediatrics in last 3 years.",
                          matched: true,
                        },
                        {
                          text: "Skills Assessment - Pediatric vitals, vaccines, and family education.",
                          matched: false,
                        },
                        {
                          text: "References - 1 Charge RN and 1 Supervisor within 2 years.",
                          matched: false,
                        },
                        {
                          text: "Requested Time Off - Up to 5 days of time off can be requested.",
                          matched: true,
                        },
                      ]}
                      keySkills={[
                        { label: "Leadership Training", matched: true },
                        { label: "Clinical Specialization", matched: true },
                        { label: "Research Opportunities", matched: true },
                        { label: "Pediatric Vitals", matched: false },
                        {
                          label: "Immunization Administration",
                          matched: false,
                        },
                        { label: "EMR Use", matched: false },
                        { label: "Patient Counseling", matched: false },
                      ]}
                      onSave={() => console.log("Save clicked")}
                      onApply={() => console.log("Apply clicked")}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Match Cards Section */}
        <section>
          <h2 className="text-h3 text-text-primary mb-8">
            Match Cards (Compare Cards)
          </h2>

          <div className="space-y-12">
            {/* Desktop Variants */}
            <div>
              <h3 className="text-h5 text-text-primary mb-6">Desktop</h3>
              <div className="space-y-8">
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Compare Card - Current Role (Gray)
                  </h4>
                  <MatchCard
                    variant="desktop-small"
                    roleTitle="Epic Credentialed Trainer"
                    salary="160k/yr"
                    cardType="current-role"
                    color="gray"
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Compare Card - Compare Role (Green)
                  </h4>
                  <MatchCard
                    variant="desktop-small"
                    roleTitle="Epic Credentialed Trainer"
                    salary="160k/yr"
                    timeToRole="2 years"
                    cardType="compare-role"
                    color="green"
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Compare Card - Compare Role (Yellow)
                  </h4>
                  <MatchCard
                    variant="desktop-small"
                    roleTitle="Pediatric Oncology RN"
                    salary="115k/yr"
                    timeToRole="2 years"
                    cardType="compare-role"
                    color="yellow"
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Compare Card - Compare Role (Blue)
                  </h4>
                  <MatchCard
                    variant="desktop-small"
                    roleTitle="Pediatric Charge Nurse"
                    salary="140k/yr"
                    timeToRole="2 years"
                    cardType="compare-role"
                    color="blue"
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Expanded Compare Card
                  </h4>
                  <div className="overflow-x-auto">
                    <MatchCard
                      variant="desktop-expanded"
                      roleTitle="Pediatric Charge Nurse"
                      salary="160k/yr"
                      matchPercent="78%"
                      timeToRole="2 years"
                      cardType="compare-role"
                      color="yellow"
                      onRemove={() => console.log("Remove clicked")}
                      requirements={[
                        { text: "BSN required", matched: true },
                        {
                          text: "MSN preferred, especially in Nursing Informatics or Health IT",
                          matched: true,
                        },
                        {
                          text: "RN-BC (Informatics Nursing, ANCC)",
                          matched: false,
                        },
                        { text: "Epic credential (preferred)", matched: false },
                        { text: "BLS required", matched: false },
                      ]}
                      education={[
                        "BSN required",
                        "MSN preferred, especially in Nursing Informatics or Health IT",
                      ]}
                      certifications={[
                        "RN-BC (Informatics Nursing, ANCC)",
                        "Epic credential (preferred)",
                        "BLS required",
                      ]}
                      keySkills={[
                        "Emergency Response",
                        "Pediatric Medication Administration",
                        "Growth & Development Monitoring",
                      ]}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Variants */}
            <div>
              <h3 className="text-h5 text-text-primary mb-6">Laptop</h3>
              <div className="space-y-8">
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Compare Card - Current Role (Gray)
                  </h4>
                  <MatchCard
                    variant="laptop-small"
                    roleTitle="Epic Credentialed Trainer"
                    salary="160k/yr"
                    cardType="current-role"
                    color="gray"
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Small Compare Card - Compare Role (Green)
                  </h4>
                  <MatchCard
                    variant="laptop-small"
                    roleTitle="Epic Credentialed Trainer"
                    salary="160k/yr"
                    timeToRole="2 years"
                    cardType="compare-role"
                    color="green"
                  />
                </div>
                <div>
                  <h4 className="text-h6 text-text-secondary mb-4">
                    Expanded Compare Card
                  </h4>
                  <div className="overflow-x-auto">
                    <MatchCard
                      variant="laptop-expanded"
                      roleTitle="Pediatric Charge Nurse"
                      salary="160k/yr"
                      matchPercent="78%"
                      timeToRole="2 years"
                      cardType="compare-role"
                      color="yellow"
                      onRemove={() => console.log("Remove clicked")}
                      requirements={[
                        { text: "BSN required", matched: true },
                        {
                          text: "MSN preferred, especially in Nursing Informatics or Health IT",
                          matched: true,
                        },
                        {
                          text: "RN-BC (Informatics Nursing, ANCC)",
                          matched: false,
                        },
                        { text: "Epic credential (preferred)", matched: false },
                        { text: "BLS required", matched: false },
                      ]}
                      education={[
                        "BSN required",
                        "MSN preferred, especially in Nursing Informatics or Health IT",
                      ]}
                      certifications={[
                        "RN-BC (Informatics Nursing, ANCC)",
                        "Epic credential (preferred)",
                        "BLS required",
                      ]}
                      keySkills={[
                        "Emergency Response",
                        "Pediatric Medication Administration",
                        "Growth & Development Monitoring",
                      ]}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
