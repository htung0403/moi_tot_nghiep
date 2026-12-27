/**
 * Slot rỗng chờ gắn module Sổ lưu bút lời chúc (bật qua eventConfig.featureFlags.guestbook)
 */
export function GuestbookSlot() {
  return (
    <section
      id="section-guestbook"
      data-slot="guestbook"
      aria-label="Sổ lưu bút lời chúc"
    />
  );
}
