import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Car,
  Check,
  Copy,
  ExternalLink,
  Hand,
  Lock,
  MapPin,
} from 'lucide-react';
import type { EventConfig } from '../../types/event';
import { toastVariants } from '../ChibiStage/animations';
import {
  ChibiPoseBadge,
  ScrollRevealItem,
  ScrollRevealSection,
} from '../scrollytelling';

interface LocationSectionProps {
  config: EventConfig;
  isDarkBackdrop?: boolean;
}

/**
 * Chặng 3 (Location) — Ảnh trường báo chí Monochrome/Duotone (#1D232A + #234EC2):
 * - Khung bưu thiếp Google Maps & thẻ địa chỉ dùng nền #FAF8F3, viền dày #1D232A + solid shadow #1D232A.
 * - Nút CTA chính màu Cobalt #234EC2 chữ #FAF8F3; nhãn dán nổi bật dùng Đỏ San Hô #D64E40 / Vàng Pastel #FDE28A.
 */
export function LocationSection({
  config,
  isDarkBackdrop = true,
}: LocationSectionProps) {
  const { location, chibi } = config;
  const [isMapInteractive, setIsMapInteractive] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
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
      showToast('Đã sao chép địa chỉ hội trường!');
    } catch {
      showToast('Không thể sao chép tự động, vui lòng thử lại.');
    }
  };

  return (
    <ScrollRevealSection
      sectionId="location"
      ariaLabel="Địa điểm tổ chức lễ tốt nghiệp"
      containerClassName="max-w-[480px] lg:max-w-[960px]"
      className={`border-b-2 pt-24 pb-10 transition-colors duration-[450ms] lg:py-12 ${
        isDarkBackdrop
          ? 'border-bg-ivory/35 text-bg-ivory'
          : 'border-ink text-ink'
      }`}
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-10">
        {/* Cột Chibi cầm bản đồ bên TRÁI desktop để bàn tay chỉ phải hướng trực tiếp vào bản đồ */}
        <div className="lg:sticky lg:top-16">
          <ChibiPoseBadge
            src={chibi.poses.location}
            fallbackSrc={chibi.poses.hero}
            alt={chibi.poseAlts.location}
            badgeLabel="Dẫn Đường HCMUTE"
            caption={chibi.poseCaptions.location}
            layout="responsive-split"
            surface="on-dark"
            entryRotate={-3}
          />
        </div>

        {/* Cột nội dung chính bên PHẢI desktop: Thông tin trường, gửi xe, Google Maps & CTA */}
        <div className="flex flex-col gap-3.5 sm:gap-4 lg:gap-3.5">
          {/* 1. Tiêu đề chặng */}
          <ScrollRevealItem className="text-center lg:text-left">
            <span className="inline-block rounded-tag border-2 border-ink bg-coral px-3 py-0.5 font-body text-[11px] font-extrabold tracking-[0.14em] text-surface uppercase shadow-solid-sm">
              Chặng 03 • Điểm Hẹn {location.universityShortName}
            </span>
            <h2
              className={`mt-2.5 font-headline text-4xl leading-[1.06] font-extrabold tracking-[-0.02em] uppercase transition-colors duration-[450ms] sm:text-5xl ${
                isDarkBackdrop ? 'text-bg-ivory' : 'text-ink'
              }`}
            >
              Bản Đồ & Hướng Dẫn Tới Trường
            </h2>
          </ScrollRevealItem>

          {/* 2. Thẻ thông tin trường, tòa nhà/hội trường — nền #FAF8F3 viền #1D232A */}
          <ScrollRevealItem>
            <article className="border-2 border-ink bg-bg-ivory p-4 text-ink shadow-solid-md sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-body text-[11px] font-extrabold tracking-[0.12em] text-coral uppercase">
                    {location.universityShortName} • Địa Điểm Chính Thức
                  </p>
                  <h3 className="mt-1 font-body text-base leading-snug font-extrabold text-ink sm:text-lg">
                    {location.universityName}
                  </h3>
                  <p className="mt-1.5 flex items-start gap-1.5 font-body text-sm font-bold text-cobalt">
                    <Building2
                      className="mt-0.5 h-4 w-4 shrink-0 text-coral"
                      aria-hidden="true"
                    />
                    <span>
                      {location.room} • {location.building}
                    </span>
                  </p>
                  <p className="mt-1 font-body text-xs leading-relaxed font-medium text-ink-muted sm:text-sm">
                    {location.address}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  aria-label="Sao chép địa chỉ địa điểm tổ chức"
                  className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-card border-2 border-ink px-3.5 py-2 font-body text-xs font-extrabold shadow-solid-sm transition-colors active:translate-x-[2px] active:translate-y-[2px] ${
                    isCopied
                      ? 'bg-cobalt text-bg-ivory'
                      : 'bg-pastel-yellow text-ink hover:bg-surface'
                  }`}
                >
                  {isCopied ? (
                    <Check
                      className="h-4 w-4 shrink-0 text-pastel-yellow"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isCopied ? 'Đã copy địa chỉ' : 'Copy địa chỉ'}</span>
                </button>
              </div>
            </article>
          </ScrollRevealItem>

          {/* 3. Thẻ lưu ý cổng vào & bãi gửi xe */}
          <ScrollRevealItem>
            <aside
              aria-label="Lưu ý cổng vào và bãi gửi xe"
              className="flex flex-col gap-2 border-2 border-ink bg-bg-ivory p-3.5 text-ink shadow-solid-md sm:flex-row sm:items-start sm:gap-3 sm:p-4"
            >
              <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-tag border-[1.5px] border-ink bg-pastel-yellow px-2.5 py-1 font-body text-[11px] font-extrabold tracking-wide text-ink uppercase">
                <Car className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
                Cổng & Gửi Xe
              </span>
              <p className="font-body text-xs leading-relaxed font-medium text-ink-muted sm:text-sm">
                {location.parkingNote}
              </p>
            </aside>
          </ScrollRevealItem>

          {/* 4. Khung Google Maps kiểu bưu thiếp phẳng (#FAF8F3 + viền dày #1D232A) */}
          <ScrollRevealItem>
            <div className="relative pt-3">
              <span className="absolute top-0 left-3 z-20 inline-flex -rotate-2 items-center gap-1 rounded-tag border-2 border-ink bg-coral px-2.5 py-1 font-body text-[10px] font-extrabold tracking-[0.12em] text-surface uppercase shadow-solid-sm sm:left-4 sm:text-[11px]">
                <MapPin
                  className="h-3 w-3 text-pastel-yellow"
                  aria-hidden="true"
                />
                Vị Trí Hội Trường
              </span>

              <div className="border-[3px] border-ink bg-bg-ivory p-2.5 pt-4 shadow-solid-md sm:p-3.5 sm:pt-5">
                <div
                  aria-hidden="true"
                  className="mb-2 flex items-center justify-between gap-2 border-b-[1.5px] border-dashed border-ink pb-1.5"
                >
                  <span className="font-mono text-[10px] font-bold tracking-wider text-ink uppercase">
                    POSTCARD • {location.universityShortName} MAP
                  </span>
                  <span className="font-mono text-[10px] font-bold text-coral uppercase">
                    01 VÕ VĂN NGÂN
                  </span>
                </div>

                <div className="relative aspect-[4/3] w-full overflow-hidden border-2 border-ink bg-surface md:aspect-[16/9] lg:max-h-[285px]">
                  <iframe
                    title={`Bản đồ ${location.universityName}`}
                    src={location.googleMapsEmbedSrc}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className={`block h-full w-full border-0 ${
                      isMapInteractive
                        ? 'pointer-events-auto'
                        : 'pointer-events-none'
                    }`}
                  />

                  {!isMapInteractive ? (
                    <button
                      type="button"
                      onClick={() => setIsMapInteractive(true)}
                      aria-label="Chạm để mở khóa tương tác bản đồ Google Maps"
                      className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-ink/15 p-3 transition-colors hover:bg-ink/10 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-cobalt"
                    >
                      <span className="inline-flex items-center gap-2 rounded-badge border-2 border-ink bg-surface px-3.5 py-2 font-body text-xs font-extrabold text-ink shadow-solid-sm sm:text-sm">
                        <Hand
                          className="h-4 w-4 shrink-0 text-cobalt"
                          aria-hidden="true"
                        />
                        <span>Chạm để tương tác bản đồ</span>
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsMapInteractive(false)}
                      aria-label="Khóa bản đồ để tiếp tục cuộn trang dễ dàng"
                      className="absolute top-2.5 right-2.5 z-10 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-badge border-2 border-bg-ivory bg-ink px-3 py-1.5 font-body text-xs font-extrabold text-bg-ivory shadow-solid-sm transition-colors hover:bg-coral"
                    >
                      <Lock
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Khóa bản đồ</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </ScrollRevealItem>

          {/* 5. Nút hành động lớn Cobalt #234EC2 */}
          <ScrollRevealItem>
            <a
              href={location.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-card border-2 border-ink bg-cobalt px-4 py-3 font-body text-sm font-extrabold text-bg-ivory shadow-solid-md transition-colors hover:bg-cobalt-dark active:translate-x-[2px] active:translate-y-[2px] sm:text-base"
            >
              <MapPin
                className="h-5 w-5 shrink-0 text-pastel-yellow"
                aria-hidden="true"
              />
              <span>Mở chỉ đường trên Google Maps</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </ScrollRevealItem>
        </div>
      </div>

      {/* Toast phản hồi phẳng khi copy địa chỉ */}
      <AnimatePresence>
        {toastMessage ? (
          <motion.div
            key="location-toast"
            role="status"
            aria-live="polite"
            variants={toastVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-badge border-2 border-bg-ivory bg-ink px-4 py-2 font-body text-xs font-extrabold whitespace-nowrap text-bg-ivory shadow-solid-sm sm:text-sm"
          >
            <Check
              className="h-4 w-4 shrink-0 text-pastel-yellow"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </ScrollRevealSection>
  );
}
