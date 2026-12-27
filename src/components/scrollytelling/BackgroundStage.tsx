import { useEffect, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import type { StorySectionId } from '../../types/event';

interface BackgroundStageProps {
  activeSection: StorySectionId;
  campusBgImage: string;
}

const LAYER_TRANSITION = {
  duration: 0.45,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

/**
 * Lớp nền động Editorial cố định phía sau toàn trang (fixed inset-0 -z-10):
 * - Chặng 1 (Hero): Trắng ngà #FAF8F3 + dot-grid siêu mảnh màu Đen mực (~6%)
 * - Chặng 2 (Schedule): Trắng ngà phụ #F2EFE7
 * - Chặng 3 (Location): Ảnh trường báo chí Monochrome/Duotone (#1D232A + nhấn #234EC2 nhẹ)
 * - Chặng 4 (Guide): Trở lại Trắng ngà #FAF8F3
 * - Chặng 5 (Finale): Đảo tương phản sang nền tối Đen mực #1D232A
 */
export function BackgroundStage({
  activeSection,
  campusBgImage,
}: BackgroundStageProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const [imageFailed, setImageFailed] = useState(!campusBgImage);

  useEffect(() => {
    setImageFailed(!campusBgImage);
  }, [campusBgImage]);

  const campusParallaxY = useTransform(
    scrollYProgress,
    [0.2, 0.85],
    ['-4.5%', '4.5%'],
  );

  return (
    <div
      aria-hidden="true"
      className="bg-editorial-dot-grid pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Chặng 1 (Hero): Trắng ngà #FAF8F3 + dot-grid siêu mảnh */}
      <div className="bg-editorial-dot-grid absolute inset-0" />

      {/* Chặng 2 (Schedule): Nền phụ #F2EFE7 + dot-grid siêu mảnh */}
      <motion.div
        initial={false}
        animate={{ opacity: activeSection === 'schedule' ? 1 : 0 }}
        transition={LAYER_TRANSITION}
        className="bg-editorial-dot-grid-alt absolute inset-0"
      />

      {/* Chặng 3 (Location): Ảnh trường kiểu báo chí Monochrome/Duotone */}
      <motion.div
        initial={false}
        animate={{ opacity: activeSection === 'location' ? 1 : 0 }}
        transition={LAYER_TRANSITION}
        className="bg-editorial-grid-dark absolute inset-0 isolate overflow-hidden"
      >
        {!imageFailed ? (
          <div className="relative h-full w-full bg-bg-ivory">
            <motion.img
              src={campusBgImage}
              alt=""
              onError={() => setImageFailed(true)}
              style={shouldReduceMotion ? undefined : { y: campusParallaxY }}
              className="h-[114%] w-full -translate-y-[7%] object-cover object-center grayscale contrast-115 brightness-105 select-none"
            />
            {/* Nhuộm nhẹ Cobalt kiểu in báo chí + lớp làm tối Đen mực cho chữ đọc cực rõ */}
            <div className="absolute inset-0 bg-cobalt/40 mix-blend-multiply" />
            <div className="absolute inset-0 bg-ink/70" />
          </div>
        ) : null}
      </motion.div>

      {/* Chặng 4 (Guide): Trở lại nền sáng Trắng ngà #FAF8F3 + dot-grid siêu mảnh */}
      <motion.div
        initial={false}
        animate={{ opacity: activeSection === 'guide' ? 1 : 0 }}
        transition={LAYER_TRANSITION}
        className="bg-editorial-dot-grid absolute inset-0"
      />

      {/* Chặng 5 (Finale): Đảo ngược tương phản sang nền tối Đen mực #1D232A + dot-grid sáng mảnh */}
      <motion.div
        initial={false}
        animate={{ opacity: activeSection === 'finale' ? 1 : 0 }}
        transition={LAYER_TRANSITION}
        className="bg-editorial-dot-grid-dark absolute inset-0"
      >
        <div className="absolute inset-x-0 bottom-0 h-2 bg-coral" />
      </motion.div>
    </div>
  );
}
