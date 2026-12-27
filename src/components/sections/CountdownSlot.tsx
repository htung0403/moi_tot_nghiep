import type { EventSchedule } from '../../types/event';

interface CountdownSlotProps {
  schedule: EventSchedule;
}

/**
 * Slot rỗng chờ gắn module Đếm ngược (bật qua eventConfig.featureFlags.countdown)
 */
export function CountdownSlot({ schedule }: CountdownSlotProps) {
  return (
    <section
      id="section-countdown"
      data-slot="countdown"
      data-target-date={schedule.dateISO}
      aria-label="Đếm ngược tới lễ tốt nghiệp"
    />
  );
}
