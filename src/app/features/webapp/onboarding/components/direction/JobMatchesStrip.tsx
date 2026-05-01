"use client";

import type { DirectionMockJob } from "../../constants/direction-mock-jobs";

export interface JobMatchesStripProps {
  jobs: DirectionMockJob[];
}

export function JobMatchesStrip({ jobs }: JobMatchesStripProps) {
  return (
    <div className="onboarding-job-strip">
      {jobs.map((job) => (
        <article key={job.id} className="onboarding-job-card">
          <div
            className={
              job.variant === "purple"
                ? "onboarding-job-card__rail--purple"
                : "onboarding-job-card__rail--green"
            }
            aria-hidden
          />
          <div className="onboarding-job-card__inner">
            <div
              className={
                job.variant === "purple"
                  ? "onboarding-job-card__banner--purple"
                  : "onboarding-job-card__banner--green"
              }
            >
              <span
                className={
                  job.variant === "purple"
                    ? "onboarding-job-card__banner-text--purple"
                    : "onboarding-job-card__banner-text--green"
                }
              >
                Best Match
              </span>
            </div>
            <div className="onboarding-job-card__body">
              <div className="onboarding-job-card__row">
                <div className="onboarding-job-card__logo" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="onboarding-job-card__title">{job.title}</p>
                  <div className="onboarding-job-card__meta">
                    <span>{job.employer}</span>
                    <span aria-hidden> · </span>
                    <span>{job.applicantsLabel}</span>
                  </div>
                </div>
              </div>
              <div className="onboarding-job-card__divider" />
              <div className="onboarding-job-card__footer">
                <div>
                  <p className="onboarding-job-card__salary">{job.salary}</p>
                  <p className="onboarding-job-card__posted">
                    {job.postedLabel}
                  </p>
                </div>
                <button type="button" className="onboarding-job-card__save">
                  Save
                </button>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
