"use client";

import React from "react";
import { Logo } from "../../../../components/ui/Logo";
import "../styles/FooterSection.css";

// Decide if footer links should be shown (only in non-production mode)
const isWaitlistOnly = process.env.NEXT_PUBLIC_APP_MODE === "production";

const footerLinks = {
  about: {
    title: "ABOUT",
    links: ["Placeholder", "Placeholder", "Placeholder"],
  },
  clinicians: {
    title: "CLINICIANS",
    links: ["Placeholder", "Placeholder", "Placeholder"],
  },
  hospitals: {
    title: "HOSPITALS",
    links: ["Placeholder", "Placeholder", "Placeholder"],
  },
  company: {
    title: "COMPANY",
    links: ["Terms of Service", "Privacy Policy", "EULA"],
  },
};

export default function FooterSection() {
  return (
    <footer className="footer-section">
      <div className="footer-content">
        {/* Logo and Tagline */}
        <div className="footer-brand">
          <div className="footer-logo">
            <Logo variant="dark" size={48} />
            <img
              src="/SVG_WHITE.svg"
              alt="Talentix"
              style={{ height: 40, marginTop: -4 }}
            />
          </div>
          <p className="footer-tagline">
            Reshaping healthcare mobility
            <br />
            at every move you make.
          </p>
        </div>

        {/* Footer Links (hide in production) */}
        {!isWaitlistOnly && (
          <div className="footer-links">
            {Object.values(footerLinks).map((section, index) => (
              <div key={index} className="footer-column">
                <h3 className="footer-column-title">{section.title}</h3>
                <ul className="footer-column-links">
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a href="#">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <div className="social-icons">
          <a
            href="https://www.linkedin.com/company/heypivotor"
            aria-label="LinkedIn"
            className="social-icon"
          >
            <img src="/linkedin.png" alt="LinkedIn" />
          </a>
          <a
            href="https://www.instagram.com/heypivotor"
            aria-label="Instagram"
            className="social-icon"
          >
            <img src="/instagram.png" alt="Instagram" />
          </a>
          <a
            href="https://www.facebook.com/heypivotor"
            aria-label="Facebook"
            className="social-icon"
          >
            <img src="/facebook.png" alt="Facebook" />
          </a>
          <a
            href="https://x.com/heypivotor"
            aria-label="X (Twitter)"
            className="social-icon"
          >
            <img src="/X.png" alt="X" />
          </a>
        </div>

        <p className="copyright">© 2026 Talentix Inc. All Rights Reserved</p>
      </div>
    </footer>
  );
}
