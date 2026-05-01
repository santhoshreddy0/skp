"use client";

import { Card } from "@components/ui/Card";
import { Line } from "@components/ui/Line";

export default function CardsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[1700px] mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Card & Line Components
        </h1>

        {/* Job Match Cards */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Job Match Cards
          </h2>
          <div className="space-y-8">
            <div className="flex gap-6 flex-wrap">
              <Card
                variant="jobMatch"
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
                // onSave={() => console.log("Save clicked")}
              />

              <Card
                variant="jobMatch"
                jobTitle="ICU Nurse"
                company="UCSF Medical Center"
                applicants="28 Applicants"
                matchPercentage={75}
                location="San Francisco, CA"
                shift="Night Shift (3 X 12)"
                startDate="August 1st, 2025"
                salary="$145k/yr"
                postedTime="Posted 2 hours ago"
                isBestMatch={false}
                bannerTone="green"
                // onApply={() => console.log("Apply clicked")}
              />

              <Card
                variant="jobMatch"
                jobTitle="Travel RN"
                company="Kaiser Permanente"
                applicants="42 Applicants"
                matchPercentage={85}
                location="Los Angeles, CA"
                shift="Day Shift (3 X 12)"
                startDate="July 20th, 2025"
                salary="$180k/yr"
                postedTime="Posted 30 minutes ago"
                isBestMatch={true}
                bannerTone="blue"
                // onSave={() => console.log("Save clicked")}
              />
            </div>

            {/* Expanded Job Match */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Expanded Job Match (with Key Skills)
              </h3>
              <Card
                variant="jobMatchExpanded"
                jobTitle="Healthcare Program Manager - Maternal & Child Health"
                company="Stanford Health Care"
                applicants="35 Applicants"
                matchPercentage={80}
                location="Burgess Pediatrics, 401 Burgess Dr C, Menlo Park, CA 94025"
                shift="Day Shift (3 X 12)"
                startDate="July 15th, 2025"
                salary="$160k/yr"
                postedTime="Posted 1 hour ago"
                bannerTone="purple"
                matchLabels={["Salary", "Location Match", "Day Shift Match"]}
                description="Provide routine care and wellness checks to pediatric patients in an outpatient clinic setting. Responsible for vitals, immunizations, and patient/family education."
                requirements={[
                  "State License — CA RN license active at time of application.",
                  "Certifications — PALS, BLS",
                  "Specialty Experience — 1+ year outpatient pediatrics in last 3 years.",
                  "Skills Assessment — Pediatric vitals, vaccines, and family education.",
                  "References — 1 Charge RN and 1 Supervisor within 2 years.",
                  "Requested Time Off — Up to 5 days can be requested.",
                  "Additional Job Details — Should be able to handle patients aged 0–17 years. Bilingual Spanish preferred. Light phone triage.",
                ]}
                keySkillsMatch={[
                  { label: "Pediatric Assessment", matched: true },
                  { label: "Immunization Administration", matched: true },
                  { label: "Family Education & Support", matched: true },
                  { label: "Electronic Health Records (Epic)", matched: false },
                  { label: "Spanish Language Proficiency", matched: false },
                ]}
                // onSave={() => console.log("Save clicked")}
                // onApply={() => console.log("Apply clicked")}
              />
            </div>
          </div>
        </section>

        {/* Role Cards */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Role Cards (Fixed Spacing)
          </h2>
          <div className="space-y-8">
            <div className="flex gap-6 flex-wrap">
              <Card
                variant="role"
                roleTitle="Certified Registered Nurse Anesthetist (CRNA)"
                salaryAmount="300"
                matchPercent={80}
                certificate="CRNA"
                totalYears={2}
                roleColor="green"
                withFaster={true}
                // onCompare={() => console.log("Compare clicked")}
                // onSeeDetails={() => console.log("See details clicked")}
              />

              <Card
                variant="role"
                roleTitle="Pediatric Oncology Registered Nurse"
                salaryAmount="140"
                matchPercent={77}
                certificate="PALS"
                totalYears={3}
                roleColor="orange"
                // onCompare={() => console.log("Compare clicked")}
                // onSeeDetails={() => .log("See details clicked")}
              />

              <Card
                variant="role"
                roleTitle="Emergency Department Nurse"
                salaryAmount="120"
                matchPercent={85}
                certificate="ACLS"
                totalYears={2}
                roleColor="blue"
                // onCompare={() => console.log("Compare clicked")}
                // onSeeDetails={() => console.log("See details clicked")}
              />
            </div>

            {/* Expanded Role */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Expanded Role (with Hover on All Cards)
              </h3>
              <Card
                variant="roleExpanded"
                roleTitle="Certified Registered Nurse Anesthetist (CRNA)"
                salaryAmount="300"
                matchPercent={80}
                certificate="CRNA"
                totalYears={2}
                roleColor="green"
                providers={10}
                avgTimeToNextRole="2 Years"
                description="Loads training programs for nursing staff on epic modules, developing learning materials, delivering classroom and one-on-one sessions, and ensuring clinical staff uses EHR tools effectively."
                requirements={[
                  "Epic Credential in 1 module",
                  "2 years Clinical RN experience",
                  "Epic Credential in 4 modules",
                  "2 years Clinical RN experience",
                ]}
                education={[
                  "Epic Credentialed Trainer (per module)",
                  "BLS required",
                  "Epic Credentialed Trainer (per module)",
                  "BLS required",
                ]}
                keySkillsMatch={[
                  { label: "Critical Care Expertise", matched: true },
                  { label: "Anesthesia Administration", matched: true },
                  { label: "Patient Monitoring", matched: true },
                  { label: "Advanced Pharmacology", matched: false },
                ]}
                // onExplore={() => console.log("Explore clicked")}
                // onSeeDetails={() => console.log("Job Matches clicked")}
              />
            </div>
          </div>
        </section>

        {/* Compare Cards */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Compare Cards (with Dropdowns)
          </h2>
          <div className="flex gap-6 flex-wrap">
            <Card
              variant="compare"
              compareRole="Pediatric Charge Nurse"
              compareSalary="160k/yr"
              compareMatch="80% Match"
              compareYears="2 years"
              compareColor="#EBF1E9"
              compareRequirements={[
                { text: "BSN required", matched: true },
                {
                  text: "MSN preferred, especially in Nursing Informatics",
                  matched: true,
                },
                { text: "RN-BC (Informatics Nursing, ANCC)", matched: false },
                { text: "Epic credential (preferred)", matched: false },
                { text: "BLS required", matched: true },
              ]}
              compareSkills={[
                "Emergency Response",
                "Pediatric Medication Administration",
                "Growth & Development Monitoring",
                "Family-Centered Care",
                "Conflict Resolution",
              ]}
              compareEducation={[
                "Bachelor of Science in Nursing (BSN)",
                "Master of Science in Nursing Leadership (preferred)",
                "Pediatric Advanced Life Support (PALS)",
              ]}
              compareCertifications={[
                "Registered Nurse (RN) License",
                "Basic Life Support (BLS)",
                "Pediatric Advanced Life Support (PALS)",
                "Certified Pediatric Nurse (CPN) - preferred",
              ]}
              // onRemove={() => console.log("Remove clicked")}
            />

            <Card
              variant="compare"
              compareRole="Epic Credentialed Trainer"
              compareSalary="160k/yr"
              compareMatch="78% Match"
              compareYears="2 years"
              compareColor="#FFF6DF"
              compareRequirements={[
                { text: "Epic Credential in 1+ modules", matched: true },
                { text: "2+ years Clinical RN experience", matched: true },
                { text: "Training or education experience", matched: false },
                { text: "Strong presentation skills", matched: true },
              ]}
              compareSkills={[
                "Epic Systems Training",
                "Curriculum Development",
                "Adult Learning Principles",
                "Technical Documentation",
              ]}
              compareEducation={[
                "Bachelor of Science in Nursing (BSN)",
                "Epic Credentialed Trainer Certification",
                "Education or Training certification (preferred)",
              ]}
              compareCertifications={[
                "Epic Credential (per module)",
                "Basic Life Support (BLS)",
                "Registered Nurse (RN) License",
              ]}
              // onRemove={() => console.log("Remove clicked")}
            />

            <Card
              variant="compare"
              compareRole="Pediatric Oncology RN"
              compareSalary="115k/yr"
              compareMatch="65% Match"
              compareYears="3 years"
              compareColor="#DAEAFB"
              compareRequirements={[
                {
                  text: "2+ years pediatric oncology experience",
                  matched: false,
                },
                { text: "CPHON certification preferred", matched: false },
                {
                  text: "Chemotherapy administration certification",
                  matched: true,
                },
                { text: "Pediatric nursing experience", matched: true },
              ]}
              compareSkills={[
                "Chemotherapy Administration",
                "Pediatric Pain Management",
                "Family Support & Counseling",
                "Central Line Care",
              ]}
              compareEducation={[
                "Bachelor of Science in Nursing (BSN)",
                "Oncology Nursing Society (ONS) courses",
                "Pediatric Advanced Life Support (PALS)",
              ]}
              compareCertifications={[
                "Registered Nurse (RN) License",
                "Chemotherapy & Biotherapy Provider (preferred)",
                "Certified Pediatric Hematology Oncology Nurse (CPHON)",
                "Basic Life Support (BLS)",
              ]}
              // onRemove={() => console.log("Remove clicked")}
            />
          </div>
        </section>

        {/* Default Card Variants */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Default Card Variants
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-4 gap-6">
            <Card variant="default" className="p-6">
              <h3 className="text-lg font-semibold mb-2">Default Card</h3>
              <p className="text-gray-600">
                This is a default card with standard styling.
              </p>
            </Card>

            <Card variant="elevated" className="p-6">
              <h3 className="text-lg font-semibold mb-2">Elevated Card</h3>
              <p className="text-gray-600">
                This card has elevated shadow styling.
              </p>
            </Card>

            <Card variant="outlined" className="p-6">
              <h3 className="text-lg font-semibold mb-2">Outlined Card</h3>
              <p className="text-gray-600">This card has a prominent border.</p>
            </Card>

            <Card variant="filled" className="p-6">
              <h3 className="text-lg font-semibold mb-2">Filled Card</h3>
              <p className="text-gray-600">
                This card has a filled background.
              </p>
            </Card>
          </div>
        </section>

        {/* Line Components */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Line Components
          </h2>
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                All Line Variants
              </h3>
              <div className="grid grid-cols-1 desktop:grid-cols-2 desktop:grid-cols-3 gap-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">
                    Green Line (Simple)
                  </h4>
                  <div className="flex justify-center">
                    <Line variant="green" width={250} height={150} />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">
                    Green Highlight Line
                  </h4>
                  <div className="flex justify-center">
                    <Line variant="green-highlight" width={300} height={200} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">
                    Yellow Line (Simple)
                  </h4>
                  <div className="flex justify-center">
                    <Line variant="yellow" width={250} height={120} />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">
                    Yellow Highlight Line
                  </h4>
                  <div className="flex justify-center">
                    <Line variant="yellow-highlight" width={300} height={150} />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">
                    Blue Line (Simple)
                  </h4>
                  <div className="flex justify-center">
                    <Line variant="blue" width={250} height={140} />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">
                    Blue Highlight Line
                  </h4>
                  <div className="flex justify-center">
                    <Line variant="blue-highlight" width={300} height={150} />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                Dashed Lines
              </h3>
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-600 mb-2">
                      Default Dashed Line
                    </h4>
                    <Line variant="dashed" width={300} height={2} />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-600 mb-2">
                      Custom Width Dashed Line
                    </h4>
                    <Line variant="dashed" width={500} height={3} />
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
