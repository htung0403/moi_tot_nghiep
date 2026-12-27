import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import type { EventConfig } from '../../types/event';
import { boardItemVariants, boardStaggerVariants } from './animations';
import { BOARD_OVERLAY_RECT, type BoardOverlayRect } from './boardConfig';

interface ChibiBoardOverlayProps {
  config: EventConfig;
  rect?: BoardOverlayRect;
  debugMode?: boolean;
  isCopied?: boolean;
  onCopyAddress: () => void;
}

/**
 * Lớp overlay HTML hiển thị thông tin sự kiện khớp trực tiếp lên mặt bảng kem của Chibi.
 * Rút gọn địa điểm thành 2 dòng rõ ràng không bị cắt dấu `...` và dùng nút Copy dạng icon gọn ở góc.
 */
export function ChibiBoardOverlay({
  config,
  rect = BOARD_OVERLAY_RECT,
  debugMode = false,
  isCopied = false,
  onCopyAddress,
}: ChibiBoardOverlayProps) {
  const { hero, graduate, schedule, location } = config;

  return (
    <motion.div
      aria-label="Thông tin trên bảng tốt nghiệp"
      variants={boardStaggerVariants}
      initial="hidden"
      animate="visible"
      style={{
        top: `${rect.top}%`,
        left: `${rect.left}%`,
        width: `${rect.width}%`,
        height: `${rect.height}%`,
      }}
      className={`board-overlay-container absolute z-20 flex flex-col items-center justify-between overflow-hidden px-[2.4cqw] py-[2cqw] text-center text-ink ${
        debugMode ? 'border-2 border-dashed border-coral bg-coral/10' : ''
      }`}
    >
      {/* Nhãn thông số tọa độ khi bật ?debug=board */}
      {debugMode ? (
        <div className="pointer-events-none absolute top-0.5 right-0.5 left-0.5 z-30 flex justify-center">
          <span className="bg-coral px-1.5 py-0.5 font-mono text-[9px] leading-none font-bold text-surface">
            T:{rect.top}% L:{rect.left}% W:{rect.width}% H:{rect.height}%
          </span>
        </div>
      ) : null}

      {/* Khối 1: Tiêu đề sự kiện + Tên người tốt nghiệp */}
      <motion.div variants={boardItemVariants} className="w-full">
        <p className="font-body text-[5.4cqw] leading-none font-extrabold tracking-[0.08em] text-coral uppercase md:text-[5.8cqw]">
          {hero.title}
        </p>
        <h1 className="mt-[0.9cqw] truncate font-display text-[11.5cqw] leading-[1.05] font-extrabold tracking-[-0.02em] text-ink md:text-[12.2cqw]">
          {graduate.wordmarkName}
        </h1>
      </motion.div>

      {/* Khối 2: Ngày (Cobalt #234EC2) & Giờ (Vàng Pastel #FDE28A) */}
      <motion.div
        variants={boardItemVariants}
        className="grid w-full grid-cols-[1.28fr_0.92fr] gap-[1.8cqw]"
      >
        <div className="flex items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-cobalt px-[2cqw] py-[1.6cqw] text-bg-ivory">
          <span className="truncate font-headline text-[7.5cqw] leading-none font-extrabold tracking-[-0.01em] uppercase md:text-[8cqw]">
            {schedule.dateDisplay}
          </span>
        </div>
        <div className="flex items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-pastel-yellow px-[1.8cqw] py-[1.5cqw] text-ink">
          <span className="truncate font-headline text-[7.5cqw] leading-none font-extrabold tracking-[-0.01em] md:text-[8cqw]">
            {schedule.timeDisplay}
          </span>
        </div>
      </motion.div>

      {/* Khối 3: Địa điểm gọn 2 dòng (không cắt ...) + nút Copy dạng icon nhỏ gọn ở góc */}
      <motion.div
        variants={boardItemVariants}
        className="flex w-full items-center justify-between gap-[1.8cqw] border-t-[1.5px] border-ink pt-[1.8cqw] text-left"
      >
        <div className="min-w-0 flex-1">
          <p className="font-body text-[5.9cqw] leading-[1.18] font-extrabold whitespace-nowrap text-ink md:text-[6.2cqw]">
            {location.boardLine1}
          </p>
          <p className="font-body text-[5.3cqw] leading-[1.18] font-semibold whitespace-nowrap text-ink-muted md:text-[5.6cqw]">
            {location.boardLine2}
          </p>
        </div>

        <button
          type="button"
          onClick={onCopyAddress}
          aria-label={isCopied ? 'Đã sao chép địa chỉ' : 'Sao chép địa chỉ lễ tốt nghiệp'}
          title={isCopied ? 'Đã copy địa chỉ' : 'Sao chép địa chỉ'}
          className={`inline-flex h-[10.5cqw] w-[10.5cqw] shrink-0 cursor-pointer items-center justify-center rounded-[3px] border-[1.5px] border-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cobalt ${
            isCopied
              ? 'bg-cobalt text-bg-ivory'
              : 'bg-surface text-ink hover:bg-pastel-yellow'
          }`}
        >
          {isCopied ? (
            <Check
              className="h-[5.5cqw] w-[5.5cqw] text-pastel-yellow"
              aria-hidden="true"
            />
          ) : (
            <Copy className="h-[5.2cqw] w-[5.2cqw]" aria-hidden="true" />
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}
