import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from 'framer-motion';
import {
  CalendarPlus,
  Check,
  ChevronDown,
  GraduationCap,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import type { EventConfig } from '../../types/event';
import { downloadIcsFile } from '../../utils/calendar';
import {
  parseGuestParam,
  personalizeSpeechLines,
  type ParsedGuestInfo,
} from '../../utils/guestParam';
import {
  actionButtonVariants,
  actionsStaggerVariants,
  CHIBI_SQUASH_STRETCH,
  chibiEntranceVariants,
  chibiIdleAnimation,
  CONFETTI_COOLDOWN_MS,
  fireFlatChibiConfetti,
  headerBadgeVariants,
  SPEECH_AUTO_HIDE_MS,
  speechBubbleVariants,
  stageFrameVariants,
  toastVariants,
} from './animations';
import {
  BOARD_OVERLAY_RECT,
  CHIBI_IMAGE_DIMENSIONS,
} from './boardConfig';
import { ChibiBoardOverlay } from './ChibiBoardOverlay';
import { FloatingMotifs } from '../ui/FloatingMotifs';
import { GuestNameplate } from '../ui/GuestNameplate';
import { LogoWatermark } from '../ui/LogoWatermark';

interface ChibiStageProps {
  config: EventConfig;
  guestInfo?: ParsedGuestInfo;
  isDarkBackdrop?: boolean;
}

const IMAGE_RATIO = CHIBI_IMAGE_DIMENSIONS.width / CHIBI_IMAGE_DIMENSIONS.height;

/**
 * Chặng 1 (Hero) — Phong cách Tối Giản Editorial:
 * - Nền Trắng Ngà #FAF8F3 + dot-grid siêu mảnh (từ BackgroundStage), mép dưới là đường kẻ mảnh 2px #1D232A.
 * - Bỏ khung bo hình chữ nhật thừa quanh ảnh Chibi; áp dụng mix-blend-multiply để nhân vật hòa thẳng vào nền giấy.
 * - Nút chính Cobalt #234EC2 (chữ #FAF8F3, viền & shadow #1D232A), nút phụ Trắng #FFFFFF (viền & chữ #1D232A).
 */
export function ChibiStage({
  config,
  guestInfo: externalGuestInfo,
  isDarkBackdrop = false,
}: ChibiStageProps) {
  const { chibi, graduate, hero, location } = config;
  const shouldReduceMotion = useReducedMotion();
  const squashControls = useAnimationControls();

  const resolvedGuest = useMemo(() => {
    if (externalGuestInfo) return externalGuestInfo;
    if (typeof window === 'undefined') return parseGuestParam('');
    return parseGuestParam(window.location.search);
  }, [externalGuestInfo]);

  const { name: guestName, prefix: guestPrefix, isDebugBoard } = resolvedGuest;

  const speechLines = useMemo(
    () => personalizeSpeechLines(chibi.speechLines, guestName),
    [chibi.speechLines, guestName],
  );

  const [speechIndex, setSpeechIndex] = useState<number>(-1);
  const [isSpeechVisible, setIsSpeechVisible] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const toastTimerRef = useRef<number | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const lastConfettiAtRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (speechTimerRef.current !== null) {
        window.clearTimeout(speechTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      setIsCopied(false);
    }, 2400);
  };

  const handleCopyAddress = async () => {
    const fullAddress = `${location.room}, ${location.building}, ${location.universityName}, ${location.address}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullAddress);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = fullAddress;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      setIsCopied(true);
      showToast('Đã sao chép địa chỉ HCMUTE!');
    } catch {
      showToast('Không thể tự động sao chép, vui lòng thử lại.');
    }
  };

  const handleSaveCalendar = () => {
    downloadIcsFile(config);
    showToast('Đang tải tệp lịch (.ics)...');
  };

  const handleChibiTap = (event: MouseEvent<HTMLButtonElement>) => {
    if (!shouldReduceMotion) {
      void squashControls.start(CHIBI_SQUASH_STRETCH);
    }

      if (speechLines.length > 0) {
        setSpeechIndex((prev) => (prev + 1) % speechLines.length);
        setIsSpeechVisible(true);

        if (speechTimerRef.current !== null) {
          window.clearTimeout(speechTimerRef.current);
        }
        speechTimerRef.current = window.setTimeout(() => {
          setIsSpeechVisible(false);
        }, SPEECH_AUTO_HIDE_MS);
      }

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
            : (rect.top + rect.height * 0.45) / window.innerHeight;

        fireFlatChibiConfetti({
          x: Math.min(0.92, Math.max(0.08, x)),
          y: Math.min(0.85, Math.max(0.15, y)),
        });
      }
    };

    const activeSpeech =
    isSpeechVisible && speechIndex >= 0 && speechLines.length > 0
      ? speechLines[speechIndex % speechLines.length]
      : null;

    const enableIdleMotion = !shouldReduceMotion && !isDebugBoard;

    return (
      <div
        className={`relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden border-b-2 bg-transparent px-3 pt-6 pb-4 transition-colors duration-[450ms] sm:px-6 sm:pt-8 sm:pb-6 ${isDarkBackdrop
            ? 'border-bg-ivory/35 text-bg-ivory'
            : 'border-ink text-ink'
          }`}
      >
        {/* Watermark biểu tượng tròn HCMUTE phóng lớn lấp ló góc dưới-phải phía sau Chibi */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <LogoWatermark
            variant="light"
            rotate={-12}
            enableParallax
            className="absolute -right-24 -bottom-24 aspect-square w-[320px] sm:-right-20 sm:-bottom-24 sm:w-[440px] lg:-right-24 lg:-bottom-28 lg:w-[560px]"
          />
        </div>
        {/* Họa tiết hình học phẳng trôi nhẹ kiểu ấn phẩm Editorial */}
        <FloatingMotifs preset="hero" variant="light" paused={isDebugBoard} />

        {/* Bố cục chính Editorial: bỏ z-10 để lớp Chibi mix-blend-multiply hòa trực tiếp vào nền giấy ngà */}
        <motion.div
          variants={stageFrameVariants}
          initial="hidden"
          animate="visible"
          className="relative mx-auto flex w-full max-w-[520px] flex-1 flex-col items-center justify-between"
        >
          {/* Header ấn phẩm: Đường kẻ mảnh + Eyebrow + Badge cá nhân hóa ?to=... */}
          <motion.header
            variants={headerBadgeVariants}
            initial="hidden"
            animate="visible"
            className="flex w-full flex-col items-center gap-2 text-center"
          >
            <div
              className={`flex w-full items-center justify-between border-y-[1.5px] py-1.5 transition-colors duration-[450ms] ${isDarkBackdrop ? 'border-bg-ivory/60' : 'border-ink'
                }`}
            >
              <span
                className={`font-body text-[10px] font-extrabold tracking-[0.14em] uppercase transition-colors duration-[450ms] sm:text-[11px] ${isDarkBackdrop ? 'text-bg-ivory' : 'text-ink'
                  }`}
              >
                {hero.eyebrow}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-tag bg-coral px-2 py-0.5 font-body text-[10px] font-extrabold text-surface">
                <GraduationCap className="h-3 w-3" aria-hidden="true" />
                {graduate.classOfLabel}
              </span>
            </div>

          {/* Thẻ Nameplate Editorial 2 ngăn khi có tên khách, hoặc badge vàng 1 ngăn mặc định */}
          <div className="mt-1.5 flex max-w-full justify-center">
            <GuestNameplate
              name={guestName}
              prefix={guestPrefix}
              fallbackText={hero.defaultGuestFallback}
            />
          </div>

              {isDebugBoard ? (
                <p className="rounded-tag border border-ink bg-coral px-2.5 py-0.5 font-mono text-[10px] font-bold text-surface">
                  DEBUG BOARD ON • Chỉnh BOARD_OVERLAY_RECT trong boardConfig.ts
                </p>
              ) : null}
          </motion.header>

          {/* Khu vực trung tâm: Chibi hòa thẳng vào nền giấy #FAF8F3 (KHÔNG khung chữ nhật thừa) */}
          <div className="relative my-2 flex w-full flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {activeSpeech ? (
                <motion.div
                  key={`${speechIndex}-${activeSpeech}`}
                  role="status"
                  aria-live="polite"
                  variants={speechBubbleVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="pointer-events-none absolute -top-2 right-1 z-30 max-w-[240px] origin-bottom-left rounded-stage border-2 border-ink bg-pastel-yellow px-3 py-2 text-left font-body text-[11px] leading-snug font-extrabold text-ink shadow-solid-sm sm:-right-2 sm:max-w-[270px] sm:text-xs"
                >
                  <span>“{activeSpeech}”</span>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-[8px] left-5 h-3 w-3 rotate-45 border-r-2 border-b-2 border-ink bg-pastel-yellow"
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Tầng 1: Intro Entrance (gắn mix-blend-multiply ở tầng transform ngoài cùng để khử hoàn toàn nền trắng hình chữ nhật) */}
            <motion.div
              variants={chibiEntranceVariants}
              initial="hidden"
              animate="visible"
              style={{
                aspectRatio: `${CHIBI_IMAGE_DIMENSIONS.width} / ${CHIBI_IMAGE_DIMENSIONS.height}`,
                width: `min(100%, 480px, calc(71svh * ${IMAGE_RATIO}))`,
              }}
              className="max-h-[84svh] max-w-[440px] mix-blend-multiply md:max-w-[480px]"
            >
              {/* Tầng 2: Idle Loop cực nhẹ quanh tâm xoay ở đáy nhân vật */}
              <motion.div
                animate={enableIdleMotion ? chibiIdleAnimation : undefined}
                className="h-full w-full origin-bottom"
              >
                {/* Tầng 3: Tap Squash-and-Stretch — nền trong suốt hoàn toàn, Chibi tiệp vào giấy ngà */}
                <motion.div
                  animate={squashControls}
                  className="relative h-full w-full origin-bottom bg-transparent"
                >
                  <img
                    src={chibi.poses.hero || chibi.imageSrc}
                    alt={chibi.poseAlts.hero || chibi.imageAlt}
                    width={CHIBI_IMAGE_DIMENSIONS.width}
                    height={CHIBI_IMAGE_DIMENSIONS.height}
                    decoding="async"
                    className="block h-full w-full object-contain mix-blend-multiply select-none"
                  />

                  <button
                    type="button"
                    onClick={handleChibiTap}
                    aria-label="Chạm vào nhân vật Chibi để nghe lời nhắn vui và bắn pháo giấy"
                    className="absolute inset-x-0 top-0 z-10 h-[62%] cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-cobalt"
                  >
                    <span className="sr-only">
                      Chạm vào Chibi để đổi câu thoại
                    </span>
                  </button>

                  {!activeSpeech ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 right-2 z-10 inline-flex items-center gap-1 rounded-badge border-[1.5px] border-ink bg-pastel-yellow px-2.5 py-0.5 font-body text-[10px] font-extrabold text-ink shadow-solid-sm"
                    >
                      <MessageCircle className="h-3 w-3" />
                      Chạm Chibi
                    </span>
                  ) : null}

                  <ChibiBoardOverlay
                    config={config}
                    rect={BOARD_OVERLAY_RECT}
                    debugMode={isDebugBoard}
                    isCopied={isCopied}
                    onCopyAddress={handleCopyAddress}
                  />
                </motion.div>
              </motion.div>
            </motion.div>
          </div>

          {/* Cụm 2 nút hành động: chính Cobalt (#234EC2) & phụ Trắng (#FFFFFF) */}
          <footer className="w-full">
            <motion.div
              variants={actionsStaggerVariants}
              initial="hidden"
              animate="visible"
              className="grid w-full grid-cols-2 gap-2.5 sm:gap-3"
            >
              <motion.a
                variants={actionButtonVariants}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                href={location.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-card border-2 border-ink bg-cobalt px-3 py-2.5 font-body text-xs font-extrabold text-bg-ivory shadow-solid-md transition-colors hover:bg-cobalt-dark sm:text-sm"
              >
                <MapPin
                  className="h-4 w-4 shrink-0 text-pastel-yellow"
                  aria-hidden="true"
                />
                <span>Xem đường đi</span>
              </motion.a>

              <motion.button
                type="button"
                variants={actionButtonVariants}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                onClick={handleSaveCalendar}
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-ink bg-surface px-3 py-2.5 font-body text-xs font-extrabold text-ink shadow-solid-md transition-colors hover:bg-pastel-yellow sm:text-sm"
              >
                <CalendarPlus
                  className="h-4 w-4 shrink-0 text-cobalt"
                  aria-hidden="true"
                />
                <span>Lưu lịch</span>
              </motion.button>
            </motion.div>

            <a
              href="#schedule"
              onClick={(event) => {
                event.preventDefault();
                document.getElementById('schedule')?.scrollIntoView({
                  behavior: shouldReduceMotion ? 'auto' : 'smooth',
                  block: 'start',
                });
              }}
              className={`mt-4 flex cursor-pointer items-center justify-center gap-1 font-body text-[11px] font-bold tracking-[0.1em] uppercase transition-colors duration-[450ms] ${isDarkBackdrop
                  ? 'text-bg-ivory/85 hover:text-pastel-yellow'
                  : 'text-ink-muted hover:text-cobalt'
                }`}
            >
              <span>{hero.scrollHint}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-colors duration-[450ms] ${isDarkBackdrop ? 'text-pastel-yellow' : 'text-cobalt'
                  }`}
                aria-hidden="true"
              />
            </a>
          </footer>
        </motion.div>

        {/* Toast phản hồi phẳng khi copy địa chỉ hoặc tải lịch */}
        <AnimatePresence>
          {toastMessage ? (
            <motion.div
              key="stage-toast"
              role="status"
              aria-live="polite"
              variants={toastVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-badge border-2 border-ink bg-ink px-4 py-2 font-body text-xs font-extrabold whitespace-nowrap text-bg-ivory shadow-solid-sm sm:text-sm"
            >
              <Check
                className="h-4 w-4 shrink-0 text-pastel-yellow"
                aria-hidden="true"
              />
              <span>{toastMessage}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    );
  }
