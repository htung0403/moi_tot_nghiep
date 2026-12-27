/**
 * Slot rỗng chờ gắn module Thư viện ảnh tốt nghiệp (bật qua eventConfig.featureFlags.gallery)
 */
export function GallerySlot() {
  return (
    <section
      id="section-gallery"
      data-slot="gallery"
      aria-label="Thư viện ảnh kỷ niệm"
    />
  );
}
