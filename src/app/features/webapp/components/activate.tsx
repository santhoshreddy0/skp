"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Button from "../../../../components/ui/Button";
import { Icon } from "../../../../components/ui/Icon";
import { CareerPathwaysIcon } from "../../../../components/ui/NavIcons";
import ConfettiComponent from "./Confetti";

interface ActivatePathwayProps {
  isOpen: boolean;
  onClose: () => void;
  onActivate?: () => void;
}

const ActivatePathway: React.FC<ActivatePathwayProps> = ({
  isOpen,
  onClose,
  onActivate,
}) => {
  const [isActivated, setIsActivated] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [modalDimensions, setModalDimensions] = useState({
    width: 960,
    height: 480,
  });

  const handleActivatePathway = () => {
    setIsActivated(true);
    setShowConfetti(true);
    // Don't call onActivate here - wait for "Keep Applying"
  };

  const handleKeepApplying = () => {
    onActivate?.();
    onClose();
  };

  useEffect(() => {
    const updateDimensions = () => {
      const isDesktop = window.innerWidth >= 1920; // desktop breakpoint (design tokens)
      setModalDimensions({
        width: isDesktop ? 1280 : 960,
        height: isDesktop ? 640 : 480,
      });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative w-[960px] h-[480px] 2k:w-[1280px] 2k:h-[640px] bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Confetti Component - Full screen overlay */}
        {showConfetti && (
          <div className="absolute inset-0 z-[100] pointer-events-none overflow-hidden rounded-3xl">
            <ConfettiComponent
              isActive={showConfetti}
              onComplete={() => setShowConfetti(false)}
              width={modalDimensions.width || 960}
              height={modalDimensions.height || 480}
            />
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-9 right-9 2k:top-12 2k:right-12 z-10 w-6 h-6 2k:w-8 2k:h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Close"
        >
          <Icon name="x" size="sm" />
        </button>

        {/* Header Section */}
        <div className="absolute top-9 left-9 2k:top-12 2k:left-12 w-[698px] 2k:w-[1080px]">
          <div className="flex flex-col">
            {/* Icon */}
            <div
              className="w-9 h-9 2k:w-16 2k:h-16 rounded-[18px] 2k:rounded-[32px] flex items-center justify-center mb-2 2k:mb-3"
              style={{
                backgroundColor: "rgba(207, 249, 245, 0.31)",
              }}
            >
              <CareerPathwaysIcon className="w-[21px] h-4 2k:w-[31px] 2k:h-[23px] text-background-brand" />
            </div>

            {/* Title */}
            <h2
              className="font-semibold text-text-primary mb-2 2k:mb-3"
              style={{
                fontFamily: "Lexend, sans-serif",
                fontSize: "24px",
              }}
            >
              <span className="2k:hidden">
                {isActivated
                  ? "🎉 Congrats! Your path has been activated!"
                  : "Looks like you haven't activated a path yet"}
              </span>
              <span className="hidden 2k:inline" style={{ fontSize: "32px" }}>
                {isActivated
                  ? "🎉 Congrats! Your path has been activated!"
                  : "Looks like you haven't activated a path yet"}
              </span>
            </h2>

            {/* Description */}
            <p
              className="text-[#6e6e6e] leading-relaxed mb-6 2k:mb-6 whitespace-nowrap"
              style={{
                fontFamily: "Be Vietnam Pro, sans-serif",
                fontSize: "12px",
              }}
            >
              <span className="2k:hidden">
                {isActivated
                  ? "You're now able to apply to jobs, and based on your path, we have recommended some of the best matching job roles for you!"
                  : "Suggestions and improvements are made based on your profile and preferences."}
              </span>
              <span className="hidden 2k:inline" style={{ fontSize: "14px" }}>
                {isActivated
                  ? "You're now able to apply to jobs, and based on your path, we have recommended some of the best matching job roles for you!"
                  : "Suggestions and improvements are made based on your profile and preferences."}
              </span>
            </p>
          </div>
        </div>

        {/* Pathway Visualization - Centered */}
        {/* Laptop: 24px below description (36 + 36 + 8 + 30 + 8 + 17 + 24 = 159, plus 24px spacing = 183px), centered */}
        {/* Desktop: 24px from description (48 + 48 + 12 + 40 + 12 + 17 + 24 = 201, plus 24px spacing = 225px), then 24px to progress bar */}
        <div className="absolute left-1/2 top-[163px] -translate-x-1/2 w-[377px] h-[200px] 2k:left-[400px] 2k:top-[225px] 2k:w-[500px] 2k:h-[265px] 2k:translate-x-0">
          <img
            src="/Activation_Role.svg"
            alt="Career pathway visualization"
            className="w-full h-full object-contain"
          />
        </div>

        {/* Footer Section - Progress Bar with Current/Target Roles */}
        {/* Laptop: Lowered position with more edge padding */}
        {/* Desktop: Lowered position, 100px from edges */}
        <div className="absolute bottom-[51px] left-18 right-18 2k:top-[530px] 2k:left-[100px] 2k:right-[100px]">
          {/* Top Row - All elements on same line */}
          <div className="flex items-center justify-between">
            {/* Left Side - Profile Image and Current Role */}
            {/* Laptop: 18px spacing (scaled), Desktop: 24px spacing */}
            <div
              className="flex items-center flex-shrink-0 2k:gap-6"
              style={{ gap: "18px" }}
            >
              {/* Profile Image with white border and shadow */}
              <div
                className="relative w-12 h-12 2k:w-[60px] 2k:h-[60px] rounded-full overflow-hidden"
                style={{
                  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.15)",
                  border: "2px solid white",
                }}
              >
                <img
                  src="/activated_avatar.svg"
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Current Role Text and Icon with Role Name stacked vertically */}
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 2k:gap-2">
                  <Icon name="briefcase" size="xs" className="text-[#6e6e6e]" />
                  <p
                    className="font-medium text-[#6e6e6e]"
                    style={{
                      fontFamily: "Be Vietnam Pro, sans-serif",
                      fontSize: "12px",
                    }}
                  >
                    Current Role
                  </p>
                </div>
                {/* Role Name - 8px below label, centered, 175px width */}
                <p
                  className="text-text-primary text-center"
                  style={{
                    fontFamily: "Be Vietnam Pro, sans-serif",
                    fontSize: "14px",
                    fontWeight: 500,
                    marginTop: "8px",
                    width: "175px",
                  }}
                >
                  Pediatric Registered
                  <br />
                  Nurse
                </p>
              </div>
            </div>

            {/* Progress Bar - Laptop: 18px from current role (scaled), Desktop: 24px from current role and target role */}
            <div
              className="flex items-center justify-center 2k:mx-6"
              style={{ marginLeft: "18px", marginRight: "18px" }}
            >
              <div className="relative w-[345px] 2k:w-[476px] h-[10.5px] 2k:h-[14px]">
                {/* Background bar - inactive state */}
                <div
                  className={`absolute top-[3.26px] 2k:top-1 left-[2px] 2k:left-0 w-full h-[4px] 2k:h-[6px] rounded-full transition-colors duration-300 ${isActivated ? "bg-[#c8f9f4]" : "bg-[rgba(236,236,236,0.9)]"}`}
                />

                {/* Highlighted bar overlay - shows when activated */}
                {isActivated && (
                  <motion.div
                    className="absolute top-[3.26px] 2k:top-1 left-[2px] 2k:left-0 h-[4px] 2k:h-[6px] rounded-full bg-background-brand"
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                )}

                {/* Start circle */}
                <div className="absolute top-0 left-0 w-[10.5px] h-[10.5px] 2k:w-[14px] 2k:h-[14px] z-10">
                  <div className="w-full h-full bg-background-brand rounded-full" />
                </div>
                <div className="absolute top-[2.25px] left-[2.26px] 2k:top-[3px] 2k:left-[3px] w-[6px] h-[6px] 2k:w-[8px] 2k:h-[8px] z-10">
                  <div className="w-full h-full bg-white rounded-full" />
                </div>

                {/* End circle */}
                <div className="absolute top-0 right-0 w-[10.5px] h-[10.5px] 2k:w-[14px] 2k:h-[14px] z-10">
                  <div className="w-full h-full bg-background-brand rounded-full" />
                </div>
                <div className="absolute top-[2.25px] right-[2.26px] 2k:top-[3px] 2k:right-[3px] w-[6px] h-[6px] 2k:w-[8px] 2k:h-[8px] z-10">
                  <div className="w-full h-full bg-white rounded-full" />
                </div>
              </div>
            </div>

            {/* Right Side - Target Role and Activate Button */}
            {/* Laptop: 36px spacing (scaled), Desktop: 48px spacing */}
            <div
              className="flex items-center flex-shrink-0 2k:gap-12"
              style={{ gap: "36px" }}
            >
              {/* Target Role Text and Icon with Role Name stacked vertically */}
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 2k:gap-2">
                  <Icon name="target" size="xs" className="text-[#6e6e6e]" />
                  <p
                    className="font-medium text-[#6e6e6e]"
                    style={{
                      fontFamily: "Be Vietnam Pro, sans-serif",
                      fontSize: "12px",
                    }}
                  >
                    Target Role
                  </p>
                </div>
                {/* Role Name - 8px below label, centered, 175px width */}
                <p
                  className={`transition-colors duration-300 text-center ${isActivated ? "text-[#60bbb2]" : "text-text-tertiary"}`}
                  style={{
                    fontFamily: "Be Vietnam Pro, sans-serif",
                    fontSize: "14px",
                    fontWeight: 500,
                    marginTop: "8px",
                    width: "175px",
                  }}
                >
                  Psychiatric Nurse Practitioner
                </p>
              </div>

              {/* Activate Button - 48px from target role, spacing maintained to end of modal */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Button
                  variant={isActivated ? "apply" : "active-now"}
                  onClick={
                    isActivated ? handleKeepApplying : handleActivatePathway
                  }
                  className="px-6 py-2 h-9 2k:px-9 2k:h-10 text-[12px] 2k:text-sm rounded-[21.26px] 2k:rounded-[24px] transition-all duration-300 hover:shadow-lg whitespace-nowrap"
                  style={{
                    fontFamily: "Lexend, sans-serif",
                    minWidth: "130px",
                  }}
                >
                  {isActivated ? "Keep Applying" : "Activate Now"}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ActivatePathway;
