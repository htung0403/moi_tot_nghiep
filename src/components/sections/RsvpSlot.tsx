import type { GraduateProfile } from '../../types/event';

interface RsvpSlotProps {
  graduate: GraduateProfile;
}

/**
 * Slot rỗng chờ gắn module Xác nhận tham dự RSVP (bật qua eventConfig.featureFlags.rsvp)
 */
export function RsvpSlot({ graduate }: RsvpSlotProps) {
  return (
    <section
      id="section-rsvp"
      data-slot="rsvp"
      data-graduate={graduate.wordmarkName}
      aria-label="Xác nhận tham dự"
    />
  );
}
