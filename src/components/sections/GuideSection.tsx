import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Copy, LifeBuoy, PhoneCall, Shirt } from 'lucide-react';
import type { EventConfig } from '../../types/event';
import { toastVariants } from '../ChibiStage/animations';
import {
  ScrollRevealItem,
  ScrollRevealSection,
} from '../scrollytelling';
import { FloatingMotifs } from '../ui/FloatingMotifs';
import { LogoWatermark } from '../ui/LogoWatermark';

interface GuideSectionProps {
  config: EventConfig;
  isDarkBackdrop?: boolean;
}

/**
 * Chặng 4 (Guide) — Trở lại nền sáng Trắng Ngà (#FAF8F3):
 * - Các thẻ Dresscode & Liên hệ dùng nền #FFFFFF viền #1D232A + solid shadow #1D232A.
 * - Các nút gọi nhanh dùng Cobalt #234EC2 (liên hệ chính) và Vàng Pastel #FDE28A (bạn hỗ trợ).
 */
export function GuideSection({
  config,
  isDarkBackdrop = false,
}: GuideSectionProps) {
  const { guide } = config;
  const shouldReduceMotion = useReducedMotion();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyPhone = async (
    id: string,
    name: string,
    phoneDisplay: string,
  ) => {
    const cleanNumber = phoneDisplay.replace(/\s+/g, '');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(cleanNumber);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = cleanNumber;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      setCopiedId(id);
      setToastMessage(`Đã sao chép SĐT ${name}: ${phoneDisplay}`);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopiedId(null);
        setToastMessage(null);
      }, 2400);
    } catch {
      setToastMessage(
        'Không thể sao chép tự động, vui lòng bấm nút gọi trực tiếp.',
      );
    }
  };

  return (
    <ScrollRevealSection
      sectionId="guide"
      ariaLabel="Cẩm nang dự lễ, dresscode và liên hệ cứu trợ"
      backdropSlot={
        <>
          <LogoWatermark
            variant="light"
            rotate={12}
            enableParallax
            className="absolute top-10 -left-24 aspect-square w-[280px] sm:-left-20 sm:w-[360px] lg:-left-24 lg:w-[460px]"
          />
          <FloatingMotifs preset="guide" variant="light" />
        </>
      }
      className={`border-b-2 transition-colors duration-[450ms] ${
        isDarkBackdrop
          ? 'border-bg-ivory/35 text-bg-ivory'
          : 'border-ink text-ink'
      }`}
    >
      <div className="flex flex-col gap-5">
        {/* Tiêu đề chặng — tự động nổi bật sáng trên nền tối trước khi chuyển sang nền #FAF8F3 */}
        <ScrollRevealItem className="text-center">
          <span
            className={`inline-block rounded-tag border-2 px-3 py-0.5 font-body text-[11px] font-extrabold tracking-[0.14em] uppercase transition-colors duration-[450ms] ${
              isDarkBackdrop
                ? 'border-ink bg-pastel-yellow text-ink shadow-solid-sm'
                : 'border-ink bg-ink text-bg-ivory'
            }`}
          >
            Chặng 04 • Cẩm Nang Dự Lễ
          </span>
          <h2
            className={`mt-2.5 font-headline text-4xl leading-[1.06] font-extrabold tracking-[-0.02em] uppercase transition-colors duration-[450ms] sm:text-5xl ${
              isDarkBackdrop ? 'text-bg-ivory' : 'text-ink'
            }`}
          >
            Dresscode & Lạc Đường Alo Ngay
          </h2>
        </ScrollRevealItem>

        {/* Khối 1: Bảng màu in ấn Dresscode trên thẻ #FFFFFF viền #1D232A */}
        <ScrollRevealItem>
          <article className="border-2 border-ink bg-surface p-4 shadow-solid-md sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-ink pb-2.5">
              <span className="inline-flex items-center gap-1 rounded-tag border-[1.5px] border-ink bg-pastel-yellow px-2.5 py-0.5 font-body text-[11px] font-extrabold text-ink uppercase">
                <Shirt className="h-3.5 w-3.5" aria-hidden="true" />
                Bảng Màu Dresscode
              </span>
              <span className="font-mono text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                EDITORIAL SWATCH • 2026
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {guide.dresscodeColors.map((swatch, idx) => (
                <div
                  key={swatch.hex}
                  className="flex flex-col border-2 border-ink bg-bg-ivory shadow-solid-sm"
                >
                  <div
                    style={{ backgroundColor: swatch.hex }}
                    className="relative h-14 w-full border-b-2 border-ink"
                    aria-hidden="true"
                  >
                    <span className="absolute right-1 bottom-1 border border-ink bg-surface px-1 py-0.5 font-mono text-[9px] leading-none font-extrabold text-ink">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="p-2 text-left">
                    <p className="font-body text-xs leading-tight font-extrabold text-ink">
                      {swatch.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] font-bold text-ink-muted uppercase">
                      {swatch.hex}
                    </p>
                    {swatch.note ? (
                      <p className="mt-0.5 font-body text-[10px] leading-tight font-medium text-ink-muted">
                        {swatch.note}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3.5 border-l-[3px] border-cobalt bg-bg-ivory-alt px-3 py-2 font-body text-xs leading-relaxed font-medium text-ink-muted sm:text-sm">
              {guide.dresscodeSummary}
            </p>
          </article>
        </ScrollRevealItem>

        {/* Khối 2: Lạc đường alo ngay trên thẻ #FFFFFF viền #1D232A */}
        <ScrollRevealItem>
          <article className="border-2 border-ink bg-surface p-4 shadow-solid-md sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-ink pb-2.5">
              <span className="inline-flex items-center gap-1 rounded-tag bg-coral px-2.5 py-0.5 font-body text-[11px] font-extrabold text-surface uppercase">
                <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
                Lạc Đường Alo Ngay
              </span>
              <span className="font-body text-[11px] font-bold text-ink-muted">
                Bấm gọi hoặc copy nhanh
              </span>
            </div>

            <div className="mt-3 flex flex-col divide-y-[1.5px] divide-ink">
              {guide.rescueContacts.map((person, index) => {
                const isThisCopied = copiedId === person.id;
                const isPrimaryContact = index === 0;

                return (
                  <div
                    key={person.id}
                    className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="font-body text-[11px] font-extrabold tracking-wide text-coral uppercase">
                        {person.role}
                      </p>
                      <p className="font-body text-base font-extrabold text-ink">
                        {person.name}
                      </p>
                      {person.note ? (
                        <p className="mt-0.5 font-body text-xs leading-snug font-medium text-ink-muted">
                          {person.note}
                        </p>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <motion.a
                        href={person.phoneHref}
                        whileTap={
                          shouldReduceMotion ? undefined : { scale: 0.96 }
                        }
                        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-card border-2 border-ink px-3 py-2 font-body text-xs font-extrabold shadow-solid-sm transition-colors sm:text-sm ${
                          isPrimaryContact
                            ? 'bg-cobalt text-bg-ivory hover:bg-cobalt-dark'
                            : 'bg-pastel-yellow text-ink hover:bg-bg-ivory-alt'
                        }`}
                      >
                        <PhoneCall
                          className={`h-4 w-4 shrink-0 ${
                            isPrimaryContact ? 'text-pastel-yellow' : 'text-coral'
                          }`}
                          aria-hidden="true"
                        />
                        <span>Gọi {person.phoneDisplay}</span>
                      </motion.a>

                      <motion.button
                        type="button"
                        whileTap={
                          shouldReduceMotion ? undefined : { scale: 0.94 }
                        }
                        onClick={() =>
                          handleCopyPhone(
                            person.id,
                            person.name,
                            person.phoneDisplay,
                          )
                        }
                        aria-label={`Sao chép số điện thoại của ${person.name}`}
                        className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-card border-2 border-ink px-3 py-2 font-body text-xs font-extrabold shadow-solid-sm transition-colors ${
                          isThisCopied
                            ? 'bg-cobalt text-bg-ivory'
                            : 'bg-surface text-ink hover:bg-pastel-yellow'
                        }`}
                      >
                        {isThisCopied ? (
                          <Check
                            className="h-4 w-4 shrink-0 text-pastel-yellow"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>{isThisCopied ? 'Đã copy' : 'Copy số'}</span>
                      </motion.button>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </ScrollRevealItem>
      </div>

      {/* Toast phản hồi phẳng khi copy SĐT */}
      <AnimatePresence>
        {toastMessage ? (
          <motion.div
            key="guide-toast"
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
