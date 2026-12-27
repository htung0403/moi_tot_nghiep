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
 * Lớp overlay HTML hiển thị thông tin sự kiện khớp khít mặt bảng kem của Chibi.
 * Đặt `container-type: inline-size` ở vỏ ngoài (không đặt padding cqw trên chính container)
 * để mọi đơn vị `cqw` của phần tử con tính đúng theo chiều rộng tấm bảng, giúp chữ to rõ trên desktop.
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
    <div
      aria-label="Thông tin trên bảng tốt nghiệp"
      style={{
        top: `${rect.top}%`,
        left: `${rect.left}%`,
        width: `${rect.width}%`,
        height: `${rect.height}%`,
      }}
      className={`board-overlay-container absolute z-20 overflow-hidden ${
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

      {/* Khối nội dung con: mọi đơn vị cqw đo theo chính chiều rộng mặt bảng */}
      <motion.div
        variants={boardStaggerVariants}
        initial="hidden"
        animate="visible"
        className="flex h-full w-full flex-col items-center justify-between px-[2cqw] py-[2.8cqw] text-center text-ink"
      >
        {/* Khối 1: Tiêu đề sự kiện + Tên người tốt nghiệp */}
        <motion.div variants={boardItemVariants} className="w-full">
          <p className="font-body text-[5.8cqw] leading-none font-extrabold tracking-[0.08em] text-coral uppercase">
            {hero.title}
          </p>
          <h1 className="mt-[1.2cqw] truncate font-display text-[13cqw] leading-[1.05] font-extrabold tracking-[-0.02em] text-ink">
            {graduate.wordmarkName}
          </h1>
        </motion.div>

        {/* Khối 2: Ngày (Cobalt #234EC2) & Giờ (Vàng Pastel #FDE28A) — dùng minmax(0,...) để không tràn khỏi mép bảng */}
        <motion.div
          variants={boardItemVariants}
          className="grid w-full grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-[1.5cqw]"
        >
          <div className="flex min-w-0 items-center justify-center rounded-[3px] border-[1.5px] border-ink bg-cobalt px-[1.4cqw] py-[1.8cqw] text-bg-ivory">
            <span className="truncate font-headline text-[6.5cqw] leading-none font-extrabold tracking-[-0.01em] uppercase">
              {schedule.dateDisplay}
            </span>
          </div>
          <div className="flex min-w-0 items-center justify-center rounded-[3px] border-[1.5px] border-ink bg-pastel-yellow px-[1.4cqw] py-[1.8cqw] text-ink">
            <span className="truncate font-headline text-[6.5cqw] leading-none font-extrabold tracking-[-0.01em]">
              {schedule.timeDisplay}
            </span>
          </div>
        </motion.div>

        {/* Khối 3: Địa điểm gọn 2 dòng + nút Copy dạng icon gọn ở góc */}
        <motion.div
          variants={boardItemVariants}
          className="flex w-full items-center justify-between gap-[2cqw] border-t-[1.5px] border-ink pt-[2cqw] text-left"
        >
          <div className="min-w-0 flex-1">
            <p className="font-body text-[6.4cqw] leading-[1.18] font-extrabold whitespace-nowrap text-ink">
              {location.boardLine1}
            </p>
            <p className="font-body text-[5.7cqw] leading-[1.18] font-semibold whitespace-nowrap text-ink-muted">
              {location.boardLine2}
            </p>
          </div>

          <button
            type="button"
            onClick={onCopyAddress}
            aria-label={
              isCopied ? 'Đã sao chép địa chỉ' : 'Sao chép địa chỉ lễ tốt nghiệp'
            }
            title={isCopied ? 'Đã copy địa chỉ' : 'Sao chép địa chỉ'}
            className={`inline-flex h-[11.5cqw] w-[11.5cqw] shrink-0 cursor-pointer items-center justify-center rounded-[3px] border-[1.5px] border-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cobalt ${
              isCopied
                ? 'bg-cobalt text-bg-ivory'
                : 'bg-surface text-ink hover:bg-pastel-yellow'
            }`}
          >
            {isCopied ? (
              <Check
                className="h-[6cqw] w-[6cqw] text-pastel-yellow"
                aria-hidden="true"
              />
            ) : (
              <Copy className="h-[5.6cqw] w-[5.6cqw]" aria-hidden="true" />
            )}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
