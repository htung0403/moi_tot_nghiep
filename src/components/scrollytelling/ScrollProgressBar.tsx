import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { GraduationCap } from 'lucide-react';

/**
 * Thanh tiến trình cuộn Editorial cố định ở cạnh trên màn hình:
 * - Rãnh phẳng Trắng ngà viền Đen mực, thanh chạy màu Xanh Cobalt.
 * - Icon mũ cử nhân nền Đỏ San Hô trượt theo đầu thanh bằng GPU translateX.
 */
export function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const progress = shouldReduceMotion ? scrollYProgress : smoothProgress;
  const capX = useTransform(progress, [0, 1], ['0%', '100%']);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 overflow-x-clip"
    >
      <div className="relative h-1.5 w-full border-b border-ink bg-bg-ivory">
        <motion.div
          style={{ scaleX: progress }}
          className="h-full w-full origin-left bg-cobalt"
        />
      </div>

      <div className="relative h-5 w-full">
        <motion.div style={{ x: capX }} className="w-[calc(100%-24px)]">
          <span className="-mt-1.5 inline-flex h-6 w-6 items-center justify-center rounded-badge border-[1.5px] border-ink bg-coral text-surface shadow-solid-sm">
            <GraduationCap className="h-3.5 w-3.5" />
          </span>
        </motion.div>
      </div>
    </div>
  );
}
