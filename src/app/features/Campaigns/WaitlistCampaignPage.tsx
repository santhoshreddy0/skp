"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import CareerPathPanel from "./components/CareerPathPanel";
import ToggleBar from "./components/ToggleBar";
import RealJourneysSection from "./components/RealJourneysSection";
import ShortestPathSection from "./components/ShortestPathSection";
import MatchHiringSection from "./components/MatchHiringSection";
import CareerPathwaysSection from "./components/CareerPathwaysSection";
import PrebuiltJourneysSection from "./components/PrebuiltJourneysSection";
import JourneyMapping from "./components/JourneyMapping";
import ExpertJourneysSection from "./components/ExpertJourneysSection";
import CTASection from "./components/CTASection";
import FooterSection from "./components/FooterSection";
import StickyHeader from "../../../components/layout/StickyHeader";
import { CHIP_TO_PATH_TYPE } from "./constants/pathMapping";
import CookieBanner from "../../../components/ui/CookieBanner";
import { DeviceType } from "@lib/deviceDetection";
import "./styles/campaign.css";

const chips = [
  "Physician Assistant",
  "Aesthetic Nurse",
  "Nurse Practitioner",
  "ICU RN",
  "RN",
  "Staff RN",
];

// Mapping chip names to role IDs for backend
const chipToRoleId: Record<string, string> = {
  "Physician Assistant": "physician-assistant",
  "Aesthetic Nurse": "aesthetic-nurse",
  "Nurse Practitioner": "nurse-practitioner",
  "ICU RN": "icu-rn",
  RN: "registered-nurse",
  "Staff RN": "staff-rn",
};

interface WaitlistCampaignPageProps {
  deviceType?: DeviceType;
}

