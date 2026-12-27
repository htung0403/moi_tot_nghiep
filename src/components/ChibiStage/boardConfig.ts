/**
 * Kích thước thực tế của tệp ảnh public/image/chibi-board.webp (864 × 1152, tỉ lệ 3:4).
 * Được dùng để khóa đúng aspect-ratio cho khung sân khấu trên mọi màn hình.
 */
export const CHIBI_IMAGE_DIMENSIONS = {
  width: 864,
  height: 1152,
} as const;

export interface BoardOverlayRect {
  /** Vị trí cạnh trên tính theo % chiều cao ảnh gốc */
  top: number;
  /** Vị trí cạnh trái tính theo % chiều rộng ảnh gốc */
  left: number;
  /** Chiều rộng vùng chữ trên mặt bảng tính theo % chiều rộng ảnh gốc */
  width: number;
  /** Chiều cao vùng chữ trên mặt bảng tính theo % chiều cao ảnh gốc */
  height: number;
}

/**
 * Hằng số tọa độ vùng overlay HTML khớp lên mặt bảng kem trống của Chibi.
 *
 * Cách tinh chỉnh nhanh:
 * 1. Mở trình duyệt tại `/?debug=board` để hiển thị khung viền nét đứt màu đỏ + thông số %.
 * 2. Chỉnh 4 giá trị `top`, `left`, `width`, `height` bên dưới cho vừa khít mặt bảng kem.
 */
export const BOARD_OVERLAY_RECT: BoardOverlayRect = {
  top: 63.4,
  left: 25.2,
  width: 49.6,
  height: 22.8,
};
