"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const STAGGER_CONTAINER: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const STAGGER_ITEM: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: EDITORIAL_EASE,
    },
  },
};

interface RevealSectionProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly delay?: number;
}

export function RevealSection({
  children,
  className,
  delay = 0,
}: RevealSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.5, ease: EDITORIAL_EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerContainerProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly as?: "div" | "ol";
}

export function StaggerContainer({
  children,
  className,
  as = "div",
}: StaggerContainerProps) {
  const Component = as === "ol" ? motion.ol : motion.div;

  return (
    <Component
      variants={STAGGER_CONTAINER}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      className={className}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly as?: "div" | "li";
}) {
  const Component = as === "li" ? motion.li : motion.div;

  return (
    <Component variants={STAGGER_ITEM} className={className}>
      {children}
    </Component>
  );
}
