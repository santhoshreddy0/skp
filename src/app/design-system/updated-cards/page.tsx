"use client";

import { useMemo, useState } from "react";
import { Card, CardContent } from "@components/ui/Card";
import Button from "@components/ui/Button";
import Badge from "@components/ui/Badge";
import { Icon } from "@components/ui/Icon";
import { ExpandArrowIcon } from "@components/ui/NavIcons";

function Collapsible({
  title,
  counter,
  children,
  defaultOpen = false,
}: {
  title: string;
  counter?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="w-full">
      {/* tighter header row */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-1.5"
      >
        <div className="flex items-center gap-2">
          <Icon name={open ? "chevron-up" : "chevron-down"} size="xs" />
          <p className="text-sm font-semibold text-[#001a32]">{title}</p>
        </div>
        {counter && (
          <span className="text-xs font-semibold text-[#8c72ff]">
            {counter}
          </span>
        )}
      </button>

      {open && <div className="pl-4 pt-1.5">{children}</div>}

      {/* thinner divider */}
      <div
        className="mt-2.5 border-neutral-200/60"
        style={{ borderTopWidth: "0.5px" }}
      />
    </div>
  );
}

function AddCompareInteractive() {
  const [open, setOpen] = useState(false);
  const smallCards = useMemo(
    () => [
      {
        role: "Epic Credentialed Trainer",
        salary: "160k/yr",
        match: "78%",
        years: "2 years",
        label: "#EBF1E9",
      },
      {
        role: "Pediatric Oncology Registered Nurse",
        salary: "115k/yr",
        match: "65%",
        years: "2 years",
        label: "#FFF6DF",
      },
      {
        role: "Pediatric Charge Nurse",
        salary: "140k/yr",
        match: "70%",
        years: "2 years",
        label: "#DAEAFB",
      },
    ],
    [],
  );
  const labelColorFor = (wrapColor: string) =>
    wrapColor === "#EBF1E9"
      ? "#9CBB8F"
      : wrapColor === "#FFF6DF"
        ? "#FFDD73"
        : "#8CB5E1";
  return (
    <div className="bg-white border border-neutral-300 rounded-2xl w-[324px] h-[590px] p-4">
      {!open ? (
        <div className="h-full flex items-center justify-center">
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 px-14 py-2 rounded-full border border-neutral-300 shadow-sm"
          >
            <Icon name="plus" size="sm" />
            <span className="text-sm font-bold text-[#001a32]">
              Add Compare Role
            </span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 h-full">
          {smallCards.map((v, i) => (
            <div
              key={i}
              className="rounded-xl p-1"
              style={{ backgroundColor: v.label }}
            >
              <div
                className="px-2 py-1 text-[12px] font-bold"
                style={{ color: labelColorFor(v.label) }}
              >
                Compare Role
              </div>
              <div className="bg-white rounded-lg p-3 border border-neutral-200">
                <p className="text-[15px] font-semibold text-[#001a32] mb-2 leading-tight">
                  {v.role}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge
                    size="sm"
                    className="bg-white border border-neutral-300 text-[#4a4a4a] rounded"
                  >
                    <Icon name="dollar-sign" size="xs" /> {v.salary}
                  </Badge>
                  <Badge
                    size="sm"
                    className="bg-white border border-neutral-300 text-[#4a4a4a] rounded"
                  >
                    <Icon name="heart" size="xs" /> {v.match} Match
                  </Badge>
                  <Badge
                    size="sm"
                    className="bg-white border border-neutral-300 text-[#4a4a4a] rounded"
                  >
                    <Icon name="target" size="xs" /> {v.years}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
          <div className="mt-auto flex items-center justify-center pt-2">
            <Button variant="remove" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function CompareCardBuilt() {
  return (
    <Card
      className="rounded-2xl w-[324px] h-[590px] bg-[#EBF1E9] overflow-hidden"
      style={{ borderWidth: "0.5px" }}
    >
      <CardContent className="relative h-full p-0">
        {/* Header on green background */}
        <div
          className="flex items-center px-2 pt-1 pb-1"
          style={{ height: 34 }}
        >
          <span className="text-[11px] font-bold text-[#9CBB8F]">
            Compare Role
          </span>
          <div className="ml-auto">
            <Button size="sm" variant="remove">
              Remove
            </Button>
          </div>
        </div>

        {/* Inner white content - fixed inset, scrollable */}
        <div className="absolute left-[4px] right-[4px] bottom-[4px] top-[40px] bg-white rounded-xl border border-neutral-200 overflow-y-auto px-3 pt-3 pb-4">
          <h3 className="text-[18px] leading-6 font-bold text-[#001a32] mb-3">
            Pediatric Charge Nurse
          </h3>

          {/* Chips */}
          <div className="flex flex-wrap gap-2 mb-3">
            <div className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-neutral-300 bg-white text-[12px] text-[#4a4a4a]">
              <Icon name="dollar-sign" size="xs" /> 160k/yr
            </div>
            <div className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-neutral-300 bg-white text-[12px] text-[#4a4a4a]">
              <Icon name="heart" size="xs" /> 80% Match
            </div>
            <div className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-neutral-300 bg-white text-[12px] text-[#4a4a4a]">
              <Icon name="target" size="xs" /> 2 years
            </div>
          </div>

          <div
            className="my-3 border-neutral-200/60"
            style={{ borderTopWidth: "0.5px" }}
          />

          {/* Sections */}
          <Collapsible title="Requirements" counter="(2/5)" defaultOpen>
            <ul className="text-[13px] text-[#001a32] list-disc ms-5 space-y-2">
              <li>BSN required</li>
              <li>
                MSN preferred, especially in Nursing Informatics or Health IT
              </li>
              <li className="text-[#cbcbcb]">
                RN-BC (Informatics Nursing, ANCC)
              </li>
              <li className="text-[#cbcbcb]">Epic credential (preferred)</li>
              <li className="text-[#cbcbcb]">BLS required</li>
            </ul>
          </Collapsible>

          <Collapsible title="Education & Certifications" counter="(3/5)">
            <ul className="text-[13px] text-[#001a32] list-disc ms-5 space-y-2">
              <li>PALS</li>
              <li>BLS</li>
              <li>Epic Credential (per module)</li>
            </ul>
          </Collapsible>

          <Collapsible title="My Skills" counter="(3/3)">
            <div className="space-y-2.5">
              {[
                "Emergency Response",
                "Pediatric Medication Administration",
                "Growth & Development Monitoring",
              ].map((t) => (
                <div key={t} className="flex items-center gap-2.5">
                  <div className="w-[18px] h-[18px] rounded-full bg-[#8c72ff] flex items-center justify-center">
                    <Icon name="check" size="xs" className="text-white" />
                  </div>
                  <p className="text-[14px] font-semibold text-[#4e3aa6]">
                    {t}
                  </p>
                </div>
              ))}
            </div>
          </Collapsible>
        </div>
      </CardContent>
    </Card>
  );
}

function SmallJobMatchCardBuilt() {
  return (
    <Card className="w-[379px] h-[271px] rounded-lg border-neutral-200 relative overflow-hidden">
      {/* Left bar above header */}
      <div className="absolute left-0 top-0 w-2 h-full bg-[#8c72ff] z-10 rounded-l-lg" />
      {/* Expand icon in header */}
      <div className="absolute top-2 right-2 z-10">
        <ExpandArrowIcon className="w-4 h-4 text-[#8c72ff]" />
      </div>
      <CardContent className="h-full pt-10 ps-8 pe-6 pb-4 flex flex-col justify-between">
        {/* Top ribbon inside card, beneath the bar */}
        <div className="absolute left-0 top-0 right-0 bg-[#ede9ff] rounded-t-lg ps-8 pe-6 py-2 flex items-center gap-1 z-0">
          <Icon name="star" size="xs" className="text-[#8c72ff]" />
          <span className="text-[#8c72ff] text-xs font-bold">Best Match</span>
        </div>
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex gap-2">
              <div className="w-9 h-9 rounded-full bg-gray-200" />
              <div>
                <h3 className="text-base font-bold text-[#001a32]">
                  Critical Care RN
                </h3>
                <div className="flex items-center gap-1 text-xs text-[#878787]">
                  <span>Stanford Health Care</span>
                  <span>•</span>
                  <span>35 Applicants</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              size="sm"
              className="bg-white border border-[#e0e0e0] text-[#4a4a4a]"
            >
              <Icon name="heart" size="xs" /> 80% Match
            </Badge>
            <Badge
              size="sm"
              className="bg-white border border-[#e0e0e0] text-[#4a4a4a]"
            >
              <Icon name="map-pin" size="xs" /> Burgess Pediatrics - Menlo Park,
              CA
            </Badge>
            <Badge
              size="sm"
              className="bg-white border border-[#e0e0e0] text-[#4a4a4a]"
            >
              <Icon name="clock" size="xs" /> Day Shift (3 X 12)
            </Badge>
            <Badge
              size="sm"
              className="bg-white border border-[#e0e0e0] text-[#4a4a4a]"
            >
              <Icon name="calendar" size="xs" /> July 15th, 2025
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-[#001a32]">$ 160k/yr</div>
              <div className="text-xs text-[#878787]">Posted 1 hour ago</div>
            </div>
            <Button variant="save" size="sm">
              Save
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ExpandedJobMatchCardBuilt() {
  return (
    <div className="relative bg-white rounded-[15px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)] border border-neutral-200 w-[1084px] h-[869px] overflow-hidden">
      <div className="absolute left-0 top-0 w-2 h-full bg-[#8c72ff]" />
      {/* Top ribbon INSIDE card */}
      <div className="bg-[#ede9ff] ps-8 pe-6 py-3 flex items-center gap-2">
        <Icon name="zap" size="sm" className="text-[#8c72ff]" />
        <p className="text-[#8c72ff] text-xs font-bold">
          Salary / Location Match / Day Shift Match
        </p>
        <div className="ml-auto flex items-center gap-3">
          <ExpandArrowIcon className="w-4 h-4 text-[#8c72ff]" />
          <Icon name="share" size="sm" className="text-neutral-400" />
        </div>
      </div>

      <div className="p-[36px] pt-6 ps-[44px] h-[calc(100%-56px)] flex flex-col justify-between">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex gap-4 items-start">
            <div className="w-9 h-9 rounded-full bg-neutral-200 shadow" />
            <div>
              <h2 className="text-2xl font-bold text-[#001a32] max-w-[858px]">
                Healthcare Program Manager - Maternal & Child Health
              </h2>
              <div className="flex items-center gap-1 text-xs text-[#878787]">
                <span>Stanford Health Care</span>
                <span>•</span>
                <span>35 Applicants</span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex gap-8">
          {/* Left details */}
          <div className="flex-1 space-y-8 max-h-[549px] overflow-y-auto pr-2">
            <section>
              <h3 className="text-lg font-bold text-[#001a32] mb-2">
                About the role
              </h3>
              <p className="text-sm text-[#001a32] leading-relaxed">
                Provide routine care and wellness checks to pediatric patients
                in an outpatient clinic setting. Responsible for vitals,
                immunizations, and patient/family education.
              </p>
            </section>
            <section>
              <h3 className="text-lg font-bold text-[#001a32] mb-2">
                Requirements
              </h3>
              <ul className="list-disc ms-5 text-sm text-[#001a32] space-y-2">
                <li>
                  State License — CA RN license active at time of application.
                </li>
                <li>Certifications — PALS, BLS</li>
                <li>
                  Specialty Experience — 1+ year outpatient pediatrics in last 3
                  years.
                </li>
                <li>
                  Skills Assessment — Pediatric vitals, vaccines, and family
                  education.
                </li>
                <li>
                  References — 1 Charge RN and 1 Supervisor within 2 years.
                </li>
                <li>Requested Time Off — Up to 5 days can be requested.</li>
                <li>
                  Additional Job Details — Should be able to handle patients
                  aged 0–17 years. Bilingual Spanish preferred. Light phone
                  triage.
                </li>
              </ul>
            </section>
          </div>
          {/* Right summary */}
          <aside className="w-[225px] space-y-8">
            <div>
              <p className="text-xs font-bold text-[#001a32] uppercase mb-1">
                Match
              </p>
              <p className="text-sm text-[#6e6e6e]">80% Match</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#001a32] uppercase mb-1">
                Start Date
              </p>
              <p className="text-sm text-[#6e6e6e]">July 15th, 2025</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#001a32] uppercase mb-1">
                Shift Type
              </p>
              <p className="text-sm text-[#6e6e6e]">
                Day Shift (3 X 12)
                <br />
                Permanent
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-[#001a32] uppercase mb-1">
                Location
              </p>
              <p className="text-sm text-[#6e6e6e]">
                Burgess Pediatrics
                <br />
                401 Burgess Dr C, Menlo Park, CA 94025
              </p>
            </div>
          </aside>
        </div>

        <div className="border-t border-neutral-200 mt-6 pt-4 flex items-end justify-between">
          <div>
            <div className="text-[18px] font-bold text-[#001a32] flex items-center gap-1">
              $<span>160</span>
              <span className="text-sm">k/yr</span>
            </div>
            <p className="text-xs text-[#878787]">Posted 1 hour ago</p>
          </div>
          <div className="flex gap-3">
            <Button size="lg" variant="save">
              Save
            </Button>
            <Button size="lg" variant="apply">
              Apply
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExpandedRoleCardBuilt() {
  return (
    <div className="relative bg-white rounded-[15px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)] border border-neutral-200 w-[1084px] ps-10 pe-8 py-8 overflow-hidden">
      <div className="absolute left-0 top-0 h-full w-[15px] bg-[#9CBB8F]" />
      <h2 className="text-xl font-bold text-[#001a32] mb-2">
        Certified Registered Nurse Anesthetist (CRNA)
      </h2>
      <div className="flex items-center gap-2 text-[12px] text-[#7d7d7d] mb-4">
        <span>Offered by</span>
        <span>+10</span>
        <span>providers</span>
        <div className="flex -space-x-2">
          <div className="w-6 h-6 rounded-full bg-gray-300 border-2 border-white" />
          <div className="w-6 h-6 rounded-full bg-gray-400 border-2 border-white" />
        </div>
      </div>
      {/* Estimated time dropdown (timeline removed) */}
      <div className="mb-6">
        <button className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-full bg-[#f4f4f4]">
          <span>Your estimated time to reach this role</span>
          <Badge size="sm" className="bg-white text-[#001a32]">
            2 Years
          </Badge>
          <Icon name="chevron-down" size="sm" />
        </button>
      </div>
      <div className="grid grid-cols-[1fr_260px] gap-8">
        <div className="space-y-6">
          <section>
            <h3 className="text-sm font-bold text-[#001a32] mb-2">
              About the role
            </h3>
            <p className="text-sm text-[#001a32] leading-relaxed">
              Loads training programs for nursing staff on epic modules,
              developing learning materials, delivering classroom and one-on-one
              sessions, and ensuring clinical staff uses EHR tools effectively.
            </p>
          </section>
          <section>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-[#001a32]">Requirements</h3>
              <span className="text-xs text-[#8c72ff]">(2/4)</span>
            </div>
            <ul className="text-sm text-[#001a32] ms-5 list-disc space-y-1">
              <li>Epic Credential in 1 module</li>
              <li>2 years Clinical RN experience</li>
              <li className="text-[#cbcbcb]">Epic Credential in 4 modules</li>
              <li className="text-[#cbcbcb]">2 years Clinical RN experience</li>
            </ul>
          </section>
          <section>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-[#001a32]">Education</h3>
              <span className="text-xs text-[#8c72ff]">(2/4)</span>
            </div>
            <ul className="text-sm text-[#001a32] ms-5 list-disc space-y-1">
              <li>Epic Credentialed Trainer (per module)</li>
              <li>BLS required</li>
              <li className="text-[#cbcbcb]">
                Epic Credentialed Trainer (per module)
              </li>
              <li className="text-[#cbcbcb]">BLS required</li>
            </ul>
          </section>
        </div>
        {/* Right rail – compare with other roles (using the three small compare cards) */}
        <div>
          <p className="text-sm font-semibold text-[#001a32] mb-3">
            Compare with other roles
          </p>
          <div className="space-y-3">
            <div className="rounded-lg border border-neutral-200 p-3 bg-[#ececec] relative overflow-hidden ps-4">
              <div className="absolute left-0 top-0 h-full w-2 bg-[#A3A3A3]" />
              <p className="text-[10px] text-[#6e6e6e] mb-1">Current Role</p>
              <p className="text-sm font-semibold text-[#001a32]">
                Epic Credentialed Trainer
              </p>
              <Badge size="sm" className="bg-white text-[#4a4a4a] mt-2">
                <Icon name="dollar-sign" size="xs" /> 160k/yr
              </Badge>
            </div>
            {[
              {
                role: "Epic Credentialed Trainer",
                label: "#EBF1E9",
                color: "#9CBB8F",
              },
              {
                role: "Epic Credentialed Trainer",
                label: "#FFF6DF",
                color: "#FFDD73",
              },
              {
                role: "Epic Credentialed Trainer",
                label: "#DAEAFB",
                color: "#8CB5E1",
              },
            ].map((v, i) => (
              <div
                key={i}
                className="rounded-lg p-2"
                style={{ backgroundColor: v.label }}
              >
                <p className="text-[10px] font-bold" style={{ color: v.color }}>
                  Compare Role
                </p>
                <div className="relative bg-white rounded border border-neutral-200 p-2 mt-1 overflow-hidden ps-3">
                  <p className="text-sm font-semibold text-[#001a32]">
                    {v.role}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge
                      size="sm"
                      className="bg-white border border-neutral-300 text-[#4a4a4a]"
                    >
                      <Icon name="dollar-sign" size="xs" /> 160k/yr
                    </Badge>
                    <Badge
                      size="sm"
                      className="bg-white border border-neutral-300 text-[#4a4a4a]"
                    >
                      <Icon name="heart" size="xs" /> 80% Match
                    </Badge>
                    <Badge
                      size="sm"
                      className="bg-white border border-neutral-300 text-[#4a4a4a]"
                    >
                      <Icon name="target" size="xs" /> 2 years
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="save" size="lg">
          Explore
        </Button>
        <Button variant="apply" size="lg">
          Job Matches
        </Button>
      </div>
    </div>
  );
}

function SmallRoleCard({ withFaster = false }: { withFaster?: boolean }) {
  return (
    <div className="relative bg-white border border-neutral-200 rounded-lg shadow-sm ps-6 pe-4 py-4 w-[422px] h-[212px] flex flex-col justify-between overflow-hidden">
      <div className="absolute left-0 top-0 w-2 h-full bg-[#9CBB8F] rounded-l-lg" />
      <div>
        {withFaster && (
          <div className="inline-flex items-center gap-1 bg-[#ede9ff] text-[#8c72ff] text-[11px] font-semibold px-2 py-1 rounded mb-2">
            <Icon name="zap" size="xs" />
            2x faster to role
          </div>
        )}
        <h3 className="text-[18px] font-semibold text-[#001a32] leading-tight truncate">
          Certified Registered Nurse Anesthetist (CRNA)
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
            <Icon name="dollar-sign" size="xs" /> 300K
          </Badge>
          <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
            <Icon name="heart" size="xs" /> 80% Match
          </Badge>
          <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
            <Icon name="target" size="xs" /> 2 years
          </Badge>
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="save" size="sm" className="flex-1">
          Compare to my role
        </Button>
        <Button variant="apply" size="sm" className="flex-1">
          See role details
        </Button>
      </div>
    </div>
  );
}

function JobUpdateMatchCardBuilt() {
  return (
    <div className="relative rounded-lg border border-neutral-300 w-[1615px] overflow-hidden">
      {/* Left vertical bar in purple */}
      <div className="absolute left-0 top-0 h-full w-[9px] bg-[#8C72FF]" />
      {/* Header ribbon */}
      <div className="bg-[#e8e3ff] ps-[34px] pe-[25px] py-[12px] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-[#8c72ff]" />
          <p className="text-[#4e3aa6] text-sm font-medium">
            Smart matches curated for you based on your location input in{" "}
            <span className="font-extrabold">my preferences</span>.
          </p>
        </div>
        <Icon name="chevron-down" size="sm" />
      </div>
      {/* Content */}
      <div className="bg-white px-7 py-6">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-start gap-6">
            {/* progress circle substitute */}
            <div className="w-[66px] h-[66px] relative flex-shrink-0">
              <div className="absolute inset-0 rounded-full border-4 border-[#ede9ff]" />
              <div className="absolute inset-2 rounded-full border-4 border-[#8c72ff]/30" />
              <div className="absolute inset-[18%] rounded-full bg-white flex items-center justify-center text-[#4e3aa6] text-sm font-semibold">
                80%
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[20px] font-bold text-[#001a32] truncate">
                Registered Nurse - Neonatal Intensive Care Unit (NICU)
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
                  <Icon name="dollar-sign" size="xs" /> 160K
                </Badge>
                <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
                  <Icon name="heart" size="xs" /> 80% Match
                </Badge>
                <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
                  <Icon name="award" size="xs" /> CNML
                </Badge>
                <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
                  <Icon name="map-pin" size="xs" /> Stanford Health, Los
                  Angeles, CA
                </Badge>
              </div>
            </div>
          </div>
          {/* Right-side controls inside card */}
          <div className="flex items-center gap-3">
            <button className="h-10 px-4 rounded-full bg-[#f4f4f4] text-[#001a32] text-sm inline-flex items-center gap-2">
              <span>Need a better match?</span>
              <Icon name="chevron-down" size="sm" />
            </button>
            <Button variant="apply" size="sm">
              Apply
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function JobUpdatedSavedCardBuilt() {
  return (
    <div className="relative w-[800px] h-[171px]">
      {/* Left vertical bar in green */}
      <div className="absolute left-0 top-0 h-full w-[9px] bg-[#9CBB8F] rounded-l" />
      <div className="absolute inset-0 bg-white border border-neutral-300 rounded-[10px] p-6 ps-[30px] flex items-center gap-6">
        <div className="w-[66px] h-[66px] relative">
          <div className="absolute inset-0 rounded-full border-4 border-[#ede9ff]" />
          <div className="absolute inset-2 rounded-full border-4 border-[#8c72ff]/30" />
          <div className="absolute inset-[18%] rounded-full bg-white flex items-center justify-center text-[#4e3aa6] text-sm font-semibold">
            72%
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[20px] font-bold text-[#001a32] truncate">
            Registered Nurse - Neonatal Intensive Care Unit (NICU)
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
              <Icon name="dollar-sign" size="xs" /> 150K
            </Badge>
            <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
              <Icon name="heart" size="xs" /> 72% Match
            </Badge>
            <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
              <Icon name="award" size="xs" /> CNML
            </Badge>
            <Badge size="sm" className="bg-[#f4f4f4] text-[#4a4a4a]">
              <Icon name="map-pin" size="xs" /> Stanford Health, Los Angeles, CA
            </Badge>
          </div>
          <div className="mt-4 flex gap-3">
            <Button variant="remove" size="sm">
              Remove
            </Button>
            <Button variant="apply" size="sm">
              Apply
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UpdatedCardsPage() {
  return (
    <div className="min-h-screen bg-background-primary">
      <div className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-display-2 text-text-primary mb-2">
            Updated Cards
          </h1>
          <p className="text-body-lg text-text-secondary">
            Implementation of cards from Figma reference
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 space-y-16">
        <section>
          <h2 className="text-h3 text-text-primary mb-6">Compare Cards</h2>
          <div className="grid grid-cols-1 laptop:grid-cols-3 gap-6 items-start">
            <CompareCardBuilt />
            <AddCompareInteractive />
            {/* Preview of small cards (also appear in AddCompareInteractive when opened) */}
            <div className="rounded-xl p-1 bg-[#EBF1E9]">
              <p className="text-[12px] font-bold text-[#9CBB8F] px-2 py-1">
                Compare Role
              </p>
              <div className="relative bg-white rounded-lg p-3 border border-neutral-200">
                <div className="absolute left-0 top-0 h-full w-[6px] bg-[#9CBB8F] rounded-l" />
                <p className="text-[15px] font-semibold text-[#001a32] mb-2 leading-tight ms-3">
                  Epic Credentialed Trainer
                </p>
                <div className="flex flex-wrap gap-2 ms-3">
                  <Badge
                    size="sm"
                    className="bg-white border border-neutral-300 text-[#4a4a4a] rounded"
                  >
                    <Icon name="dollar-sign" size="xs" /> 160k/yr
                  </Badge>
                  <Badge
                    size="sm"
                    className="bg-white border border-neutral-300 text-[#4a4a4a] rounded"
                  >
                    <Icon name="heart" size="xs" /> 78% Match
                  </Badge>
                  <Badge
                    size="sm"
                    className="bg-white border border-neutral-300 text-[#4a4a4a] rounded"
                  >
                    <Icon name="target" size="xs" /> 2 years
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-h3 text-text-primary mb-6">Job Matches</h2>
          <div className="grid grid-cols-1 desktop:grid-cols-[1084px_1fr] gap-6">
            <ExpandedJobMatchCardBuilt />
            <SmallJobMatchCardBuilt />
          </div>
        </section>

        <section>
          <h2 className="text-h3 text-text-primary mb-6">Job Updates</h2>
          <div className="grid grid-cols-1 gap-6">
            <JobUpdateMatchCardBuilt />
            <JobUpdatedSavedCardBuilt />
          </div>
        </section>

        <section>
          <h2 className="text-h3 text-text-primary mb-6">Role Cards</h2>
          <div className="grid grid-cols-1 desktop:grid-cols-[1fr_1fr] gap-6 items-start">
            <ExpandedRoleCardBuilt />
            <div className="flex flex-col gap-6">
              <SmallRoleCard withFaster />
              <SmallRoleCard />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
