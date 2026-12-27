import confetti from 'canvas-confetti';
import type { TargetAndTransition, Variants } from 'framer-motion';

/** Đường cong easing dứt khoát cho phong cách đồ họa phẳng */
const SHARP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Thời gian tự ẩn bóng thoại sau khi chạm Chibi (ms) */
export const SPEECH_AUTO_HIDE_MS = 3000;

/** Khoảng nghỉ ngắn giữa các lần bắn confetti để tránh giật khi bấm liên tục (ms) */
export const CONFETTI_COOLDOWN_MS = 650;

/* ============================================================================
 * 1. INTRO ENTRANCE (tổng thời lượng ~1.3s — chỉ animate transform & opacity)
 * ============================================================================ */

/** Nền Color Blocking quét lên dứt khoát (~0.35s) */
export const backdropSweepVariants: Variants = {
  hidden: {
    scaleY: 0,
    opacity: 0,
  },
  visible: {
    scaleY: 1,
    opacity: 1,
    transition: {
      duration: 0.35,
      ease: SHARP_EASE,
    },
  },
};

/** Khung nội dung Hero hiện dứt khoát (chỉ animate opacity để không tạo stacking context chặn mix-blend-multiply) */
export const stageFrameVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.35,
      ease: SHARP_EASE,
    },
  },
};

/** Header & nhãn dán cá nhân hóa (?to=...) trượt nhẹ vào */
export const headerBadgeVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.32,
      delay: 0.14,
      ease: SHARP_EASE,
    },
  },
};

/** Nhân vật Chibi bật nảy lên theo spring physics vui mắt */
export const chibiEntranceVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 44,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 320,
      damping: 20,
      mass: 0.85,
      delay: 0.18,
    },
  },
};

/** Container điều phối stagger cho các dòng thông tin trên bảng */
export const boardStaggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.56,
      staggerChildren: 0.11,
    },
  },
};

/** Từng khối thông tin trên mặt bảng (Tiêu đề -> Ngày giờ -> Địa điểm) */
export const boardItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: SHARP_EASE,
    },
  },
};

/** Container điều phối stagger cho 2 nút hành động sticker dưới chân nhân vật */
export const actionsStaggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.96,
      staggerChildren: 0.09,
    },
  },
};

/** Từng nút hành động dạng nhãn dán phẳng */
export const actionButtonVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 380,
      damping: 24,
    },
  },
};

/* ============================================================================
 * 2. IDLE LOOP (cực nhẹ, GPU transform-only)
 * ============================================================================ */

/** Chibi "thở" nhẹ và lắc ±0.7deg quanh tâm xoay ở đáy nhân vật (origin-bottom) */
export const chibiIdleAnimation: TargetAndTransition = {
  rotate: [-0.7, 0.7, -0.7],
  scaleY: [1, 1.008, 1],
  y: [0, -2, 0],
  transition: {
    duration: 4.8,
    delay: 1.35,
    repeat: Infinity,
    ease: 'easeInOut',
  },
};

/** Tạo nhịp trôi chậm cho họa tiết hình học phẳng trên nền */
export function createMotifDriftAnimation(
  dx: number,
  dy: number,
  rotateDeg: number,
  duration: number,
  delay = 0,
): TargetAndTransition {
  return {
    x: [0, dx, 0, -dx * 0.6, 0],
    y: [0, dy, -dy * 0.5, dy * 0.4, 0],
    rotate: [0, rotateDeg, 0, -rotateDeg, 0],
    transition: {
      duration,
      delay,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  };
}

/* ============================================================================
 * 3. MICRO-INTERACTIONS (Squash & Stretch, Bong bóng thoại, Toast, Confetti)
 * ============================================================================ */

/** Nhún squash-and-stretch vui mắt khi chạm/click vào Chibi */
export const CHIBI_SQUASH_STRETCH: TargetAndTransition = {
  scaleX: [1, 1.05, 0.965, 1.015, 1],
  scaleY: [1, 0.94, 1.04, 0.985, 1],
  y: [0, 3, -5, 0],
  transition: {
    duration: 0.38,
    times: [0, 0.22, 0.55, 0.8, 1],
    ease: 'easeOut',
  },
};

/** Bật/ẩn bong bóng thoại phẳng kiểu poster cạnh đầu Chibi */
export const speechBubbleVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.84,
    y: 10,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 460,
      damping: 24,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 6,
    transition: {
      duration: 0.18,
      ease: 'easeIn',
    },
  },
};

/** Hiện/ẩn toast phản hồi copy địa chỉ hoặc tải lịch */
export const toastVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.2,
      ease: SHARP_EASE,
    },
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.95,
    transition: {
      duration: 0.16,
      ease: 'easeIn',
    },
  },
};

const CONFETTI_TOKEN_NAMES = [
  '--color-cobalt',
  '--color-pastel-yellow',
  '--color-coral',
  '--color-bg-ivory',
] as const;

const CONFETTI_FALLBACK_COLORS = [
  '#234EC2',
  '#FDE28A',
  '#D64E40',
  '#FAF8F3',
];

/** Trích xuất trực tiếp bảng màu phẳng từ CSS custom properties (:root) */
export function getTokenConfettiColors(): string[] {
  if (typeof window === 'undefined') {
    return CONFETTI_FALLBACK_COLORS;
  }

  const styles = window.getComputedStyle(document.documentElement);
  const resolved = CONFETTI_TOKEN_NAMES.map((token, index) => {
    const value = styles.getPropertyValue(token).trim();
    return value || CONFETTI_FALLBACK_COLORS[index];
  });

  return resolved;
}

/**
 * Bắn pháo giấy phẳng (vuông/tròn) lượng vừa phải theo bảng màu tokens.css.
 * Tự động tôn trọng prefers-reduced-motion.
 */
export function fireFlatChibiConfetti(origin: { x: number; y: number }): void {
  void confetti({
    particleCount: 26,
    spread: 64,
    startVelocity: 28,
    gravity: 0.95,
    decay: 0.91,
    scalar: 0.85,
    ticks: 130,
    flat: true,
    shapes: ['square', 'circle'],
    colors: getTokenConfettiColors(),
    origin,
    disableForReducedMotion: true,
    zIndex: 60,
  });
}
