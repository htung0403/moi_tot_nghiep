import { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

export interface LogoWatermarkProps {
  /** 'light' cho nền sáng (#FAF8F3), 'dark' cho nền tối (#1D232A) */
  variant: 'light' | 'dark';
  /** Kích thước và vị trí (absolute ...) */
  className?: string;
  /** Góc xoay gốc tính bằng độ (mặc định 0) */
  rotate?: number;
  /** Bật hiệu ứng trượt dọc + xoay cực nhẹ theo nhịp cuộn (tôn trọng reducedMotion) */
  enableParallax?: boolean;
  /** Đường dẫn logo trường trong public/ (mặc định /image/hcmute-logo.png) */
  src?: string;
}

const DEFAULT_LOGO_SRC = '/image/hcmute-logo.png';

/**
 * Watermark biểu tượng tròn HCMUTE phóng lớn theo phong cách Tối Giản Editorial:
 * - Cắt bỏ dòng chữ "HCM-UTE" ở cạnh dưới bằng clip-path: inset(0 0 22% 0).
 * - Tự xử lý đơn sắc + hòa trộn (multiply trên nền sáng, invert + screen trên nền tối).
 * - Tự ẩn sạch nếu tệp ảnh chưa tồn tại hoặc lỗi tải.
 */
export function LogoWatermark({
  variant,
  className = '',
  rotate = 0,
  enableParallax = false,
  src = DEFAULT_LOGO_SRC,
}: LogoWatermarkProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [hasError, setHasError] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  const parallaxRotate = useTransform(
    scrollYProgress,
    [0, 1],
    [rotate - 4, rotate + 4],
  );

  if (hasError) {
    return null;
  }

  const useMotionValues = enableParallax && !shouldReduceMotion;

  const wrapperBlendClasses =
    variant === 'light'
      ? 'mix-blend-multiply opacity-[0.045] lg:opacity-[0.05]'
      : 'mix-blend-screen opacity-[0.055]';

  const imageFilter =
    variant === 'light'
      ? 'grayscale(100%) contrast(1.25)'
      : 'grayscale(100%) contrast(1.3) invert(100%)';

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      style={
        useMotionValues
          ? { y: parallaxY, rotate: parallaxRotate }
          : { rotate }
      }
      className={`pointer-events-none select-none ${wrapperBlendClasses} ${className}`}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        decoding="async"
        onError={() => setHasError(true)}
        style={{
          clipPath: 'inset(0 0 22% 0)',
          filter: imageFilter,
        }}
        className="block h-full w-full object-contain select-none"
      />
    </motion.div>
  );
}
