"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Logo } from "../ui/Logo";
import { DeviceType } from "@lib/deviceDetection";
import "./StickyHeader.css";

interface StickyHeaderProps {
  hideLogin?: boolean;
  ctaText?: string;
  ctaRoute?: string;
  ctaOnClick?: () => void;
  deviceType?: DeviceType;
}

export default function StickyHeader({
  hideLogin = false,
  ctaText = "Sign Up",
  ctaRoute = "/auth?mode=signup",
  ctaOnClick,
  deviceType = "desktop",
}: StickyHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Add scrolled class when user scrolls down more than 200px
      if (window.scrollY > 200) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    // Add scroll event listener
    window.addEventListener("scroll", handleScroll);

    // Cleanup listener on unmount
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const isMobile = deviceType === "mobile";

  return (
    <header
      className={`sticky-header ${isScrolled ? "scrolled" : ""} ${
        isMobile ? "mobile" : ""
      }`}
    >
      <div className="sticky-header-container">
        {/* Logo on the left */}
        <div className="flex items-center">
          <Logo
            variant={isScrolled ? "light" : "dark"}
            width={isMobile ? 32 : 37}
            height={isMobile ? 32 : 37}
          />
          {isScrolled && (
            <img
              src="/SVG_NAVY.svg"
              alt="Talentix"
              style={{
                width: isMobile ? 90 : 111,
                height: isMobile ? 23 : 28,
                marginLeft: isMobile ? 6 : 8.5,
                marginTop: isMobile ? -2 : -4,
              }}
            />
          )}
        </div>

        {/* Navigation items - 60px gap from logo and between items */}
        {/* <nav className="sticky-header-nav">
          <button className="nav-text font-medium transition-colors">
            Product
          </button>
          <button className="nav-text font-medium transition-colors">
            Platform
          </button>
        </nav> */}

        {/* CTA buttons on the right - 60px gap between items */}
        <div className="sticky-header-actions">
          {!hideLogin && (
            <Link
              href="/auth?mode=login"
              className="nav-text font-medium transition-colors"
            >
              Login
            </Link>
          )}
          {ctaOnClick ? (
            <button
              onClick={ctaOnClick}
              className="font-medium transition-all duration-200 hover:scale-105"
              style={{
                background: "#46E9D9",
                borderRadius: "60px",
                border: "none",
                color: "#001A32",
                paddingLeft: isMobile ? "24px" : "60px",
                paddingRight: isMobile ? "24px" : "60px",
                paddingTop: isMobile ? "10px" : "14px",
                paddingBottom: isMobile ? "10px" : "14px",
                fontSize: isMobile ? "16px" : "20px",
              }}
            >
              {ctaText}
            </button>
          ) : (
            <Link href={ctaRoute}>
              <button
                className="font-medium transition-all duration-200 hover:scale-105"
                style={{
                  background: "#46E9D9",
                  borderRadius: "60px",
                  border: "none",
                  color: "#001A32",
                  paddingLeft: isMobile ? "24px" : "60px",
                  paddingRight: isMobile ? "24px" : "60px",
                  paddingTop: isMobile ? "10px" : "14px",
                  paddingBottom: isMobile ? "10px" : "14px",
                  fontSize: isMobile ? "16px" : "20px",
                }}
              >
                {ctaText}
              </button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
