"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Button from "../../../components/ui/Button";
import { Icon } from "../../../components/ui/Icon";
import ActivatePathway from "../../features/webapp/components/activate";
import { videoResumeHubPath } from "../../features/webapp/onboarding/config/talent-onboarding-mode";

const ComponentsDemo: React.FC = () => {
  const router = useRouter();
  const [showActivatePopup, setShowActivatePopup] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-[#001A32] mb-4"
          >
            Component Showcase
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto"
          >
            Interactive components built from Figma designs with smooth
            animations and modern UX patterns
          </motion.p>
        </div>

        {/* Component Cards */}
        <div className="grid laptop:grid-cols-2 gap-8 mb-12">
          {/* Activate Pathway Component */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            <div className="h-48 bg-gradient-to-br from-[#46E9D9] to-[#8C72FF] flex items-center justify-center">
              <div className="text-center text-white">
                <Icon name="target" size="xl" className="mx-auto mb-4" />
                <h3 className="text-xl font-semibold">
                  Activate Pathway Popup
                </h3>
                <p className="text-sm opacity-90">
                  Career pathway activation with confetti
                </p>
              </div>
            </div>
            <div className="p-6">
              <h4 className="text-lg font-semibold text-[#001A32] mb-3">
                Features
              </h4>
              <ul className="space-y-2 text-sm text-gray-600 mb-6">
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Interactive pathway visualization
                </li>
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Confetti animation on activation
                </li>
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Role cards with salary & match info
                </li>
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Smooth hover animations
                </li>
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Built with React components (no Figma images)
                </li>
              </ul>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  onClick={() => setShowActivatePopup(true)}
                  className="w-full"
                >
                  <Icon name="play" size="sm" className="mr-2" />
                  View Component
                </Button>
              </motion.div>
            </div>
          </motion.div>

          {/* Video Resume Component */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            <div className="h-48 bg-gradient-to-br from-[#8C72FF] to-[#46E9D9] flex items-center justify-center">
              <div className="text-center text-white">
                <Icon name="video" size="xl" className="mx-auto mb-4" />
                <h3 className="text-xl font-semibold">
                  Video Resume Assistant
                </h3>
                <p className="text-sm opacity-90">
                  Multimodal AI resume builder
                </p>
              </div>
            </div>
            <div className="p-6">
              <h4 className="text-lg font-semibold text-[#001A32] mb-3">
                Features
              </h4>
              <ul className="space-y-2 text-sm text-gray-600 mb-6">
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Three-stage flow: Selection → Recording → Confirmation
                </li>
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Video, audio & text input modes
                </li>
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Real-time AI chat interface
                </li>
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Recording controls & timer
                </li>
                <li className="flex items-center">
                  <Icon
                    name="check"
                    size="sm"
                    className="text-green-500 mr-2"
                  />
                  Built with React components (no Figma images)
                </li>
              </ul>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  onClick={() =>
                    router.push(`${videoResumeHubPath}?openScreening=1`)
                  }
                  className="w-full"
                >
                  <Icon name="play" size="sm" className="mr-2" />
                  Open screening (app)
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Technical Details */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-lg p-8"
        >
          <h3 className="text-2xl font-semibold text-[#001A32] mb-6">
            Technical Implementation
          </h3>
          <div className="grid laptop:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#46E9D9] rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="code" size="lg" className="text-white" />
              </div>
              <h4 className="font-semibold text-[#001A32] mb-2">TypeScript</h4>
              <p className="text-sm text-gray-600">
                Full type safety with proper interfaces and component props
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#8C72FF] rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="zap" size="lg" className="text-white" />
              </div>
              <h4 className="font-semibold text-[#001A32] mb-2">
                Framer Motion
              </h4>
              <p className="text-sm text-gray-600">
                Smooth animations, transitions, and interactive effects
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#FF6B6B] rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="palette" size="lg" className="text-white" />
              </div>
              <h4 className="font-semibold text-[#001A32] mb-2">
                Design System
              </h4>
              <p className="text-sm text-gray-600">
                Consistent styling with Tailwind CSS and component library
              </p>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <div className="flex gap-4 justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={() => {
                  setShowActivatePopup(true);
                  window.setTimeout(() => {
                    router.push(`${videoResumeHubPath}?openScreening=1`);
                  }, 1000);
                }}
                className="px-8 py-3"
              >
                <Icon name="play" size="sm" className="mr-2" />
                Activate + open screening
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                onClick={() => window.open("https://figma.com", "_blank")}
                className="px-8 py-3"
              >
                <Icon name="external-link" size="sm" className="mr-2" />
                View Figma Design
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Component Modals */}
      <ActivatePathway
        isOpen={showActivatePopup}
        onClose={() => setShowActivatePopup(false)}
      />
    </div>
  );
};

export default ComponentsDemo;
