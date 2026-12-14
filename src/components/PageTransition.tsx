import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function PageTransition({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className="flex-1 flex flex-col">{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 36, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -36, y: -8, scale: 0.99 }}
      transition={{
        duration: 0.36,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ perspective: 1200 }}
      className="flex-1 flex flex-col will-change-transform"
    >
      {children}
    </motion.div>
  );
}
