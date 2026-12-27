import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { StorySectionId } from '../../types/event';

interface SectionNavItem {
  id: StorySectionId;
  label: string;
}

const SECTION_NAV_ITEMS: readonly SectionNavItem[] = [
  { id: 'hero', label: 'Mở đầu' },
  { id: 'schedule', label: 'Thời gian' },
  { id: 'location', label: 'Địa điểm' },
  { id: 'guide', label: 'Cẩm nang' },
  { id: 'finale', label: 'Chốt kèo' },
];

interface SectionDotsNavProps {
  /** Fallback đồng bộ với activeSection hiện tại từ App */
  currentSection?: StorySectionId;
}

/**
 * Thanh điều hướng nhanh dạng 5 chấm Editorial cố định ở cạnh phải màn hình desktop:
 * - Theo dõi chặng đang xem bằng IntersectionObserver (threshold: 0.5).
 * - Hover/focus hiện tooltip tên chặng; bấm vào cuộn mượt tới đúng section.
 * - Tự đảo màu viền sang sáng (#FAF8F3) khi ở Chặng 03 (Location) hoặc Chặng 05 (Finale).
 */
export function SectionDotsNav({
  currentSection = 'hero',
}: SectionDotsNavProps) {
  const shouldReduceMotion = useReducedMotion();
  const [observedSection, setObservedSection] =
    useState<StorySectionId>(currentSection);

  useEffect(() => {
    setObservedSection(currentSection);
  }, [currentSection]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    const targets = SECTION_NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const id = entry.target.id as StorySectionId;
            setObservedSection(id);
          }
        }
      },
      {
        threshold: 0.5,
      },
    );

    for (const target of targets) {
      observer.observe(target);
    }

    return () => observer.disconnect();
  }, []);

  const isDarkBackdrop =
    observedSection === 'location' || observedSection === 'finale';

  const handleJumpToSection = (id: StorySectionId) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <nav
      aria-label="Điều hướng nhanh các chặng thiệp mời"
      className="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-end gap-3.5 lg:flex"
    >
      {SECTION_NAV_ITEMS.map((item) => {
        const isActive = observedSection === item.id;

        const dotClasses = isDarkBackdrop
          ? isActive
            ? 'scale-125 border-bg-ivory bg-pastel-yellow'
            : 'border-bg-ivory bg-transparent hover:bg-bg-ivory/25'
          : isActive
            ? 'scale-125 border-ink bg-cobalt shadow-solid-sm'
            : 'border-ink bg-bg-ivory hover:bg-pastel-yellow';

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleJumpToSection(item.id)}
            aria-label={`Đi tới chặng ${item.label}`}
            aria-current={isActive ? 'location' : undefined}
            className="group relative flex cursor-pointer items-center justify-end p-1 focus-visible:outline-none"
          >
            {/* Tooltip tên chặng hiện khi hover hoặc focus */}
            <span
              className={`pointer-events-none mr-3 translate-x-1 rounded-tag border-2 border-ink bg-pastel-yellow px-2.5 py-0.5 font-body text-[11px] font-extrabold whitespace-nowrap text-ink opacity-0 shadow-solid-sm transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100`}
            >
              {item.label}
            </span>

            {/* Chấm điều hướng tối giản Editorial */}
            <span
              className={`block h-3 w-3 rounded-[3px] border-2 transition-all duration-200 ${dotClasses}`}
            />
          </button>
        );
      })}
    </nav>
  );
}
