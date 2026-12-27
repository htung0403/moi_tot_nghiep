import { useEffect, useState } from 'react';
import type { StorySectionId } from '../types/event';

const ORDERED_SECTIONS: StorySectionId[] = [
  'hero',
  'schedule',
  'location',
  'guide',
  'finale',
];

/**
 * Theo dõi section đang nằm ở vùng trung tâm khung nhìn bằng IntersectionObserver
 * để đồng bộ BackgroundStage và StickyMiniChibi mượt mà trên mọi độ cao màn hình.
 */
export function useActiveSection(
  defaultSection: StorySectionId = 'hero',
): StorySectionId {
  const [activeSection, setActiveSection] =
    useState<StorySectionId>(defaultSection);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    const elements = ORDERED_SECTIONS.map((id) =>
      document.querySelector<HTMLElement>(`[data-story-section="${id}"]`),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibilityMap = new Map<StorySectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.getAttribute(
            'data-story-section',
          ) as StorySectionId | null;
          if (!id) continue;
          visibilityMap.set(
            id,
            entry.isIntersecting ? entry.intersectionRatio : 0,
          );
        }

        // Chọn section có tỷ lệ xuất hiện lớn nhất trong vùng trung tâm
        let bestSection: StorySectionId | null = null;
        let bestRatio = 0;

        for (const id of ORDERED_SECTIONS) {
          const ratio = visibilityMap.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestSection = id;
          }
        }

        if (bestSection) {
          setActiveSection(bestSection);
        }
      },
      {
        rootMargin: '-32% 0px -32% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return activeSection;
}
