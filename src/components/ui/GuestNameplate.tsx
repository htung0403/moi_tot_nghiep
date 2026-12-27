import { Sparkles } from 'lucide-react';
import { DEFAULT_INVITE_PREFIX } from '../../utils/guestParam';

export interface GuestNameplateProps {
  /** Tên khách mời (null/rỗng sẽ hiển thị badge vàng 1 ngăn mặc định) */
  name: string | null;
  /** Tiền tố lời mời ở ngăn trái (mặc định "Thân mời") */
  prefix?: string;
  /** Câu chào mặc định khi không có tên khách */
  fallbackText?: string;
}

/**
 * Thẻ tên khách mời Editorial (Nameplate / Ticket Badge):
 * - Có tên khách: Thiết kế 2 ngăn viền đen 2px + solid shadow 3px #1D232A:
 *   + Ngăn trái: Nền #1D232A, chữ in hoa màu #FAF8F3 (tiền tố lời mời).
 *   + Ngăn phải: Nền #FDE28A, chữ đậm nổi bật màu #1D232A (tên khách, tự co chữ khi tên dài trên 360px).
 * - Không có tên khách: Giữ nguyên badge vàng 1 ngăn "✨ Thân mời bạn đến chung vui".
 */
export function GuestNameplate({
  name,
  prefix = DEFAULT_INVITE_PREFIX,
  fallbackText = 'Thân mời bạn đến chung vui',
}: GuestNameplateProps) {
  const cleanName = name?.trim() ?? '';

  if (!cleanName) {
    return (
      <div className="inline-flex max-w-full items-center gap-1.5 rounded-badge border-2 border-ink bg-pastel-yellow px-3.5 py-1 text-ink shadow-solid-sm">
        <Sparkles
          className="h-3.5 w-3.5 shrink-0 text-coral"
          aria-hidden="true"
        />
        <span className="truncate font-body text-xs font-extrabold sm:text-sm">
          {fallbackText}
        </span>
      </div>
    );
  }

  const displayPrefix = (prefix?.trim() || DEFAULT_INVITE_PREFIX).toUpperCase();
  const isLongLabel = cleanName.length > 20 || displayPrefix.length > 12;

  return (
    <div
      aria-label={`${displayPrefix} ${cleanName}`}
      className="inline-flex max-w-full items-stretch overflow-hidden rounded-tag border-2 border-ink shadow-solid-sm"
    >
      {/* Ngăn trái: Nền Đen Mực #1D232A, chữ in hoa Trắng Ngà #FAF8F3 */}
      <span
        className={`flex shrink-0 items-center justify-center bg-ink font-body leading-none font-extrabold tracking-[0.08em] text-bg-ivory uppercase ${
          isLongLabel
            ? 'px-2 py-1.5 text-[9px] sm:px-2.5 sm:text-[10px]'
            : 'px-2.5 py-1.5 text-[10px] sm:px-3 sm:text-[11px]'
        }`}
      >
        {displayPrefix}
      </span>

      {/* Ngăn phải: Nền Vàng Pastel #FDE28A, tên khách đậm màu Đen Mực #1D232A */}
      <span
        className={`flex min-w-0 items-center justify-center border-l-2 border-ink bg-pastel-yellow text-center font-body leading-tight font-extrabold text-ink ${
          isLongLabel
            ? 'px-2.5 py-1 text-[11px] sm:px-3.5 sm:text-xs'
            : 'px-3 py-1 text-xs sm:px-4 sm:text-sm'
        }`}
      >
        <span className="truncate">{cleanName}</span>
      </span>
    </div>
  );
}
