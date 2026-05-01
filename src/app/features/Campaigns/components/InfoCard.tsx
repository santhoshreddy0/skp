"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

interface InfoCardProps {
  title: string;
  description: string;
  image: string;
  reverse?: boolean;
  ctaText?: string;
  onCtaClick?: () => void;
  delay?: number;
}

export default function InfoCard({
  title,
  description,
  image,
  reverse = false,
  ctaText = "Learn More",
  onCtaClick,
  delay = 0,
}: InfoCardProps) {
  return (
    <motion.div
      className="flex items-center gap-8"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6, ease: "easeOut" }}
      style={{
        padding: "var(--spacing-12, 48px)",
        background: "var(--color-background-default)",
        opacity: 0.95,
        backdropFilter: "blur(20px)",
        borderRadius: "var(--radius-3xl, 32px)",
        boxShadow: "var(--shadow-xl, 0 20px 25px -5px rgba(0, 0, 0, 0.1))",
        border: "1px solid var(--color-border-subtle)",
        marginBottom: "var(--spacing-6, 24px)",
        minHeight: "400px",
        flexDirection: reverse ? "row-reverse" : "row",
      }}
    >
      <div className="flex-shrink-0" style={{ width: "350px" }}>
        <Image
          src={image}
          alt={title}
          width={350}
          height={250}
          className="rounded-3xl object-cover w-full h-64"
        />
      </div>
      <div className="flex-1">
        <h3 className="text-h5 text-color-text-inverse mb-4">{title}</h3>
        <p className="text-body text-color-text-inverse mb-6">{description}</p>
        {onCtaClick && (
          <button
            onClick={onCtaClick}
            className="px-6 py-3 bg-color-primary-teal text-color-text-inverse rounded-lg font-medium hover:bg-color-primary-fill-cta-hover transition-colors"
          >
            {ctaText}
          </button>
        )}
      </div>
    </motion.div>
  );
}
