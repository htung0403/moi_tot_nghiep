import { useEffect } from 'react';

/**
 * Tải trước (preload + async decode) danh sách ảnh WebP ngay khi mở trang
 * để các tư thế Chibi chuyển đổi tức thì, không nhấp nháy trên mạng 4G di động.
 */
export function usePreloadImages(urls: readonly string[]): void {
  const serializedKey = urls.join('|');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const uniqueUrls = Array.from(
      new Set(urls.filter((url) => Boolean(url && url.trim()))),
    );
    const createdImages: HTMLImageElement[] = [];

    for (const url of uniqueUrls) {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = url;

      // Chủ động giải mã bitmap vào bộ nhớ đệm trình duyệt nếu hỗ trợ
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // Bỏ qua lỗi im lặng vì ChibiPoseBadge đã có cơ chế fallback
        });
      }

      createdImages.push(img);
    }

    return () => {
      for (const img of createdImages) {
        img.onload = null;
        img.onerror = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serializedKey]);
}
