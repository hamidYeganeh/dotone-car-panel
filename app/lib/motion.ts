import type { CSSProperties } from "react";

// Seconds for Motion; CSS and Swiper derive their timing from this same scale.
export const timing = { quick: 0.15, standard: 0.25, reveal: 0.4, arrival: 1.05 } as const;
export const smoothEase = [0.22, 1, 0.36, 1] as const;
export const motionTransition = (kind: keyof typeof timing, reduced = false) => ({
  duration: reduced ? 0 : timing[kind], ease: smoothEase,
});
export const dialogMotion = {
  transition: motionTransition("standard"),
  exitTransition: motionTransition("quick"),
};
export const motionCss = {
  "--motion-quick": `${timing.quick}s`,
  "--motion-standard": `${timing.standard}s`,
  "--motion-reveal": `${timing.reveal}s`,
  "--motion-arrival": `${timing.arrival}s`,
  "--motion-ease": `cubic-bezier(${smoothEase.join(",")})`,
} as CSSProperties;
