import { ImageResponse } from '@vercel/og';

// Chạy trên Vercel Node.js Function (giới hạn 250 MB thay vì 1 MB của Edge Hobby plan)
// nhưng vẫn dùng Web Standard GET(request: Request) và được CDN cache 1 năm.

const DEFAULT_PREFIX = 'Thân mời';
const MAX_NAME_LENGTH = 45;
const MAX_PREFIX_LENGTH = 28;

const CDN_FONT_BOLD =
  'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bevietnampro/BeVietnamPro-Bold.ttf';
const CDN_FONT_EXTRABOLD =
  'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bevietnampro/BeVietnamPro-ExtraBold.ttf';

interface DecodedGuest {
  name: string;
  prefix: string;
}

interface CompactGuestPayload {
  n: string;
  p?: string;
}

function sanitizeText(raw: string, maxLength: number): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function decodeUtf8Base64Url(encoded: string): string | null {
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

/** Giải mã ?g= (Base64URL UTF-8 chuỗi hoặc JSON {n,p}) hoặc ?to= đồng bộ với middleware.ts */
function resolveGuestFromUrl(url: URL): DecodedGuest | null {
  const rawG = url.searchParams.get('g')?.trim();
  if (rawG) {
    const decoded = decodeUtf8Base64Url(rawG);
    if (decoded) {
      const trimmed = decoded.trim();
      if (trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed) as Partial<CompactGuestPayload>;
          if (typeof parsed.n === 'string') {
            const name = sanitizeText(parsed.n, MAX_NAME_LENGTH);
            const prefix =
              typeof parsed.p === 'string'
                ? sanitizeText(parsed.p, MAX_PREFIX_LENGTH) || DEFAULT_PREFIX
                : DEFAULT_PREFIX;
            if (name.length > 0) {
              return { name, prefix };
            }
          }
        } catch {
          // Rơi xuống nhánh đọc chuỗi tên trực tiếp
        }
      }

      const directName = sanitizeText(trimmed, MAX_NAME_LENGTH);
      if (directName.length > 0) {
        return { name: directName, prefix: DEFAULT_PREFIX };
      }
    }
  }

  const rawTo = url.searchParams.get('to');
  if (rawTo) {
    const name = sanitizeText(rawTo.replace(/_/g, ' '), MAX_NAME_LENGTH);
    if (name.length > 0) {
      return { name, prefix: DEFAULT_PREFIX };
    }
  }

  return null;
}

