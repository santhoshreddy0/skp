"use client";

import { useState } from "react";
import {
  JobUpdateCard,
  SavedMatchesExpandedCard,
  AppliedJobExpandedCard,
  BetterMatchDropdown,
  JobUpdatesTabs,
  type BetterMatchOption,
} from "@components/ui/JobUpdateCards";

/**
 * Job Updates Cards Design System Page
 *
 * Displays all JobUpdateCard variants for the Job Updates screen.
 * Shows both desktop and laptop sizes for each variant.
 */
export default function JobUpdatesCardsPage() {
  return (
    <div className="min-h-screen bg-background-primary p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-display-2 text-text-primary mb-4">
            Job Update Cards
          </h1>
          <p className="text-body-lg text-text-secondary">
            Card components used in the Job Updates screen. All variants support
            desktop and laptop sizes.
          </p>
        </div>

        {/* Match Card Variants */}
        <section className="mb-12">
          <h2 className="text-h4 text-text-primary mb-6">
            Job Update Match Card
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-h5 text-text-primary mb-4">Desktop Size</h3>
              <JobUpdateCard
                variant="match"
                size="desktop"
                updateTitle="Registered Nurse - Neonatal Intensive Care Unit (NICU)"
                updateSalary="160K"
                updateMatch={80}
                updateLocation="Stanford Health, Los Angeles, CA"
                updateMessage="Smart matches curated for you based on your location input in my preferences."
                updateActionLabel="Apply"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">Laptop Size</h3>
              <JobUpdateCard
                variant="match"
                size="laptop"
                updateTitle="Registered Nurse - Neonatal Intensive Care Unit (NICU)"
                updateSalary="120k/yr"
                updateMatch={80}
                updateLocation="Stanford Health, Palo Alto, CA"
                updateMessage="Smart matches curated for you based on your location input in my preferences."
                updateActionLabel="Apply"
              />
            </div>
          </div>
        </section>

        {/* Saved Card Variants */}
        <section className="mb-12">
          <h2 className="text-h4 text-text-primary mb-6">
            Job Update Saved Card
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Desktop Size - Green
              </h3>
              <JobUpdateCard
                variant="saved"
                size="desktop"
                bannerTone="green"
                updateTitle="Registered Nurse - Neonatal Intensive Care Unit (NICU)"
                updateSalary="150K"
                updateMatch={72}
                updateLocation="Stanford Health, Los Angeles, CA"
                updateActionLabel="Apply"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Desktop Size - Yellow
              </h3>
              <JobUpdateCard
                variant="saved"
                size="desktop"
                bannerTone="yellow"
                updateTitle="Registered Nurse - Neonatal Intensive Care Unit (NICU)"
                updateSalary="150K"
                updateMatch={72}
                updateLocation="Stanford Health, Los Angeles, CA"
                updateActionLabel="Apply"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Desktop Size - Blue
              </h3>
              <JobUpdateCard
                variant="saved"
                size="desktop"
                bannerTone="blue"
                updateTitle="Registered Nurse - Neonatal Intensive Care Unit (NICU)"
                updateSalary="150K"
                updateMatch={72}
                updateLocation="Stanford Health, Los Angeles, CA"
                updateActionLabel="Apply"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Laptop Size - Green
              </h3>
              <JobUpdateCard
                variant="saved"
                size="laptop"
                bannerTone="green"
                updateTitle="Registered Nurse - Neonatal Intensive Care Unit (NICU)"
                updateSalary="145k/yr"
                updateMatch={80}
                updateLocation="Stanford Health, Palo Alto, CA"
                updateActionLabel="Apply"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Laptop Size - Yellow
              </h3>
              <JobUpdateCard
                variant="saved"
                size="laptop"
                bannerTone="yellow"
                updateTitle="Registered Nurse - Neonatal Intensive Care Unit (NICU)"
                updateSalary="145k/yr"
                updateMatch={80}
                updateLocation="Stanford Health, Palo Alto, CA"
                updateActionLabel="Apply"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Laptop Size - Blue
              </h3>
              <JobUpdateCard
                variant="saved"
                size="laptop"
                bannerTone="blue"
                updateTitle="Registered Nurse - Neonatal Intensive Care Unit (NICU)"
                updateSalary="145k/yr"
                updateMatch={80}
                updateLocation="Stanford Health, Palo Alto, CA"
                updateActionLabel="Apply"
              />
            </div>
          </div>
        </section>

        {/* Applied Card Variants */}
        <section className="mb-12">
          <h2 className="text-h4 text-text-primary mb-6">Applied Job Card</h2>
          <div className="space-y-8">
            {/* Desktop Variants */}
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Desktop - Position=Top, State=Default
              </h3>
              <JobUpdateCard
                variant="applied"
                size="desktop"
                appliedPosition="Top"
                appliedState="Default"
                updateTitle="Certified Registered Nurse Anesthetist (CRNA)"
                updateSalary="160K"
                updateMatch={70}
                updateLocation="Stanford Health, Los Angeles, CA"
                appliedTime="Applied 2 hours ago"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Desktop - Position=Regular, State=Default
              </h3>
              <JobUpdateCard
                variant="applied"
                size="desktop"
                appliedPosition="Regular"
                appliedState="Default"
                updateTitle="Certified Registered Nurse Anesthetist (CRNA)"
                updateSalary="160K"
                updateMatch={70}
                updateLocation="Stanford Health, Los Angeles, CA"
                appliedTime="Applied 2 hours ago"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Desktop - Position=Top, State=Hover/Selected
              </h3>
              <JobUpdateCard
                variant="applied"
                size="desktop"
                appliedPosition="Top"
                appliedState="Hover/Selected"
                updateTitle="Certified Registered Nurse Anesthetist (CRNA)"
                updateSalary="160K"
                updateMatch={70}
                updateLocation="Stanford Health, Los Angeles, CA"
                appliedTime="Applied 2 hours ago"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Desktop - Position=Regular, State=Hover/Selected
              </h3>
              <JobUpdateCard
                variant="applied"
                size="desktop"
                appliedPosition="Regular"
                appliedState="Hover/Selected"
                updateTitle="Certified Registered Nurse Anesthetist (CRNA)"
                updateSalary="160K"
                updateMatch={70}
                updateLocation="Stanford Health, Los Angeles, CA"
                appliedTime="Applied 2 hours ago"
              />
            </div>
            {/* Laptop Variants */}
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Laptop - Position=Top, State=Default
              </h3>
              <JobUpdateCard
                variant="applied"
                size="laptop"
                appliedPosition="Top"
                appliedState="Default"
                updateTitle="Certified Registered Nurse Anesthetist (CRNA)"
                updateSalary="160K"
                updateMatch={70}
                updateLocation="Stanford Health, Los Angeles, CA"
                appliedTime="Applied 2 hours ago"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Laptop - Position=Regular, State=Default
              </h3>
              <JobUpdateCard
                variant="applied"
                size="laptop"
                appliedPosition="Regular"
                appliedState="Default"
                updateTitle="Certified Registered Nurse Anesthetist (CRNA)"
                updateSalary="160K"
                updateMatch={70}
                updateLocation="Stanford Health, Los Angeles, CA"
                appliedTime="Applied 2 hours ago"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Laptop - Position=Top, State=Hover/Selected
              </h3>
              <JobUpdateCard
                variant="applied"
                size="laptop"
                appliedPosition="Top"
                appliedState="Hover/Selected"
                updateTitle="Certified Registered Nurse Anesthetist (CRNA)"
                updateSalary="160K"
                updateMatch={70}
                updateLocation="Stanford Health, Los Angeles, CA"
                appliedTime="Applied 2 hours ago"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Laptop - Position=Regular, State=Hover/Selected
              </h3>
              <JobUpdateCard
                variant="applied"
                size="laptop"
                appliedPosition="Regular"
                appliedState="Hover/Selected"
                updateTitle="Certified Registered Nurse Anesthetist (CRNA)"
                updateSalary="160K"
                updateMatch={70}
                updateLocation="Stanford Health, Los Angeles, CA"
                appliedTime="Applied 2 hours ago"
              />
            </div>
          </div>
        </section>

        {/* Applied Job Expanded Card */}
        <section className="mb-12">
          <h2 className="text-h4 text-text-primary mb-6">
            Applied Job Expanded Card
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-h5 text-text-primary mb-4">Desktop Size</h3>
              <AppliedJobExpandedCard
                size="desktop"
                jobTitle="Certified Registered Nurse Anesthetist (CRNA)"
                hospitalName="Stanford Health Care"
                applicantsCount={25}
                hospitalLogo="/stanford-health-care-logo.png"
                aboutTheRole="Provide anesthesia services for surgical procedures in a hospital setting. Work collaboratively with surgeons, anesthesiologists, and nursing staff to ensure patient safety and optimal outcomes."
                requirements={[
                  {
                    title: "State License",
                    items: ["CA RN license and CRNA certification active."],
                  },
                  {
                    title: "Certifications",
                    items: ["ACLS", "BLS", "CRNA Board Certified"],
                  },
                  {
                    title: "Specialty Experience",
                    items: ["3+ years CRNA experience in hospital setting."],
                  },
                  {
                    title: "Skills Assessment",
                    items: [
                      "General anesthesia administration.",
                      "Regional anesthesia techniques.",
                      "Emergency airway management.",
                    ],
                  },
                ]}
                keySkills={[
                  { name: "Anesthesia Administration", matched: true },
                  { name: "Patient Monitoring", matched: true },
                  { name: "Emergency Response", matched: false },
                  { name: "Regional Blocks", matched: false },
                ]}
                matchPercentage={70}
                startDate="August 1st, 2025"
                shiftType="Day Shift (4X10)"
                shiftSchedule="Permanent"
                locationName="Stanford Hospital"
                locationAddress="300 Pasteur Dr, Stanford, CA 94305"
                currentStep={2}
                totalSteps={6}
                nextStep="Under review by hiring manager"
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">Laptop Size</h3>
              <AppliedJobExpandedCard
                size="laptop"
                jobTitle="Certified Registered Nurse Anesthetist (CRNA)"
                hospitalName="Stanford Health Care"
                applicantsCount={25}
                hospitalLogo="/stanford-health-care-logo.png"
                aboutTheRole="Provide anesthesia services for surgical procedures in a hospital setting. Work collaboratively with surgeons, anesthesiologists, and nursing staff to ensure patient safety and optimal outcomes."
                requirements={[
                  {
                    title: "State License",
                    items: ["CA RN license and CRNA certification active."],
                  },
                  {
                    title: "Certifications",
                    items: ["ACLS", "BLS", "CRNA Board Certified"],
                  },
                  {
                    title: "Specialty Experience",
                    items: ["3+ years CRNA experience in hospital setting."],
                  },
                ]}
                keySkills={[
                  { name: "Anesthesia Administration", matched: true },
                  { name: "Patient Monitoring", matched: true },
                  { name: "Emergency Response", matched: false },
                ]}
                matchPercentage={70}
                startDate="August 1st, 2025"
                shiftType="Day Shift (4X10)"
                shiftSchedule="Permanent"
                locationName="Stanford Hospital"
                locationAddress="300 Pasteur Dr, Stanford, CA 94305"
                currentStep={2}
                totalSteps={6}
                nextStep="Under review by hiring manager"
              />
            </div>
          </div>
        </section>

        {/* Saved/Matches Expanded Card */}
        <section className="mb-12">
          <h2 className="text-h4 text-text-primary mb-6">
            Saved/Matches Expanded Card
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-h5 text-text-primary mb-4">Desktop Size</h3>
              <SavedMatchesExpandedCard
                size="desktop"
                jobTitle="Healthcare Program Manager - Maternal & Child Health"
                hospitalName="Stanford Health Care"
                applicantsCount={35}
                hospitalLogo="/stanford-health-care-logo.png"
                aboutTheRole="Provide routine care and wellness checks to pediatric patients in an outpatient clinic setting. Responsible for vitals, immunizations, and patient/family education."
                requirements={[
                  {
                    title: "State License",
                    items: ["CA RN license active at time of application."],
                  },
                  {
                    title: "Certifications",
                    items: ["PALS", "BLS"],
                  },
                  {
                    title: "Specialty Experience",
                    items: ["1+ year outpatient pediatrics in last 3 years."],
                  },
                  {
                    title: "Skills Assessment",
                    items: [
                      "Pediatric vitals, vaccines, and family education.",
                    ],
                  },
                  {
                    title: "References",
                    items: ["1 Charge RN and 1 Supervisor within 2 years."],
                  },
                  {
                    title: "Requested Time Off",
                    items: ["Up to 5 days of time off can be requested."],
                  },
                  {
                    title: "Additional Job Details",
                    items: [
                      "Should be able to handle patients aged 0–17 years.",
                      "Bilingual Spanish preferred.",
                      "Light phone triage.",
                    ],
                  },
                ]}
                keySkills={[
                  { name: "Leadership Training", matched: true },
                  { name: "Clinical Specialization", matched: true },
                  { name: "Research Opportunities", matched: true },
                  { name: "Pediatric Vitals", matched: false },
                  { name: "Immunization Administration", matched: false },
                  { name: "EMR Use", matched: false },
                  { name: "Patient Counseling", matched: false },
                ]}
                matchPercentage={80}
                startDate="July 15th, 2025"
                shiftType="Day Shift (3X12)"
                shiftSchedule="Permanant"
                locationName="Burgess Pediatrics"
                locationAddress="401 Burgess Dr C, Menlo Park, CA 94025"
                salary="160"
                postedTime="Posted 1 hour ago"
                onApply={() => console.log("Apply clicked")}
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">Laptop Size</h3>
              <SavedMatchesExpandedCard
                size="laptop"
                jobTitle="Healthcare Program Manager - Maternal & Child Health"
                hospitalName="Stanford Health Care"
                applicantsCount={35}
                hospitalLogo="/stanford-health-care-logo.png"
                aboutTheRole="Provide routine care and wellness checks to pediatric patients in an outpatient clinic setting. Responsible for vitals, immunizations, and patient/family education."
                requirements={[
                  {
                    title: "State License",
                    items: ["CA RN license active at time of application."],
                  },
                  {
                    title: "Certifications",
                    items: ["PALS", "BLS"],
                  },
                  {
                    title: "Specialty Experience",
                    items: ["1+ year outpatient pediatrics in last 3 years."],
                  },
                ]}
                keySkills={[
                  { name: "Leadership Training", matched: true },
                  { name: "Clinical Specialization", matched: true },
                  { name: "Research Opportunities", matched: true },
                  { name: "Pediatric Vitals", matched: false },
                ]}
                matchPercentage={80}
                startDate="July 15th, 2025"
                shiftType="Day Shift (3X12)"
                shiftSchedule="Permanant"
                locationName="Burgess Pediatrics"
                locationAddress="401 Burgess Dr C, Menlo Park, CA 94025"
                salary="160"
                postedTime="Posted 1 hour ago"
                onApply={() => console.log("Apply clicked")}
              />
            </div>
          </div>
        </section>

        {/* Job Updates Tabs */}
        <section className="mb-12">
          <h2 className="text-h4 text-text-primary mb-6">Job Updates Tabs</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Active Tab: Applied
              </h3>
              <JobUpdatesTabs
                activeTab="applied"
                onTabChange={() => {}}
                appliedCount={3}
                savedCount={3}
                matchesCount={3}
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Active Tab: Saved
              </h3>
              <JobUpdatesTabs
                activeTab="saved"
                onTabChange={() => {}}
                appliedCount={3}
                savedCount={5}
                matchesCount={3}
              />
            </div>
            <div>
              <h3 className="text-h5 text-text-primary mb-4">
                Active Tab: Matches
              </h3>
              <JobUpdatesTabs
                activeTab="matches"
                onTabChange={() => {}}
                appliedCount={3}
                savedCount={3}
                matchesCount={7}
              />
            </div>
          </div>
        </section>

        {/* Better Match Dropdown */}
        <section className="mb-12">
          <h2 className="text-h4 text-text-primary mb-6">
            Better Match Dropdown
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-h5 text-text-primary mb-4">Default State</h3>
              <BetterMatchDropdownDemo />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function BetterMatchDropdownDemo() {
  const [selectedOption, setSelectedOption] =
    useState<BetterMatchOption | null>(null);

  return (
    <div className="space-y-4">
      <BetterMatchDropdown
        selectedOption={selectedOption}
        onOptionSelect={(option) => {
          setSelectedOption(option);
          console.log("Selected option:", option);
        }}
      />
      {selectedOption && (
        <p className="text-body-sm text-text-secondary">
          Selected: {selectedOption}
        </p>
      )}
    </div>
  );
}
