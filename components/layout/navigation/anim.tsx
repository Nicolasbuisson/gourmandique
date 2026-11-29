import type { Transition, Variants } from "motion/react";

const transition: Transition = { duration: 1, ease: [0.76, 0, 0.24, 1] };

export const opacity: Variants = {
  initial: {
    opacity: 0,
  },
  open: {
    opacity: 1,
    transition: { duration: 0.35 },
  },
  closed: {
    opacity: 0,
    transition: { duration: 0.35 },
  },
};

// "lift" slides a photo up out of its box; "rest" snaps it back in place,
// instantly, since it's hidden behind the current photo by then.
export const curtain: Variants = {
  rest: {
    y: 0,
    transition: { duration: 0 },
  },
  lift: {
    y: "-100%",
    transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] },
  },
};

export const height: Variants = {
  initial: {
    height: 0,
  },
  enter: {
    height: "auto",
    transition,
  },
  exit: {
    height: 0,
    transition,
  },
};

export const background: Variants = {
  initial: {
    height: 0,
  },
  open: {
    height: "100vh",
    transition,
  },
  closed: {
    height: 0,
    transition,
  },
};

export const blur: Variants = {
  initial: {
    filter: "blur(0px)",
    opacity: 1,
  },
  open: {
    filter: "blur(4px)",
    opacity: 0.6,
    transition: { duration: 0.3 },
  },
  closed: {
    filter: "blur(0px)",
    opacity: 1,
    transition: { duration: 0.3 },
  },
};

export const translate: Variants = {
  initial: {
    y: "100%",
    opacity: 0,
  },
  enter: (i: any) => ({
    y: 0,
    opacity: 1,
    transition: { duration: 1, ease: [0.76, 0, 0.24, 1], delay: i[0] },
  }),
  exit: (i: any) => ({
    y: "100%",
    opacity: 0,
    transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1], delay: i[1] },
  }),
};
