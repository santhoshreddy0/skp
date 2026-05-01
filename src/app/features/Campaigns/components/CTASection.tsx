"use client";

import React, { useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useWaitlist } from "../../webapp/components/waitlistModal";
import "../styles/CTASection.css";

interface CTASectionProps {
  routePath?: string;
  enableModal?: boolean; // Explicitly control whether to use modal (mobile) or routing (desktop)
}

export default function CTASection({
  routePath = "/career-unauth",
  enableModal = false,
}: CTASectionProps) {
  const router = useRouter();
  const waitlistContext = useWaitlist(); // Always call hook unconditionally

  const shouldUseModal = enableModal && waitlistContext !== null;

  const handleExploreCareerPaths = useCallback(() => {
    if (shouldUseModal && waitlistContext) {
      waitlistContext.open({ source: "waitlist-campaign-mobile-cta" });
    } else {
      router.push(routePath);
    }
  }, [router, routePath, shouldUseModal, waitlistContext]);

  return (
    <motion.div
      className="cta-section"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: false, amount: 0.3 }}
    >
      {/* Main Content */}
      <div className="cta-content">
        <h2 className="cta-title">
          <span className="career-mobility-line">
            Career mobility
            <img
              src="/start-journey-decoration.png"
              alt=""
              className="start-journey-decoration"
            />
          </span>
          <br />
          <span className="no-wrap-laptop">has never been this easy.</span>
        </h2>

        <p className="cta-description">
          <span className="cta-desc-flow">
            Pivotor AI empowers you to navigate career growth with clarity and
            confidence.
          </span>
          <span className="cta-desc-balanced">
            Pivotor AI empowers you to
            <br />
            navigate career growth
            <br />
            with clarity and confidence.
          </span>
        </p>

        <button className="cta-button" onClick={handleExploreCareerPaths}>
          Explore Career Path
        </button>
      </div>
    </motion.div>
  );
}