async function fetchFontBuffer(
  localUrl: URL,
  fallbackCdnUrl: string,
): Promise<ArrayBuffer> {
  try {
    const localRes = await fetch(localUrl, {
      headers: { 'x-og-bypass': '1' },
    });
    if (localRes.ok) {
      return await localRes.arrayBuffer();
    }
  } catch {
    // Fallback sang CDN nếu fetch local không khả dụng
  }

  const cdnRes = await fetch(fallbackCdnUrl);
  if (!cdnRes.ok) {
    throw new Error(`Failed to fetch font from ${fallbackCdnUrl}`);
  }
  return await cdnRes.arrayBuffer();
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function fetchChibiPngDataUri(requestUrl: string): Promise<string | null> {
  try {
    const res = await fetch(new URL('/image/chibi-og.png', requestUrl), {
      headers: { 'x-og-bypass': '1' },
    });
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    return `data:image/png;base64,${arrayBufferToBase64(buffer)}`;
  } catch {
    return null;
  }
}

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const guest = resolveGuestFromUrl(url);

    const [fontBold, fontExtraBold, chibiDataUri] = await Promise.all([
      fetchFontBuffer(
        new URL('/fonts/BeVietnamPro-Bold.ttf', request.url),
        CDN_FONT_BOLD,
      ),
      fetchFontBuffer(
        new URL('/fonts/BeVietnamPro-ExtraBold.ttf', request.url),
        CDN_FONT_EXTRABOLD,
      ),
      fetchChibiPngDataUri(request.url),
    ]);

    const guestName = guest?.name ?? null;
    const guestPrefix = (guest?.prefix ?? DEFAULT_PREFIX).toUpperCase();
    const isLongGuest =
      (guestName?.length ?? 0) > 18 || guestPrefix.length > 12;

    const imageResponse = new ImageResponse(
      (
        <div
          style={{
            width: '1200px',
            height: '630px',
            display: 'flex',
            backgroundColor: '#FAF8F3',
            padding: '28px 34px 34px 28px',
            fontFamily: '"Be Vietnam Pro"',
          }}
        >
          {/* Khung ấn phẩm Editorial viền đen 4px + bóng đổ cứng */}
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#FAF8F3',
              border: '4px solid #1D232A',
              borderRadius: '18px',
              boxShadow: '10px 10px 0px #1D232A',
              padding: '26px 44px 26px 28px',
              position: 'relative',
            }}
          >
            {/* Họa tiết hình học phẳng tinh tế góc trên phải */}
            <div
              style={{
                position: 'absolute',
                top: '22px',
                right: '26px',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '9999px',
                  border: '3px solid #234EC2',
                }}
              />
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  backgroundColor: '#D64E40',
                  transform: 'rotate(45deg)',
                }}
              />
            </div>

            {/* Cột trái: Nhân vật Chibi PNG (tương thích 100% với Satori) */}
            <div
              style={{
                width: '360px',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {chibiDataUri ? (
                <img
                  src={chibiDataUri}
                  alt="Chibi Hoàng Tùng"
                  width={345}
                  height={460}
                  style={{
                    width: '345px',
                    height: '460px',
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '280px',
                    height: '360px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '3px solid #1D232A',
                    borderRadius: '14px',
                    backgroundColor: '#FDE28A',
                    color: '#1D232A',
                    fontSize: '36px',
                    fontWeight: 800,
                  }}
                >
                  HCMUTE 2026
                </div>
              )}
            </div>

            {/* Cột phải: Nội dung thư mời Editorial */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'flex-start',
                paddingLeft: '24px',
                gap: '16px',
              }}
            >
              {/* 1. Badge Đỏ San Hô #D64E40 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#D64E40',
                  color: '#FFFFFF',
                  border: '3px solid #1D232A',
                  borderRadius: '6px',
                  boxShadow: '4px 4px 0px #1D232A',
                  padding: '8px 18px',
                  fontSize: '18px',
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                }}
              >
                CLASS OF 2026 • HCMUTE
              </div>

              {/* 2. Tiêu đề lớn Đen Mực #1D232A */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <div
                  style={{
                    fontSize: '26px',
                    fontWeight: 800,
                    color: '#525B66',
                    letterSpacing: '0.08em',
                  }}
                >
                  THƯ MỜI TỐT NGHIỆP
                </div>
                <div
                  style={{
                    fontSize: '64px',
                    fontWeight: 800,
                    color: '#1D232A',
                    lineHeight: 1.05,
                    letterSpacing: '-0.02em',
                  }}
                >
                  HOÀNG TÙNG
                </div>
              </div>

              {/* 3. Thẻ vé 2 ngăn nổi bật tên khách (hoặc nhãn mặc định) */}
              {guestName ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'stretch',
                    border: '3px solid #1D232A',
                    borderRadius: '8px',
                    boxShadow: '5px 5px 0px #1D232A',
                    overflow: 'hidden',
                    maxWidth: '100%',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#1D232A',
                      color: '#FAF8F3',
                      padding: isLongGuest ? '12px 16px' : '12px 20px',
                      fontSize: isLongGuest ? '18px' : '20px',
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {guestPrefix}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#FDE28A',
                      color: '#1D232A',
                      borderLeft: '3px solid #1D232A',
                      padding: isLongGuest ? '10px 20px' : '10px 26px',
                      fontSize: isLongGuest ? '24px' : '30px',
                      fontWeight: 800,
                    }}
                  >
                    {guestName}
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: '#FDE28A',
                    color: '#1D232A',
                    border: '3px solid #1D232A',
                    borderRadius: '9999px',
                    boxShadow: '4px 4px 0px #1D232A',
                    padding: '10px 24px',
                    fontSize: '24px',
                    fontWeight: 800,
                  }}
                >
                  Thân mời bạn đến chung vui
                </div>
              )}

              {/* 4. Dòng thời gian nền Xanh Cobalt #234EC2 chữ Kem #FAF8F3 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#234EC2',
                  color: '#FAF8F3',
                  border: '3px solid #1D232A',
                  borderRadius: '8px',
                  boxShadow: '4px 4px 0px #1D232A',
                  padding: '12px 22px',
                  fontSize: '23px',
                  fontWeight: 800,
                  letterSpacing: '0.02em',
                }}
              >
                THỨ BẢY, 20/06/2026 • 08:30 - 11:30
              </div>

              {/* 5. Dòng địa điểm gọn bên dưới */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: '#525B66',
                  fontSize: '19px',
                  fontWeight: 700,
                }}
              >
                HCMUTE • Khu A — Hội trường Lớn (01 Võ Văn Ngân, TP. Thủ Đức)
              </div>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: [
          {
            name: 'Be Vietnam Pro',
            data: fontBold,
            weight: 700,
            style: 'normal',
          },
          {
            name: 'Be Vietnam Pro',
            data: fontExtraBold,
            weight: 800,
            style: 'normal',
          },
        ],
      },
    );

    // Đợi render hoàn tất ngay trong try/catch để bắt mọi lỗi Satori/WASM
    // và gắn Content-Length chính xác cho crawler Zalo/Messenger
    const pngBuffer = await imageResponse.arrayBuffer();

    return new Response(pngBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Content-Length': String(pngBuffer.byteLength),
        'Cache-Control': 'public, immutable, no-transform, max-age=31536000',
      },
    });
  } catch (error) {
    console.error('[api/og] Failed to render OG image:', error);
    return Response.redirect(
      new URL('/image/og-preview.jpg', request.url),
      302,
    );
  }
}
