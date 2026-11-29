import { type FC } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import NexoraLogo from '@/components/brand/NexoraLogo';

interface NexoraLogoFullProps {
  className?: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.7 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const lineExpand = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const NexoraLogoFull: FC<NexoraLogoFullProps> = ({ className }) => {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn('flex flex-col items-center select-none', className)}
    >
      {/* Logo icon with glow backdrop */}
      <motion.div variants={scaleIn} className="relative mb-6">
        {/* Glow ring behind the icon */}
        <motion.div
          className="absolute inset-0 rounded-2xl blur-2xl opacity-30"
          style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)' }}
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.25, 0.4, 0.25],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <NexoraLogo size="xl" />
      </motion.div>

      {/* Brand name */}
      <motion.h1
        variants={fadeUp}
        className={cn(
          'text-5xl sm:text-6xl font-display font-extrabold tracking-tight leading-none',
          'bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] bg-clip-text text-transparent',
          'dark:from-purple-400 dark:to-violet-400',
        )}
      >
        NEXORA
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        variants={fadeUp}
        className={cn(
          'mt-2 text-sm sm:text-base font-heading font-semibold tracking-[0.2em] uppercase',
          'text-[var(--color-text-secondary)]',
        )}
      >
        College ERP System
      </motion.p>

      {/* Decorative divider */}
      <motion.div
        variants={lineExpand}
        className="mt-5 h-px w-28 origin-center"
        style={{ background: 'linear-gradient(90deg, transparent, #7C3AED, transparent)' }}
      />

      {/* Tagline */}
      <motion.p
        variants={fadeUp}
        className={cn(
          'mt-4 text-xs sm:text-sm font-body tracking-[0.25em] uppercase',
          'text-[var(--color-text-secondary)] opacity-70',
        )}
      >
        Learn &bull; Manage &bull; Grow
      </motion.p>

      {/* Animated accent dots */}
      <motion.div
        variants={fadeUp}
        className="mt-6 flex items-center gap-2"
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="block h-1.5 w-1.5 rounded-full"
            style={{ background: '#7C3AED' }}
            animate={{
              scale: [1, 1.6, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.3,
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
};

export default NexoraLogoFull;
