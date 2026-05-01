"use client";
import { ReactNode } from "react";
import { motion, Variants } from "framer-motion";
import { cn } from "@lib/utils";

interface AnimatedProps {
  children: ReactNode;
  animation?: "fadeIn" | "slideIn" | "scaleIn" | "bounce" | "pulse" | "shake";
  delay?: number;
  duration?: number;
  direction?: "up" | "down" | "left" | "right";
  className?: string;
  once?: boolean;
}

const animations: Record<string, Variants> = {
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  slideIn: {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0 },
  },
  scaleIn: {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 },
  },
  bounce: {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 20,
      },
    },
  },
  pulse: {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15,
      },
    },
  },
  shake: {
    hidden: { opacity: 0, x: -10 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10,
      },
    },
  },
};

const directions = {
  up: { y: 50 },
  down: { y: -50 },
  left: { x: 50 },
  right: { x: -50 },
};

export function Animated({
  children,
  animation = "fadeIn",
  delay = 0,
  duration = 0.5,
  direction = "up",
  className,
  once = true,
}: AnimatedProps) {
  const animationVariants = animations[animation];

  // Add direction to slide animations
  if (animation === "slideIn" && animationVariants) {
    animationVariants.hidden = {
      ...animationVariants.hidden,
      ...directions[direction],
    };
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={animationVariants}
      transition={{
        duration,
        delay,
        ease: "easeOut",
      }}
      viewport={{ once }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

// Stagger animation for lists
interface StaggerProps {
  children: ReactNode;
  staggerDelay?: number;
  className?: string;
}

export function Stagger({
  children,
  staggerDelay = 0.1,
  className,
}: StaggerProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

// Hover animations
interface HoverProps {
  children: ReactNode;
  scale?: number;
  rotate?: number;
  className?: string;
}

export function Hover({
  children,
  scale = 1.05,
  rotate = 0,
  className,
}: HoverProps) {
  return (
    <motion.div
      whileHover={{
        scale,
        rotate,
        transition: { duration: 0.2 },
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

// Loading spinner
export function LoadingSpinner({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <motion.div
      className={cn(
        "border-2 border-primary-teal border-t-transparent rounded-full",
        sizes[size as keyof typeof sizes],
        className,
      )}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    />
  );
}
