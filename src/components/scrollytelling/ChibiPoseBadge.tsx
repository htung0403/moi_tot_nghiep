import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CHIBI_IMAGE_DIMENSIONS } from '../ChibiStage/boardConfig';

interface ChibiPoseBadgeProps {
  /** Đường dẫn tư thế Chibi riêng của chặng hiện tại */
  src: string;
  /** Ảnh dự phòng mặc định (chibi-board.webp) khi file mới chưa tồn tại */
  fallbackSrc: string;
  alt: string;
  /** Câu thoại ngắn kiểu ấn phẩm hiển thị cạnh nhân vật */
  caption?: string;
  /** Nhãn dán nhỏ đánh dấu vai trò tư thế */
  badgeLabel?: string;
  /** Phần tử con dấu đóng đè lên góc dưới-phải khung ảnh (dùng cho Finale) */
  stampOverlay?: ReactNode;
  /**
   * - `responsive-split`: Gọn ngang phía trên tiêu đề ở mobile, bung dọc ở cột desktop (`lg:`).
   * - `portrait`: Thẻ bưu thiếp đứng gọn gàng (dùng cho Finale trên nền tối #1D232A).
   */
  layout?: 'responsive-split' | 'portrait';
  surface?: 'on-light' | 'on-dark';
  /** Góc xoay khởi đầu nhẹ khi bật nảy vào (mặc định -3deg) */
  entryRotate?: number;
}

/**
 * Hiển thị nhân vật Chibi theo tư thế của từng chặng cuộn:
 * - Bật nảy vào bằng spring physics (scale + y + rotate nhẹ, chỉ dùng transform & opacity).
 * - Khóa cứng aspect-ratio 864/1152 (3:4) giúp zero layout shift (CLS = 0).
 * - Tự động fallback về chibi-board.webp nếu ảnh tư thế chưa tồn tại hoặc lỗi tải.
 */
export function ChibiPoseBadge({
  src,
  fallbackSrc,
  alt,
  caption,
  badgeLabel,
  stampOverlay,
  layout = 'responsive-split',
  entryRotate = -3,
}: ChibiPoseBadgeProps) {
  const shouldReduceMotion = useReducedMotion();
  const [resolvedSrc, setResolvedSrc] = useState<string>(src || fallbackSrc);

  useEffect(() => {
    setResolvedSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  const handleImageError = () => {
    if (resolvedSrc !== fallbackSrc) {
      setResolvedSrc(fallbackSrc);
    }
  };

  // Đồng bộ khung thẻ bưu thiếp phẳng viền Đen mực #1D232A + shadow cứng cho mọi tư thế Chibi
  const frameStyle =
    'rounded-stage border-2 border-ink bg-bg-ivory p-1.5 shadow-solid-md';

  const bubbleStyle =
    'border-2 border-ink bg-pastel-yellow text-ink shadow-solid-sm';

  const motionProps = {
    initial: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 24, scale: 0.88, rotate: entryRotate },
    whileInView: shouldReduceMotion
      ? { opacity: 1 }
      : { opacity: 1, y: 0, scale: 1, rotate: 0 },
    viewport: { once: true, amount: 0.25 } as const,
    transition: shouldReduceMotion
      ? { duration: 0.25 }
      : {
          type: 'spring' as const,
          stiffness: 320,
          damping: 20,
          mass: 0.85,
        },
  };

  if (layout === 'portrait') {
    return (
      <motion.div
        {...motionProps}
        className="mx-auto flex w-full flex-col items-center gap-3"
      >
        {caption ? (
          <div
            className={`relative max-w-[310px] rounded-stage px-3.5 py-2 text-center font-body text-xs leading-snug font-extrabold ${bubbleStyle}`}
          >
            <span>“{caption}”</span>
            <span
              aria-hidden="true"
              className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-ink bg-pastel-yellow"
            />
          </div>
        ) : null}

        <div className="relative">
          <div
            style={{
              aspectRatio: `${CHIBI_IMAGE_DIMENSIONS.width} / ${CHIBI_IMAGE_DIMENSIONS.height}`,
            }}
            className={`relative w-[174px] overflow-hidden sm:w-[200px] ${frameStyle}`}
          >
            <img
              src={resolvedSrc}
              alt={alt}
              width={CHIBI_IMAGE_DIMENSIONS.width}
              height={CHIBI_IMAGE_DIMENSIONS.height}
              onError={handleImageError}
              decoding="async"
              className="block h-full w-full object-contain mix-blend-multiply select-none"
            />
            {badgeLabel ? (
              <span className="absolute right-1.5 bottom-1.5 rounded-tag border-[1.5px] border-ink bg-coral px-2 py-0.5 font-body text-[9px] font-extrabold tracking-wider text-surface uppercase">
                {badgeLabel}
              </span>
            ) : null}
          </div>

          {/* Con dấu đóng gọn ở góc dưới-phải khung ảnh Chibi, không che chữ bong bóng thoại */}
          {stampOverlay}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      {...motionProps}
      className="flex w-full flex-row items-center gap-3 lg:flex-col lg:items-center lg:gap-4"
    >
      {caption ? (
        <div
          className={`relative order-2 flex-1 rounded-stage px-3 py-2.5 text-left font-body text-xs leading-snug font-extrabold lg:order-1 lg:w-full lg:flex-none lg:px-4 lg:py-3 lg:text-center lg:text-sm ${bubbleStyle}`}
        >
          {badgeLabel ? (
            <span className="mb-1 inline-block rounded-tag bg-coral px-2 py-0.5 font-body text-[9px] font-extrabold tracking-wider text-surface uppercase lg:text-[10px]">
              {badgeLabel}
            </span>
          ) : null}
          <p>“{caption}”</p>

          <span
            aria-hidden="true"
            className="absolute top-1/2 -left-[7px] h-3 w-3 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-ink bg-pastel-yellow lg:top-auto lg:-bottom-[7px] lg:left-1/2 lg:-translate-x-1/2 lg:translate-y-0 lg:border-r-2 lg:border-b-2 lg:border-l-0"
          />
        </div>
      ) : null}

      <div
        style={{
          aspectRatio: `${CHIBI_IMAGE_DIMENSIONS.width} / ${CHIBI_IMAGE_DIMENSIONS.height}`,
        }}
        className={`relative order-1 w-[88px] shrink-0 overflow-hidden sm:w-[98px] lg:order-2 lg:w-[276px] ${frameStyle}`}
      >
        <img
          src={resolvedSrc}
          alt={alt}
          width={CHIBI_IMAGE_DIMENSIONS.width}
          height={CHIBI_IMAGE_DIMENSIONS.height}
          onError={handleImageError}
          decoding="async"
          className="block h-full w-full object-contain mix-blend-multiply select-none"
        />
      </div>
    </motion.div>
  );
}