export default function WaitlistCampaignPage({
  deviceType = "desktop",
}: WaitlistCampaignPageProps) {
  const router = useRouter();
  const [selectedChip, setSelectedChip] = useState<string>(chips[0] || "");
  const [promptValue, setPromptValue] = useState<string>("");
  const [selectedPage, setSelectedPage] = useState<"hire" | "get-hired">(
    "get-hired",
  );

  useEffect(() => {
    // Initialize from localStorage on mount
    const storedChip = localStorage.getItem("selectedChip");
    const storedPrompt = localStorage.getItem("promptValue");

    if (storedChip && chips.includes(storedChip)) {
      setSelectedChip(storedChip);
    }
    if (storedPrompt) {
      setPromptValue(storedPrompt);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("selectedChip", selectedChip);
  }, [selectedChip]);

  useEffect(() => {
    localStorage.setItem("promptValue", promptValue);
  }, [promptValue]);

  const handleSelectChip = useCallback((chip: string) => {
    setSelectedChip(chip);
  }, []);

  const handlePromptSubmit = useCallback(() => {
    // Route to waitlist-career page with role ID and pathType
    const roleId = chipToRoleId[selectedChip] || "registered-nurse";
    const pathType = CHIP_TO_PATH_TYPE[selectedChip] || "vertical";
    router.push(`/waitlist-career?roleId=${roleId}&pathType=${pathType}`);
  }, [selectedChip, router]);

  const handleExploreCareerPaths = useCallback(() => {
    const roleId = chipToRoleId[selectedChip] || "registered-nurse";
    const pathType = CHIP_TO_PATH_TYPE[selectedChip] || "vertical";
    router.push(`/waitlist-career?roleId=${roleId}&pathType=${pathType}`);
  }, [selectedChip, router]);

  const handleToggleChange = useCallback((option: "hire" | "get-hired") => {
    setSelectedPage(option);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Static cards that don't change based on selected chip
  const staticInfoCards = [
    {
      title: "Career Growth Opportunities",
      description:
        "Discover pathways for professional advancement in healthcare.",
      image: "https://picsum.photos/400/300?random=1",
    },
    {
      title: "Specialized Certifications",
      description:
        "Boost your career with specialized healthcare certifications.",
      image: "https://picsum.photos/400/300?random=2",
    },
    {
      title: "Flexible Work Options",
      description: "Explore flexible work arrangements in healthcare settings.",
      image: "https://picsum.photos/400/300?random=3",
    },
  ];

  return (
    <div className="campaign-page-wrapper">
      {/* Top background image section */}
      <div className="campaign-top-background">
        <img
          src="/Topography.svg"
          alt="Topography pattern"
          className="campaign-top-background-image"
        />
      </div>

      <StickyHeader
        hideLogin
        ctaText="Explore"
        ctaRoute={`/waitlist-career?roleId=${chipToRoleId[selectedChip] || "registered-nurse"}&pathType=${CHIP_TO_PATH_TYPE[selectedChip] || "vertical"}`}
      />

      {/* Toggle Bar */}
      <ToggleBar defaultOption="get-hired" onToggle={handleToggleChange} />

      <div
        className="campaign-content-area"
        style={{ paddingTop: "0px", position: "relative" }}
      >
        {/* Conditional rendering based on selected page */}
        {selectedPage === "get-hired" ? (
          <>
            {/* Get Hired page header */}
            <motion.div
              className="campaign-header"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h1 className="text-h1" style={{ marginBottom: "24px" }}>
                Personalized career
                <br />
                mobility for clinicians
              </h1>
              <p className="text-subtitle-3 mb-4">
                Your future in healthcare, reimagined today.
              </p>
              <button
                className="flex items-center font-medium transition-all duration-200 hover:scale-105"
                style={{
                  background: "#46E9D9",
                  borderRadius: "60px",
                  border: "none",
                  color: "#001A32",
                  marginTop: "40px",
                  paddingLeft: "60px",
                  paddingRight: "60px",
                  paddingTop: "14px",
                  paddingBottom: "14px",
                  fontSize: "20px",
                  fontWeight: "400",
                  cursor: "pointer",
                }}
                onClick={handleExploreCareerPaths}
              >
                Explore Career Path
              </button>
            </motion.div>

            {/* CareerPathPanel */}
            <CareerPathPanel
              key={selectedPage}
              selectedChip={selectedChip}
              chips={chips}
              promptValue={promptValue}
              onSelectChip={handleSelectChip}
              onPromptChange={setPromptValue}
              onPromptSubmit={handlePromptSubmit}
            />

            {/* Real Journeys Section */}
            <RealJourneysSection />

            {/* Shortest Path Section */}
            <ShortestPathSection />

            {/* Match Hiring Managers Section */}
            <MatchHiringSection />

            {/* Career Pathways Imagination Section */}
            <CareerPathwaysSection />

            {/* Pre-built Journeys Section */}
            <PrebuiltJourneysSection
              routePath={`/waitlist-career?roleId=${chipToRoleId[selectedChip] || "registered-nurse"}&pathType=${CHIP_TO_PATH_TYPE[selectedChip] || "vertical"}`}
              enableModal={false}
              deviceType={deviceType}
            />

            {/* Journey Mapping Section */}
            <JourneyMapping />

            {/* Expert Journeys Section */}
            <ExpertJourneysSection />

            {/* CTA + Footer Section with Background */}
            <div className="cta-footer-wrapper">
              <CTASection
                routePath={`/waitlist-career?roleId=${chipToRoleId[selectedChip] || "registered-nurse"}&pathType=${CHIP_TO_PATH_TYPE[selectedChip] || "vertical"}`}
                enableModal={false}
              />
              <FooterSection />
            </div>

            {/* <motion.div
              className="info-cards-section mt-16"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, staggerChildren: 0.2 }}
              viewport={{ once: false, amount: 0.3 }}
            >
              {staticInfoCards.map((card, index) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  viewport={{ once: false, amount: 0.3 }}
                >
                  <InfoCard
                    title={card.title}
                    description={card.description}
                    image={card.image}
                    reverse={index === 1}
                    ctaText="Learn More"
                    delay={index}
                  />
                </motion.div>
              ))}
            </motion.div> */}
          </>
        ) : (
          /* Hire page - placeholder for future design */
          <div className="hire-page-content">
            <motion.div
              className="campaign-header"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h1 className="text-h1 text-color-text-inverse mb-2">
                Hire Page
              </h1>
              <p className="text-body-lg text-color-text-inverse opacity-80 mb-4">
                Content coming soon...
              </p>
            </motion.div>
          </div>
        )}
      </div>

      {/* Cookie Banner - Fixed to bottom of screen */}
      <CookieBanner />
    </div>
  );
}
