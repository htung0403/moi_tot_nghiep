export const INVITE_PREFIX_OPTIONS = [
  'Thân mời',
  'Kính mời',
  'Trân trọng kính mời',
] as const;

export type InvitePrefixOption = (typeof INVITE_PREFIX_OPTIONS)[number];

export const DEFAULT_INVITE_PREFIX: InvitePrefixOption = 'Thân mời';
export const MAX_GUEST_NAME_LENGTH = 45;
export const MAX_PREFIX_LENGTH = 28;

export interface ParsedGuestInfo {
  /** Tên khách mời đã làm sạch (null nếu không có hoặc rỗng) */
  name: string | null;
  /** Tiền tố lời mời (mặc định "Thân mời") */
  prefix: string;
  /** Nguồn trích xuất từ query param */
  source: 'g' | 'to' | null;
  /** Chế độ debug khung bảng (?debug=board) */
  isDebugBoard: boolean;
  /** Mở công cụ ẩn tạo link mời nhanh (?tao-link=1) */
  isLinkGenerator: boolean;
}

export interface BuildInviteUrlOptions {
  name: string;
  prefix?: string;
  /** true (mặc định): dùng ?g=<base64url> sạch cho Zalo/Messenger; false: dùng ?to=... */
  cleanMode?: boolean;
  /** Ghi đè origin+pathname (hữu ích khi test ngoài browser) */
  baseUrl?: string;
}

interface CompactGuestPayload {
  n: string;
  p?: string;
}

/** Loại bỏ ký tự điều khiển, gom khoảng trắng và giới hạn độ dài an toàn */
export function sanitizeGuestText(raw: string, maxLength: number): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Mã hóa chuỗi UTF-8 sang Base64URL sạch (chỉ gồm A-Z, a-z, 0-9, -, _) */
export function encodeUtf8Base64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

/** Giải mã Base64URL sang chuỗi UTF-8 an toàn (trả về null nếu dữ liệu hỏng) */
export function decodeUtf8Base64Url(encoded: string): string | null {
  if (!encoded || !/^[A-Za-z0-9_-]+$/.test(encoded)) {
    return null;
  }

  try {
    const standardBase64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (standardBase64.length % 4)) % 4;
    const padded = standardBase64 + '='.repeat(padLength);
    const binary = atob(padded);

    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }

    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return null;
  }
}

/**
 * Đọc tên khách mời từ URL theo 2 định dạng ưu tiên:
 * 1. `?g=<base64url>`: chuỗi tên UTF-8 hoặc JSON rút gọn `{ n: "Tên", p?: "Tiền tố" }`
 * 2. `?to=<tên>`: fallback gõ tay (tự đổi `_` thành khoảng trắng)
 * Luôn trả về text thuần để React escape tự động (chống XSS).
 */
export function parseGuestParam(search: string): ParsedGuestInfo {
  const fallback: ParsedGuestInfo = {
    name: null,
    prefix: DEFAULT_INVITE_PREFIX,
    source: null,
    isDebugBoard: false,
    isLinkGenerator: false,
  };

  try {
    const params = new URLSearchParams(search);
    const isDebugBoard = params.get('debug') === 'board';
    const isLinkGenerator = params.get('tao-link') === '1';

    // Ưu tiên 1: ?g=<base64url>
    const rawG = params.get('g')?.trim();
    if (rawG) {
      const decoded = decodeUtf8Base64Url(rawG);
      if (decoded) {
        const trimmedDecoded = decoded.trim();
        if (trimmedDecoded.startsWith('{')) {
          try {
            const parsed = JSON.parse(trimmedDecoded) as Partial<CompactGuestPayload>;
            if (typeof parsed.n === 'string') {
              const name = sanitizeGuestText(parsed.n, MAX_GUEST_NAME_LENGTH);
              const prefix =
                typeof parsed.p === 'string'
                  ? sanitizeGuestText(parsed.p, MAX_PREFIX_LENGTH) ||
                    DEFAULT_INVITE_PREFIX
                  : DEFAULT_INVITE_PREFIX;

              if (name.length > 0) {
                return {
                  name,
                  prefix,
                  source: 'g',
                  isDebugBoard,
                  isLinkGenerator,
                };
              }
            }
          } catch {
            // Nếu không phải JSON hợp lệ sẽ rơi xuống nhánh xử lý chuỗi thuần
          }
        }

        const directName = sanitizeGuestText(
          trimmedDecoded,
          MAX_GUEST_NAME_LENGTH,
        );
        if (directName.length > 0) {
          return {
            name: directName,
            prefix: DEFAULT_INVITE_PREFIX,
            source: 'g',
            isDebugBoard,
            isLinkGenerator,
          };
        }
      }
    }

    // Ưu tiên 2 (Fallback): ?to=<tên> (tự đổi dấu _ thành khoảng trắng)
    const rawTo = params.get('to');
    if (rawTo) {
      const name = sanitizeGuestText(
        rawTo.replace(/_/g, ' '),
        MAX_GUEST_NAME_LENGTH,
      );
      if (name.length > 0) {
        return {
          name,
          prefix: DEFAULT_INVITE_PREFIX,
          source: 'to',
          isDebugBoard,
          isLinkGenerator,
        };
      }
    }

    return {
      ...fallback,
      isDebugBoard,
      isLinkGenerator,
    };
  } catch {
    return fallback;
  }
}

/**
 * Tạo link mời hoàn chỉnh theo `window.location.origin + window.location.pathname`.
 * - `cleanMode = true` (mặc định): sinh `?g=<base64url>` sạch, không dính `%` hay gãy dấu cách trên Zalo/Messenger.
 * - `cleanMode = false`: sinh `?to=Ten_Khach` dễ đọc bằng mắt.
 */
export function buildInviteUrl({
  name,
  prefix = DEFAULT_INVITE_PREFIX,
  cleanMode = true,
  baseUrl,
}: BuildInviteUrlOptions): string {
  const resolvedBase =
    baseUrl ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '');

  const cleanName = sanitizeGuestText(name, MAX_GUEST_NAME_LENGTH);
  if (!cleanName) {
    return resolvedBase;
  }

  const cleanPrefix =
    sanitizeGuestText(prefix, MAX_PREFIX_LENGTH) || DEFAULT_INVITE_PREFIX;

  if (!cleanMode) {
    const slugName = cleanName.replace(/\s+/g, '_');
    return `${resolvedBase}?to=${encodeURIComponent(slugName)}`;
  }

  // Rút gọn URL tối đa: nếu dùng tiền tố mặc định "Thân mời" thì mã hóa trực tiếp chuỗi tên;
  // nếu đổi tiền tố thì đóng gói JSON rút gọn { n, p }
  const payload =
    cleanPrefix === DEFAULT_INVITE_PREFIX
      ? cleanName
      : JSON.stringify({ n: cleanName, p: cleanPrefix } satisfies CompactGuestPayload);

  return `${resolvedBase}?g=${encodeUtf8Base64Url(payload)}`;
}

/**
 * Cá nhân hóa nhẹ 1–2 câu thoại Chibi bằng tên khách mời để thân mật hơn.
 */
export function personalizeSpeechLines(
  lines: readonly string[],
  guestName: string | null,
): string[] {
  if (!guestName || lines.length === 0) {
    return [...lines];
  }

  return lines.map((line, index) => {
    if (index === 0) {
      return `${guestName} ơi! ${line}`;
    }
    if (index === 2) {
      return `${guestName} tới cổng 01 Võ Văn Ngân alo một tiếng là có đội cứu trợ ra đón liền!`;
    }
    return line;
  });
}
