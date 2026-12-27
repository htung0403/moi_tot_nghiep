import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { createMotifDriftAnimation } from '../ChibiStage/animations';

export type MotifPreset = 'hero' | 'schedule' | 'guide' | 'finale';

interface FloatingMotifsProps {
  preset: MotifPreset;
  /** 'light' cho nền sáng (#FAF8F3 / #F2EFE7), 'dark' cho nền tối (#1D232A) */
  variant: 'light' | 'dark';
  /** Tạm tắt chuyển động (vd: khi bật ?debug=board) */
  paused?: boolean;
}

interface MotifPlacement {
  circle: string;
  diamond: string;
  triangle: string;
  plus: string;
  sparkle: string;
}

const PRESET_POSITIONS: Record<MotifPreset, MotifPlacement> = {
  hero: {
    circle: 'top-[11%] left-[4%] h-6 w-6 sm:left-[11%] sm:h-7 sm:w-7',
    diamond: 'top-[14%] right-[5%] h-5 w-5 sm:right-[12%] sm:h-6 sm:w-6',
    triangle:
      'top-[52%] left-[3%] hidden h-5 w-5 sm:block sm:left-[10%]',
    plus: 'top-[48%] right-[4%] hidden h-5 w-5 sm:block sm:right-[11%]',
    sparkle: 'bottom-[16%] left-[7%] hidden h-5 w-5 lg:block lg:left-[15%]',
  },
  schedule: {
    circle: 'top-[9%] right-[5%] h-6 w-6 sm:right-[8%] sm:h-7 sm:w-7',
    diamond: 'top-[18%] left-[4%] h-4 w-4 sm:left-[6%] sm:h-5 sm:w-5',
    triangle:
      'bottom-[18%] left-[4%] hidden h-5 w-5 sm:block sm:left-[7%]',
    plus: 'top-[54%] right-[4%] hidden h-5 w-5 sm:block sm:right-[6%]',
    sparkle: 'bottom-[10%] right-[8%] h-5 w-5 sm:right-[12%] sm:h-6 sm:w-6',
  },
  guide: {
    circle: 'top-[14%] right-[5%] h-6 w-6 sm:right-[12%] sm:h-7 sm:w-7',
    diamond: 'bottom-[20%] left-[4%] h-5 w-5 sm:left-[11%] sm:h-6 sm:w-6',
    triangle:
      'top-[46%] left-[3%] hidden h-5 w-5 sm:block sm:left-[10%]',
    plus: 'bottom-[12%] right-[6%] h-5 w-5 sm:right-[13%]',
    sparkle: 'top-[32%] right-[5%] hidden h-5 w-5 lg:block lg:right-[15%]',
  },
  finale: {
    circle: 'top-[12%] left-[5%] h-6 w-6 sm:left-[12%] sm:h-7 sm:w-7',
    diamond: 'top-[16%] right-[5%] h-5 w-5 sm:right-[13%] sm:h-6 sm:w-6',
    triangle:
      'bottom-[22%] right-[4%] hidden h-5 w-5 sm:block sm:right-[11%]',
    plus: 'top-[52%] left-[4%] hidden h-5 w-5 sm:block sm:left-[11%]',
    sparkle: 'bottom-[14%] left-[8%] h-5 w-5 sm:left-[15%] sm:h-6 sm:w-6',
  },
};

/**
 * Bộ họa tiết hình học phẳng nhỏ nhắn trôi nhẹ nhàng trên nền các chặng Editorial:
 * - Chỉ animate transform (x, y, rotate) để mượt trên điện thoại tầm trung.
 * - Tự động thích nghi màu cho nền sáng (Hero, Schedule, Guide) và nền tối (Finale).
 * - Tôn trọng reducedMotion của hệ điều hành.
 */
export function FloatingMotifs({
  preset,
  variant,
  paused = false,
}: FloatingMotifsProps) {
  const shouldReduceMotion = useReducedMotion();
  const enableMotion = !shouldReduceMotion && !paused;
  const pos = PRESET_POSITIONS[preset];

  const driftA = useMemo(() => createMotifDriftAnimation(6, -8, 12, 8.4, 0), []);
  const driftB = useMemo(() => createMotifDriftAnimation(-7, 7, -14, 9.6, 0.7), []);
  const driftC = useMemo(() => createMotifDriftAnimation(5, 8, 10, 10.2, 1.3), []);
  const driftD = useMemo(() => createMotifDriftAnimation(-6, -7, -11, 9.0, 0.4), []);
  const driftE = useMemo(() => createMotifDriftAnimation(5, -6, 16, 7.8, 1.0), []);

  const isDark = variant === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* 1. Vòng tròn rỗng phẳng */}
      <motion.svg
        viewBox="0 0 28 28"
        animate={enableMotion ? driftA : undefined}
        className={`absolute ${pos.circle}`}
      >
        <circle
          cx="14"
          cy="14"
          r="10"
          fill="none"
          stroke={isDark ? 'var(--color-pastel-yellow)' : 'var(--color-cobalt)'}
          strokeWidth="2.5"
        />
      </motion.svg>

      {/* 2. Hình thoi Đỏ San Hô phẳng */}
      <motion.svg
        viewBox="0 0 24 24"
        animate={enableMotion ? driftB : undefined}
        className={`absolute ${pos.diamond}`}
      >
        <polygon points="12,2 22,12 12,22 2,12" fill="var(--color-coral)" />
      </motion.svg>

      {/* 3. Tam giác Vàng Pastel viền sắc nét */}
      <motion.svg
        viewBox="0 0 24 24"
        animate={enableMotion ? driftC : undefined}
        className={`absolute ${pos.triangle}`}
      >
        <polygon
          points="12,3 22,20 2,20"
          fill={isDark ? 'var(--color-cobalt)' : 'var(--color-pastel-yellow)'}
          stroke={isDark ? 'var(--color-bg-ivory)' : 'var(--color-ink)'}
          strokeWidth="2"
        />
      </motion.svg>

      {/* 4. Dấu cộng mảnh kiểu ấn phẩm */}
      <motion.svg
        viewBox="0 0 24 24"
        animate={enableMotion ? driftD : undefined}
        className={`absolute ${pos.plus}`}
      >
        <path
          d="M12 3V21M3 12H21"
          stroke={isDark ? 'var(--color-bg-ivory)' : 'var(--color-ink)'}
          strokeWidth="2.5"
          strokeLinecap="square"
        />
      </motion.svg>

      {/* 5. Ngôi sao 4 cánh lấp lánh nhỏ xinh */}
      <motion.svg
        viewBox="0 0 24 24"
        animate={enableMotion ? driftE : undefined}
        className={`absolute ${pos.sparkle}`}
      >
        <path
          d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
          fill={isDark ? 'var(--color-pastel-yellow)' : 'var(--color-pastel-yellow)'}
          stroke={isDark ? 'var(--color-bg-ivory)' : 'var(--color-ink)'}
          strokeWidth="1.5"
          strokeLinejoin="miter"
        />
      </motion.svg>
    </div>
  );
}
