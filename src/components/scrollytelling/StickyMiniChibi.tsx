import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import type { ChibiStageConfig, StorySectionId } from '../../types/event';
import { personalizeSpeechLines } from '../../utils/guestParam';
import { SPEECH_AUTO_HIDE_MS, speechBubbleVariants } from '../ChibiStage/animations';

interface StickyMiniChibiProps {
  chibi: ChibiStageConfig;
  guestName?: string | null;
  activeSection: StorySectionId;
  visible: boolean;
}

function getPoseForSection(
  chibi: ChibiStageConfig,
  section: StorySectionId,
): string {
  switch (section) {
    case 'schedule':
      return chibi.poses.schedule;
    case 'location':
      return chibi.poses.location;
    case 'finale':
      return chibi.poses.finale;
    default:
      return chibi.poses.hero;
  }
}

/**
 * Phiên bản Chibi mini gắn góc màn hình dưới phải khi cuộn qua Section 1:
 * - Đổi tư thế ảnh theo chặng đang xem (fallback về chibi-board.webp).
 * - Bấm vào đầu Chibi để bật bong bóng câu thoại Vàng Pastel (tự ẩn sau ~3s).
 * - Có nút mũi tên phẳng nhảy nhanh về đầu trang.
 */
export function StickyMiniChibi({
  chibi,
  guestName = null,
  activeSection,
  visible,
}: StickyMiniChibiProps) {
  const shouldReduceMotion = useReducedMotion();
  const [speechIndex, setSpeechIndex] = useState<number>(-1);
  const [isSpeechVisible, setIsSpeechVisible] = useState<boolean>(false);
  const speechTimerRef = useRef<number | null>(null);

  const speechLines = useMemo(
    () => personalizeSpeechLines(chibi.speechLines, guestName),
    [chibi.speechLines, guestName],
  );

  const desiredSrc = getPoseForSection(chibi, activeSection);
  const [avatarSrc, setAvatarSrc] = useState<string>(desiredSrc);

  useEffect(() => {
    setAvatarSrc(desiredSrc);
  }, [desiredSrc]);

  useEffect(() => {
    return () => {
      if (speechTimerRef.current !== null) {
        window.clearTimeout(speechTimerRef.current);
      }
    };
  }, []);

  const handleMiniChibiClick = () => {
    if (speechLines.length === 0) return;
    setSpeechIndex((prev) => (prev + 1) % speechLines.length);
    setIsSpeechVisible(true);

    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
    }
    speechTimerRef.current = window.setTimeout(() => {
      setIsSpeechVisible(false);
    }, SPEECH_AUTO_HIDE_MS);
  };

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  const activeSpeech =
    isSpeechVisible && speechIndex >= 0 && speechLines.length > 0
      ? speechLines[speechIndex % speechLines.length]
      : null;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.aside
          aria-label="Trợ lý Chibi góc màn hình"
          initial={{ opacity: 0, y: 20, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.88 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-3 bottom-4 z-40 flex flex-col items-end gap-2 sm:right-5 sm:bottom-6"
        >
          <AnimatePresence mode="wait">
            {activeSpeech ? (
              <motion.div
                key={`mini-speech-${speechIndex}`}
                role="status"
                aria-live="polite"
                variants={speechBubbleVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="relative max-w-[220px] rounded-stage border-2 border-ink bg-pastel-yellow px-3 py-2 text-left font-body text-[11px] leading-snug font-extrabold text-ink shadow-solid-sm"
              >
                <span>“{activeSpeech}”</span>
                <span
                  aria-hidden="true"
                  className="absolute right-5 -bottom-[7px] h-3 w-3 rotate-45 border-r-2 border-b-2 border-ink bg-pastel-yellow"
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={handleScrollTop}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              aria-label="Quay về đầu trang"
              title="Về đầu trang"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-badge border-2 border-ink bg-surface text-ink shadow-solid-sm transition-colors hover:bg-pastel-yellow"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              onClick={handleMiniChibiClick}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
              aria-label="Chạm Chibi mini để xem câu thoại vui"
              title="Chạm để nghe lời nhắn vui"
              className="h-12 w-12 cursor-pointer overflow-hidden rounded-badge border-2 border-ink bg-bg-ivory p-0.5 shadow-solid-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            >
              <img
                src={avatarSrc}
                alt=""
                onError={() => {
                  if (avatarSrc !== chibi.poses.hero) {
                    setAvatarSrc(chibi.poses.hero);
                  }
                }}
                decoding="async"
                className="h-full w-full scale-125 object-cover object-top mix-blend-multiply select-none"
              />
            </motion.button>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
