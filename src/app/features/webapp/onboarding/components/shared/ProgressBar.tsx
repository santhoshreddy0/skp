"use client";

import { ArrowLeft } from "lucide-react";
import type { ProgressHeaderVariant } from "../../types";
import { stepLabelText } from "../../constants/steps";
import { PivotorLogo } from "./PivotorLogo";
import "../../styles/onboarding-progress-header.css";

export interface OnboardingProgressMeta {
  stepNumber: number;
  label: string;
  totalSegments: number;
  activeSegmentIndex: number;
}

export interface ProgressBarProps {
  variant: ProgressHeaderVariant;
  progressMeta: OnboardingProgressMeta;
  onBack?: () => void;
  showBack: boolean;
  showSkipQuestion?: boolean;
  onSkipQuestion?: () => void;
  mobileHeaderLayout?: boolean;
}

export function ProgressBar({
  variant,
  progressMeta,
  onBack,
  showBack,
  showSkipQuestion = false,
  onSkipQuestion,
  mobileHeaderLayout = false,
}: ProgressBarProps) {
  const { stepNumber, label, totalSegments, activeSegmentIndex } = progressMeta;
  const segments = Array.from({ length: totalSegments }, (_, i) => i);

  if (variant === "logo_only") {
    return (
      <header className="onboarding-progress-header">
        <div className="onboarding-progress-header__logo-row">
          <PivotorLogo />
        </div>
      </header>
    );
  }

  const stepBlock = (
    <>
      <p className="onboarding-progress-header__step-label">
        {stepLabelText(stepNumber, totalSegments, label)}
      </p>
      <div className="onboarding-progress-header__segments-wrap">
        <div className="onboarding-progress-header__segments">
          {segments.map((i) => (
            <span
              key={i}
              className={
                i <= activeSegmentIndex
                  ? "onboarding-progress-header__segment onboarding-progress-header__segment--active"
                  : "onboarding-progress-header__segment onboarding-progress-header__segment--inactive"
              }
              aria-hidden
            />
          ))}
        </div>
      </div>
    </>
  );

  const backBtn =
    showBack && onBack ? (
      <button
        type="button"
        onClick={onBack}
        className="onboarding-progress-header__back-btn"
        aria-label="Back"
      >
        <ArrowLeft className="h-6 w-6 shrink-0" aria-hidden />
        <span className="onboarding-progress-header__back-text">Back</span>
      </button>
    ) : null;

  if (mobileHeaderLayout) {
    return (
      <header className="onboarding-progress-header onboarding-progress-header--with-step onboarding-progress-header--mobile-figma">
        <div className="onboarding-progress-header__mobile-top">
          <div className="onboarding-progress-header__back">{backBtn}</div>
          <div className="onboarding-progress-header__logo-row">
            <PivotorLogo />
          </div>
          {showSkipQuestion && onSkipQuestion ? (
            <div className="onboarding-progress-header__skip onboarding-progress-header__skip--mobile-corner">
              <button
                type="button"
                onClick={onSkipQuestion}
                className="onboarding-progress-header__skip-btn"
              >
                Skip question
              </button>
            </div>
          ) : null}
        </div>
        <div className="onboarding-progress-header__center onboarding-progress-header__center--stacked">
          {stepBlock}
        </div>
      </header>
    );
  }

  return (
    <header className="onboarding-progress-header onboarding-progress-header--with-step">
      <div className="onboarding-progress-header__logo-row">
        <PivotorLogo />
      </div>

      <div className="onboarding-progress-header__nav-row">
        <div className="onboarding-progress-header__back">{backBtn}</div>
        <div className="onboarding-progress-header__center">{stepBlock}</div>
        <div className="onboarding-progress-header__skip">
          {showSkipQuestion && onSkipQuestion ? (
            <button
              type="button"
              onClick={onSkipQuestion}
              className="onboarding-progress-header__skip-btn"
            >
              Skip question
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
