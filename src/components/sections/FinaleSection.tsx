import { useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  CalendarPlus,
  Camera,
  CheckCircle2,
  GraduationCap,
  Heart,
  PartyPopper,
  Sparkles,
} from 'lucide-react';
import type { EventConfig } from '../../types/event';
import { downloadIcsFile } from '../../utils/calendar';
import {
  parseGuestParam,
  type ParsedGuestInfo,
} from '../../utils/guestParam';
import {
  CONFETTI_COOLDOWN_MS,
  fireFlatChibiConfetti,
} from '../ChibiStage/animations';
import {
  ChibiPoseBadge,
  ScrollRevealItem,
  ScrollRevealSection,
} from '../scrollytelling';
import { FloatingMotifs } from '../ui/FloatingMotifs';
import { LogoWatermark } from '../ui/LogoWatermark';
import { CountdownSlot } from './CountdownSlot';
import { GallerySlot } from './GallerySlot';
import { GuestbookSlot } from './GuestbookSlot';
import { RsvpSlot } from './RsvpSlot';

interface FinaleSectionProps {
  config: EventConfig;
  guestInfo?: ParsedGuestInfo;
  isDarkBackdrop?: boolean;
}

const RSVP_STORAGE_KEY = 'moi-tot-nghiep:confirmed-rsvp:v1';

function readStoredConfirmation(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(RSVP_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveStoredConfirmation(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RSVP_STORAGE_KEY, 'true');
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage ở chế độ ẩn danh
  }
}

/**
 * Chặng 5 (Finale) — Đảo ngược tương phản sang nền tối Đen Mực (#1D232A):
 * - Chữ chính #FAF8F3; Chibi đặt trong thẻ bưu thiếp #FAF8F3 viền gọn để không chìm viền đen.
 * - Nút "Xác nhận sẽ tới!" nền #FDE28A chữ #1D232A; nút "Lưu lịch" nền #234EC2 chữ #FAF8F3.
 * - Con dấu "ĐÃ CHỐT KÈO" dùng Đỏ San Hô #D64E40; confetti lấy đúng 4 màu Editorial.
 */
