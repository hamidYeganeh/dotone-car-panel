"use client";

import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { motionTransition } from "../lib/motion";
import { motion } from "motion/react";
import type { ComponentProps } from "react";

export function PressButton(props: ComponentProps<typeof motion.button>) {
  const reduce = useShouldReduceMotion();
  const transition = motionTransition("quick", reduce);
  return (
    <motion.button
      type="button"
      initial={{ transform: "scale(1)" }}
      whileTap={{ transform: `scale(${reduce ? 1 : 0.98})` }}
      transition={transition}
      {...props}
    />
  );
}
