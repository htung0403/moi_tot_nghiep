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
 * Thẻ tên khách mời Editorial (Nameplate / Ticket Badge) nổi bật ở đầu thiệp:
 * - Có tên khách: 2 ngăn rõ nét viền đen 2px + solid shadow 4px #1D232A:
 *   + Ngăn trái: Nền #1D232A, icon lấp lánh vàng + chữ in hoa #FAF8F3 (tiền tố lời mời).
 *   + Ngăn phải: Nền #FDE28A, tên khách cỡ lớn bằng font-display đậm màu #1D232A
 *     (tự co hợp lý theo độ dài tên để luôn vừa đẹp trên 360px lẫn desktop 1440px).
 * - Không có tên khách: Badge vàng 1 ngăn nổi bật "✨ Thân mời bạn đến chung vui".
 */
export function GuestNameplate({
  name,
  prefix = DEFAULT_INVITE_PREFIX,
  fallbackText = 'Thân mời bạn đến chung vui',
}: GuestNameplateProps) {
  const cleanName = name?.trim() ?? '';

  if (!cleanName) {
    return (
      <div className="inline-flex max-w-full items-center gap-2 rounded-badge border-2 border-ink bg-pastel-yellow px-4 py-1.5 text-ink shadow-solid-md sm:px-5 sm:py-2">
        <Sparkles
          className="h-4 w-4 shrink-0 text-coral sm:h-4.5 sm:w-4.5"
          aria-hidden="true"
        />
        <span className="truncate font-body text-sm font-extrabold sm:text-base">
          {fallbackText}
        </span>
      </div>
    );
  }

  const displayPrefix = (prefix?.trim() || DEFAULT_INVITE_PREFIX).toUpperCase();
  const isVeryLong = cleanName.length > 22 || displayPrefix.length > 12;
  const isMediumLong = !isVeryLong && cleanName.length > 13;

  const prefixSizeClass = isVeryLong
    ? 'px-2.5 py-2 text-[10px] tracking-[0.08em] sm:px-3.5 sm:py-2.5 sm:text-xs'
    : 'px-3.5 py-2 text-xs tracking-[0.12em] sm:px-4 sm:py-2.5 sm:text-sm';

  const nameSizeClass = isVeryLong
    ? 'px-3 py-1.5 text-sm sm:px-4 sm:py-2 sm:text-lg'
    : isMediumLong
      ? 'px-4 py-1.5 text-base sm:px-6 sm:py-2 sm:text-xl'
      : 'px-5 py-1.5 text-lg sm:px-7 sm:py-2 sm:text-2xl';

  return (
    <div
      aria-label={`${displayPrefix} ${cleanName}`}
      className="inline-flex max-w-full items-stretch overflow-hidden rounded-card border-2 border-ink shadow-solid-md"
    >
      {/* Ngăn trái: Nền Đen Mực #1D232A, chữ in hoa Trắng Ngà #FAF8F3 */}
      <span
        className={`flex shrink-0 items-center justify-center gap-1.5 bg-ink font-body leading-none font-extrabold text-bg-ivory uppercase ${prefixSizeClass}`}
      >
        <Sparkles
          className="h-3.5 w-3.5 shrink-0 text-pastel-yellow sm:h-4 sm:w-4"
          aria-hidden="true"
        />
        <span>{displayPrefix}</span>
      </span>

      {/* Ngăn phải: Nền Vàng Pastel #FDE28A, tên khách cỡ Display nổi bật */}
      <span
        className={`flex min-w-0 items-center justify-center border-l-2 border-ink bg-pastel-yellow text-center font-display leading-tight font-extrabold tracking-tight text-ink ${nameSizeClass}`}
      >
        <span className="truncate">{cleanName}</span>
      </span>
    </div>
  );
}