export function FinaleSection({
  config,
  guestInfo: externalGuestInfo,
  isDarkBackdrop = true,
}: FinaleSectionProps) {
  const { finale, graduate, chibi, schedule, location, featureFlags } = config;
  const shouldReduceMotion = useReducedMotion();

  const resolvedGuest = useMemo(() => {
    if (externalGuestInfo) return externalGuestInfo;
    if (typeof window === 'undefined') return parseGuestParam('');
    return parseGuestParam(window.location.search);
  }, [externalGuestInfo]);

  const guestName = resolvedGuest.name;
  const guestPrefix = resolvedGuest.prefix;

  const [isConfirmed, setIsConfirmed] = useState<boolean>(() =>
    readStoredConfirmation(),
  );
  const lastConfettiAtRef = useRef<number>(0);

  const handleConfirmAttendance = (event: MouseEvent<HTMLButtonElement>) => {
    setIsConfirmed(true);
    saveStoredConfirmation();

    const now = Date.now();
    if (
      !shouldReduceMotion &&
      now - lastConfettiAtRef.current >= CONFETTI_COOLDOWN_MS
    ) {
      lastConfettiAtRef.current = now;
      const rect = event.currentTarget.getBoundingClientRect();
      const x =
        event.clientX > 0
          ? event.clientX / window.innerWidth
          : (rect.left + rect.width / 2) / window.innerWidth;
      const y =
        event.clientY > 0
          ? event.clientY / window.innerHeight
          : (rect.top + rect.height / 2) / window.innerHeight;

      fireFlatChibiConfetti({
        x: Math.min(0.9, Math.max(0.1, x)),
        y: Math.min(0.85, Math.max(0.15, y)),
      });
    }
  };

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <ScrollRevealSection
      sectionId="finale"
      ariaLabel="Chốt kèo tham dự và lời kết"
      backdropSlot={
        <>
          <LogoWatermark
            variant="dark"
            rotate={-8}
            className="absolute -bottom-24 -left-24 aspect-square w-[340px] sm:-left-20 sm:w-[440px] lg:inset-0 lg:m-auto lg:w-[540px]"
          />
          <FloatingMotifs preset="finale" variant="dark" />
        </>
      }
      className="text-bg-ivory"
    >
      <div className="flex flex-col gap-5">
        <ScrollRevealItem>
          <article
            className={`relative border-2 p-5 text-center transition-colors duration-[450ms] sm:p-6 ${
              isDarkBackdrop
                ? 'border-bg-ivory/85 bg-transparent'
                : 'border-ink bg-ink shadow-solid-md'
            }`}
          >
            <div className="stamp-dots-ivory w-full" aria-hidden="true" />

            {/* Nhân vật Chibi tư thế ăn mừng đặt trong thẻ bưu thiếp #FAF8F3 — con dấu đỏ dập gọn ở góc dưới-phải khung ảnh, không che bong bóng thoại */}
            <div className="mt-5">
              <ChibiPoseBadge
                src={chibi.poses.finale}
                fallbackSrc={chibi.poses.hero}
                alt={chibi.poseAlts.finale}
                caption={
                  finale.postEventMode ? undefined : chibi.poseCaptions.finale
                }
                layout="portrait"
                surface="on-dark"
                entryRotate={-3}
                stampOverlay={
                  <AnimatePresence>
                    {!finale.postEventMode && isConfirmed ? (
                      <motion.div
                        key="chot-keo-stamp"
                        role="status"
                        aria-live="polite"
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1, scale: 1, rotate: -10 }
                            : { opacity: 0, scale: 2.25, rotate: -22 }
                        }
                        animate={{ opacity: 1, scale: 1, rotate: -10 }}
                        transition={{
                          type: 'spring',
                          stiffness: 430,
                          damping: 20,
                          mass: 0.9,
                        }}
                        className="pointer-events-none absolute -right-4 -bottom-2.5 z-20 origin-center border-[3px] border-coral bg-bg-ivory p-1 shadow-solid-sm sm:-right-6"
                      >
                        <div className="border-[1.5px] border-dashed border-coral px-2 py-0.5 text-center text-coral">
                          <p className="font-headline text-base leading-none font-extrabold tracking-wide whitespace-nowrap uppercase sm:text-lg">
                            ĐÃ CHỐT KÈO
                          </p>
                          <p className="mt-0.5 font-mono text-[8px] leading-none font-bold whitespace-nowrap uppercase">
                            {schedule.dateISO} • {location.universityShortName}
                          </p>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                }
              />
            </div>

            {/* Nhãn cá nhân hóa theo ?to=... */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-tag bg-coral px-2.5 py-0.5 font-body text-[11px] font-extrabold text-surface uppercase">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                {graduate.wordmarkName} • {graduate.classOfLabel}
              </span>

              {guestName ? (
                <span className="inline-flex max-w-full items-center gap-1 rounded-tag border-[1.5px] border-ink bg-pastel-yellow px-2.5 py-0.5 font-body text-[11px] font-extrabold text-ink">
                  <Sparkles
                    className="h-3 w-3 shrink-0 text-coral"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {guestPrefix}: {guestName}
                  </span>
                </span>
              ) : null}
            </div>

            {/* Tiêu đề 2 dòng cân đối, không bị rớt chữ "MŨ!" lẻ loi */}
            <h2 className="mt-3 font-headline text-4xl leading-[1.06] font-extrabold tracking-[-0.02em] text-bg-ivory uppercase sm:text-5xl">
              {finale.postEventMode ? (
                finale.postEventHeadline
              ) : (
                <>
                  <span className="block">HẸN GẶP BẠN</span>
                  <span className="block whitespace-nowrap">NGÀY TUNG MŨ!</span>
                </>
              )}
            </h2>

            <p className="mt-3 font-body text-sm leading-relaxed font-medium text-bg-ivory/90">
              {guestName ? (
                <>
                  Cảm ơn{' '}
                  <strong className="font-extrabold text-pastel-yellow">
                    {guestName}
                  </strong>{' '}
                  đã đồng hành cùng mình!{' '}
                </>
              ) : null}
              {finale.postEventMode ? finale.postEventMessage : finale.message}
            </p>

            {/* Cụm nút hành động chính */}
            {finale.postEventMode ? (
              <div className="mt-6 flex flex-col gap-2.5">
                <motion.a
                  href={finale.albumUrl}
                  target="_blank"
                  rel="noreferrer"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-card border-2 border-bg-ivory bg-pastel-yellow px-4 py-3 font-body text-sm font-extrabold text-ink transition-colors hover:bg-bg-ivory sm:text-base"
                >
                  <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{finale.albumButtonLabel}</span>
                </motion.a>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {/* Nút Xác nhận sẽ tới! — Vàng Pastel #FDE28A chữ Đen Mực #1D232A */}
                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                  onClick={handleConfirmAttendance}
                  className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-bg-ivory bg-pastel-yellow px-4 py-2.5 font-body text-sm font-extrabold text-ink transition-colors hover:bg-bg-ivory"
                >
                  {isConfirmed ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-coral"
                      aria-hidden="true"
                    />
                  ) : (
                    <PartyPopper
                      className="h-4 w-4 shrink-0 text-coral"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {isConfirmed ? 'Bắn pháo tiếp!' : 'Xác nhận sẽ tới!'}
                  </span>
                </motion.button>

                {/* Nút Lưu lịch — Xanh Cobalt #234EC2 chữ Trắng Ngà #FAF8F3 */}
                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                  onClick={() => downloadIcsFile(config)}
                  className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-bg-ivory bg-cobalt px-4 py-2.5 font-body text-sm font-extrabold text-bg-ivory transition-colors hover:bg-cobalt-dark"
                >
                  <CalendarPlus
                    className="h-4 w-4 shrink-0 text-pastel-yellow"
                    aria-hidden="true"
                  />
                  <span>Lưu vào lịch (.ics)</span>
                </motion.button>
              </div>
            )}

            {/* Nút phụ quay lại đầu trang */}
            <button
              type="button"
              onClick={handleBackToTop}
              className="mt-3 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-card border-[1.5px] border-bg-ivory/75 bg-transparent px-4 py-2 font-body text-xs font-extrabold text-bg-ivory uppercase transition-colors hover:bg-bg-ivory hover:text-ink"
            >
              <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Quay lại đầu trang</span>
            </button>

            <div className="mt-5 border-t border-bg-ivory/25 pt-3">
              <p className="flex items-center justify-center gap-1.5 font-body text-[11px] font-semibold text-bg-ivory/90">
                <span>Hẹn gặp tại {location.universityShortName}</span>
                <Heart
                  className="h-3.5 w-3.5 fill-coral text-coral"
                  aria-hidden="true"
                />
              </p>
            </div>
          </article>
        </ScrollRevealItem>

        {/* Các slot module mở rộng chờ gắn sau qua eventConfig.featureFlags */}
        {featureFlags.countdown ? <CountdownSlot schedule={schedule} /> : null}
        {featureFlags.rsvp ? <RsvpSlot graduate={graduate} /> : null}
        {featureFlags.guestbook ? <GuestbookSlot /> : null}
        {featureFlags.gallery ? <GallerySlot /> : null}
      </div>
    </ScrollRevealSection>
  );
}
