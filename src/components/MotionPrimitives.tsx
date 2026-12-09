import * as React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface RevealProps extends HTMLMotionProps<'div'> {
  delay?: number;
  yOffset?: number;
  children: React.ReactNode;
}

export function Reveal({
  delay = 0,
  yOffset = 14,
  children,
  className,
  ...props
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6 md:mb-10">
      <div className="flex items-center gap-2.5 md:gap-3">
        <span className="text-primary">{icon}</span>
        <h2 className="font-headline text-xl md:text-2xl font-bold text-foreground tracking-tight">
          {title}
        </h2>
        <div className="flex-1 h-px bg-border ml-2" />
      </div>
      {subtitle && (
        <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-3xl">{subtitle}</p>
      )}
    </div>
  );
}
