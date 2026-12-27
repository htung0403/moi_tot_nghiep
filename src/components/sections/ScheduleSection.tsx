import { useEffect, useState } from 'react';
import { CalendarPlus, Clock, Sparkles, Star } from 'lucide-react';
import type { AccentTone, EventConfig } from '../../types/event';
import { downloadIcsFile } from '../../utils/calendar';
import {
  ChibiPoseBadge,
  ScrollRevealItem,
  ScrollRevealSection,
} from '../scrollytelling';
import { FloatingMotifs } from '../ui/FloatingMotifs';

interface ScheduleSectionProps {
  config: EventConfig;
  isDarkBackdrop?: boolean;
}

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

const TAG_ACCENT_STYLES: Record<AccentTone, string> = {
  cobalt: 'bg-cobalt text-bg-ivory',
  coral: 'bg-coral text-surface',
  yellow: 'border-[1.5px] border-ink bg-pastel-yellow text-ink',
  ink: 'bg-ink text-bg-ivory',
};

function computeCountdown(dateISO: string, startTime: string): CountdownState {
  const targetTimestamp = new Date(`${dateISO}T${startTime}:00+07:00`).getTime();
  const diffMs = targetTimestamp - Date.now();

  if (Number.isNaN(targetTimestamp) || diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isPast: false };
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Chặng 2 (Schedule) — Nền Trắng Ngà phụ (#F2EFE7):
 * - Chibi hòa thẳng vào nền #F2EFE7 (mix-blend-multiply, không khung bo thừa), bong bóng thoại #FDE28A.
 * - Tiêu đề ngày & đồng hồ đếm ngược dùng khung #FFFFFF viền #1D232A + solid shadow 4px #1D232A.
 * - Mốc giờ vàng highlight nổi bật bằng nền Cobalt #234EC2 chữ #FAF8F3.
 */
export function ScheduleSection({
  config,
  isDarkBackdrop = false,
}: ScheduleSectionProps) {
  const { schedule, hero, chibi } = config;
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    computeCountdown(schedule.dateISO, schedule.startTime),
  );

  useEffect(() => {
    const update = () => {
      setCountdown(computeCountdown(schedule.dateISO, schedule.startTime));
    };
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, [schedule.dateISO, schedule.startTime]);

  const countdownBlocks = [
    { label: 'Ngày', value: padTwo(countdown.days) },
    { label: 'Giờ', value: padTwo(countdown.hours) },
    { label: 'Phút', value: padTwo(countdown.minutes) },
    { label: 'Giây', value: padTwo(countdown.seconds) },
  ];

  return (
    <ScrollRevealSection
      sectionId="schedule"
      ariaLabel="Thời gian và khung giờ vàng lễ tốt nghiệp"
      containerClassName="max-w-[480px] lg:max-w-[960px]"
      backdropSlot={<FloatingMotifs preset="schedule" variant="light" />}
      className={`border-b-2 py-10 transition-colors duration-[450ms] lg:py-12 ${
        isDarkBackdrop
          ? 'border-bg-ivory/35 text-bg-ivory'
          : 'border-ink text-ink'
      }`}
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-10">
        {/* Cột Chibi hòa vào nền #F2EFE7 tự nhiên (surface="on-light") */}
        <div className="lg:sticky lg:top-16">
          <ChibiPoseBadge
            src={chibi.poses.schedule}
            fallbackSrc={chibi.poses.hero}
            alt={chibi.poseAlts.schedule}
            badgeLabel="Canh Giờ Vàng"
            caption={chibi.poseCaptions.schedule}
            layout="responsive-split"
            surface="on-light"
            entryRotate={-3}
          />
        </div>

        {/* Cột nội dung chính */}
        <div className="flex flex-col gap-4 lg:gap-3.5">
          {/* 1. Poster Header + Ngày lễ trên khung Trắng #FFFFFF viền Đen mực #1D232A */}
          <ScrollRevealItem className="text-center lg:text-left">
            <span className="inline-block rounded-tag border-2 border-ink bg-pastel-yellow px-3 py-0.5 font-body text-[11px] font-extrabold tracking-[0.14em] text-ink uppercase">
              Chặng 02 • Thời Gian & Khung Giờ Vàng
            </span>

            <div className="mt-2.5 border-2 border-ink bg-surface px-4 py-4 text-center text-ink shadow-solid-md lg:px-6 lg:py-4">
              <p className="font-body text-[11px] font-extrabold tracking-[0.16em] text-cobalt uppercase">
                Save The Date
              </p>
              <h2 className="mt-1 font-display text-3xl leading-[1.1] font-extrabold tracking-tight text-ink sm:text-4xl">
                {schedule.dateDisplay}
              </h2>
              <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-badge border-2 border-ink bg-cobalt px-3.5 py-1 font-headline text-xl leading-none font-extrabold text-bg-ivory">
                <Clock
                  className="h-4 w-4 shrink-0 text-pastel-yellow"
                  aria-hidden="true"
                />
                <span>{schedule.timeDisplay}</span>
              </p>
            </div>

            <p
              className={`mt-3 font-body text-xs leading-relaxed font-medium transition-colors duration-[450ms] sm:text-sm ${
                isDarkBackdrop ? 'text-bg-ivory/90' : 'text-ink-muted'
              }`}
            >
              {hero.greeting}
            </p>
          </ScrollRevealItem>

          {/* 2. Đồng hồ đếm ngược 4 ô khối phẳng #FFFFFF viền #1D232A shadow 4px */}
          <ScrollRevealItem>
            {countdown.isPast ? (
              <div
                role="status"
                className="flex flex-col items-center gap-1.5 border-2 border-ink bg-surface px-4 py-4 text-center text-ink shadow-solid-md"
              >
                <span className="inline-flex items-center gap-1 rounded-tag bg-coral px-2.5 py-0.5 font-body text-[10px] font-extrabold tracking-wider text-surface uppercase">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  It&apos;s Graduation Day
                </span>
                <p className="font-headline text-2xl leading-tight font-extrabold tracking-[-0.01em] uppercase">
                  Chào mừng bạn tới chung vui ngày tốt nghiệp!
                </p>
              </div>
            ) : (
              <div aria-label="Đồng hồ đếm ngược tới giờ làm lễ">
                <p
                  className={`mb-2 text-center font-body text-[11px] font-extrabold tracking-[0.12em] uppercase transition-colors duration-[450ms] lg:text-left ${
                    isDarkBackdrop ? 'text-bg-ivory' : 'text-ink'
                  }`}
                >
                  Đếm ngược tới giờ khai mạc
                </p>
                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                  {countdownBlocks.map((block, index) => {
                    const isAccentTile = index === 3;
                    return (
                      <div
                        key={block.label}
                        className={`flex flex-col items-center justify-center border-2 border-ink px-1.5 py-3 shadow-solid-md ${
                          isAccentTile
                            ? 'bg-pastel-yellow text-ink'
                            : 'bg-surface text-ink'
                        }`}
                      >
                        <span className="font-headline text-3xl leading-none font-extrabold tracking-[-0.02em] tabular-nums sm:text-4xl">
                          {block.value}
                        </span>
                        <span className="mt-1 font-body text-[10px] font-extrabold tracking-wider text-ink-muted uppercase sm:text-[11px]">
                          {block.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </ScrollRevealItem>

          {/* 3. Timeline dọc — mốc giờ chính highlight bằng nền Cobalt #234EC2 chữ #FAF8F3 */}
          <ol
            className={`relative flex flex-col gap-3 border-l-2 pl-5 transition-colors duration-[450ms] ${
              isDarkBackdrop ? 'border-bg-ivory/75' : 'border-ink'
            }`}
          >
            {schedule.milestones.map((milestone) => {
              const isGoldenHour = Boolean(milestone.isHighlight);

              return (
                <ScrollRevealItem key={milestone.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute top-4 -left-[27px] h-3.5 w-3.5 rounded-badge border-2 border-ink ${
                      isGoldenHour ? 'bg-cobalt' : 'bg-pastel-yellow'
                    }`}
                  />

                  <article
                    className={
                      isGoldenHour
                        ? 'border-2 border-ink bg-cobalt p-3.5 text-bg-ivory shadow-solid-md'
                        : 'border-2 border-ink bg-surface p-3.5 text-ink shadow-solid-sm'
                    }
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`font-headline text-2xl leading-none font-extrabold tracking-[-0.01em] ${
                          isGoldenHour ? 'text-pastel-yellow' : 'text-ink'
                        }`}
                      >
                        {milestone.time}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {milestone.isOptional ? (
                          <span className="rounded-tag border-[1.5px] border-ink bg-bg-ivory px-2 py-0.5 font-body text-[10px] font-bold text-ink uppercase">
                            Tùy chọn
                          </span>
                        ) : null}

                        <span
                          className={`inline-flex items-center gap-1 rounded-tag px-2 py-0.5 font-body text-[10px] font-extrabold uppercase ${
                            isGoldenHour
                              ? 'border-[1.5px] border-ink bg-pastel-yellow text-ink'
                              : TAG_ACCENT_STYLES[milestone.accent]
                          }`}
                        >
                          {isGoldenHour ? (
                            <Star
                              className="h-3 w-3 fill-coral text-coral"
                              aria-hidden="true"
                            />
                          ) : null}
                          {milestone.tag}
                        </span>
                      </div>
                    </div>

                    <h3
                      className={`mt-2 font-body text-base font-extrabold ${
                        isGoldenHour ? 'text-bg-ivory' : 'text-ink'
                      }`}
                    >
                      {milestone.title}
                    </h3>
                    <p
                      className={`mt-1 font-body text-xs leading-relaxed sm:text-sm ${
                        isGoldenHour
                          ? 'font-medium text-bg-ivory/95'
                          : 'font-medium text-ink-muted'
                      }`}
                    >
                      {milestone.description}
                    </p>
                  </article>
                </ScrollRevealItem>
              );
            })}
          </ol>

          {/* 4. Nút thêm lịch nhanh */}
          <ScrollRevealItem>
            <button
              type="button"
              onClick={() => downloadIcsFile(config)}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-ink bg-cobalt px-4 py-3 font-body text-sm font-extrabold text-bg-ivory shadow-solid-md transition-colors hover:bg-cobalt-dark active:translate-x-[2px] active:translate-y-[2px]"
            >
              <CalendarPlus
                className="h-4 w-4 shrink-0 text-pastel-yellow"
                aria-hidden="true"
              />
              <span>Lưu ngay vào lịch điện thoại (.ics)</span>
            </button>
          </ScrollRevealItem>
        </div>
      </div>
    </ScrollRevealSection>
  );
}
