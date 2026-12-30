"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";

export const INSTITUTIONAL_EASE = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function FadeIn({
  children,
  className,
  delay = 0,
  y = 14,
  once = true,
  inView = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  inView?: boolean;
}) {
  if (inView) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once, amount: 0.15 }}
        transition={{ duration: 0.45, delay, ease: INSTITUTIONAL_EASE }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: INSTITUTIONAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className,
  inView = true,
  stagger = 0.06,
}: {
  children: React.ReactNode;
  className?: string;
  inView?: boolean;
  stagger?: number;
}) {
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
      },
    },
  };

  if (inView) {
    return (
      <motion.div
        className={className}
        variants={variants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.38, ease: INSTITUTIONAL_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = React.useState(value);
  const prevRef = React.useRef(value);

  React.useEffect(() => {
    if (prefersReducedMotion || value === 0) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    const from = prevRef.current === value ? 0 : prevRef.current;
    const controls = animate(from, value, {
      duration: 0.55,
      ease: INSTITUTIONAL_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    prevRef.current = value;

    return () => controls.stop();
  }, [value, prefersReducedMotion]);

  return <span className={className}>{display}</span>;
}

export function AnimatedBar({
  percent,
  className,
  label,
}: {
  percent: number;
  className?: string;
  label: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={prefersReducedMotion ? false : { scaleX: 0 }}
      animate={{ scaleX: 1 }}
      style={{ width: `${percent}%`, transformOrigin: "left center" }}
      transition={{ duration: 0.55, ease: INSTITUTIONAL_EASE }}
      role="img"
      aria-label={label}
    />
  );
}

export function StepTransition({
  stepKey,
  children,
}: {
  stepKey: string | number;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={stepKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.24, ease: INSTITUTIONAL_EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function CollapseReveal({
  show,
  children,
  className,
}: {
  show: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          className={className}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.24, ease: INSTITUTIONAL_EASE }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
