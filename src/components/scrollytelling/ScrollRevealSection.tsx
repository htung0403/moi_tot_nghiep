import type { ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';
import type { StorySectionId } from '../../types/event';

const SHARP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const scrollSectionVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.06,
    },
  },
};

export const scrollItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: SHARP_EASE,
    },
  },
};

interface ScrollRevealSectionProps {
  sectionId: StorySectionId;
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  /** Lớp trang trí nền (vd: LogoWatermark) được cắt gọn trong khung section, không gây thanh cuộn ngang */
  backdropSlot?: ReactNode;
  /** Cho phép tùy chỉnh độ rộng tối đa của cột nội dung bên trong section */
  containerClassName?: string;
  /** Tắt whileInView stagger cho section đã tự quản lý entrance riêng (vd: Hero) */
  disableReveal?: boolean;
}

/**
 * Wrapper chuẩn Scrollytelling cho từng chặng nội dung:
 * - Chiếm tối thiểu min-h-[100svh] (dùng svh tránh nhảy layout khi thanh địa chỉ mobile ẩn/hiện).
 * - Kích hoạt stagger reveal bằng whileInView (amount: 0.25, once: true) chỉ dùng opacity & transform.
 */
export function ScrollRevealSection({
  sectionId,
  ariaLabel,
  children,
  className = '',
  backdropSlot,
  containerClassName = 'max-w-[480px]',
  disableReveal = false,
}: ScrollRevealSectionProps) {
  if (disableReveal) {
    return (
      <section
        id={`story-${sectionId}`}
        data-story-section={sectionId}
        aria-label={ariaLabel}
        className={`relative min-h-[100svh] w-full ${className}`}
      >
        {children}
      </section>
    );
  }

  return (
    <section
      id={`story-${sectionId}`}
      data-story-section={sectionId}
      aria-label={ariaLabel}
      className={`relative flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip px-3 py-14 sm:px-6 sm:py-16 ${className}`}
    >
      {backdropSlot ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {backdropSlot}
        </div>
      ) : null}

      <motion.div
        variants={scrollSectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        className={`relative mx-auto w-full ${containerClassName}`}
      >
        {children}
      </motion.div>
    </section>
  );
}

interface ScrollRevealItemProps {
  children: ReactNode;
  className?: string;
}

/** Phần tử con nằm trong ScrollRevealSection để hiện nối tiếp theo stagger */
export function ScrollRevealItem({
  children,
  className = '',
}: ScrollRevealItemProps) {
  return (
    <motion.div variants={scrollItemVariants} className={className}>
      {children}
    </motion.div>
  );
}
