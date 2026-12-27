import { next } from '@vercel/edge';

export const config = {
  matcher: '/',
};

const DEFAULT_PREFIX = 'Thân mời';
const MAX_NAME_LENGTH = 45;
const MAX_PREFIX_LENGTH = 28;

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

/**
 * Giải mã tên khách mời từ `?g=<base64url>` hoặc fallback `?to=<tên>`
 * đồng bộ 100% logic với `src/utils/guestParam.ts` (không phụ thuộc DOM/window).
 */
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
          // Bỏ qua lỗi JSON và thử đọc như chuỗi tên trực tiếp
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

/** Thoát sạch ký tự đặc biệt HTML chống XSS và vỡ cấu trúc thẻ meta */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function replaceOrInsertTitle(html: string, safeTitle: string): string {
  const titleRegex = /<title\b[^>]*>[\s\S]*?<\/title>/i;
  if (titleRegex.test(html)) {
    return html.replace(titleRegex, () => `<title>${safeTitle}</title>`);
  }
  return html.replace(/<\/head>/i, () => `  <title>${safeTitle}</title>\n  </head>`);
}

function replaceOrInsertMeta(
  html: string,
  attrType: 'property' | 'name',
  attrValue: string,
  safeContent: string,
): string {
  const escapedAttr = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagRegex = new RegExp(
    `<meta\\b[^>]*\\b${attrType}\\s*=\\s*["']${escapedAttr}["'][^>]*\\/?>`,
    'i',
  );
  const replacement = `<meta ${attrType}="${attrValue}" content="${safeContent}" />`;

  if (tagRegex.test(html)) {
    return html.replace(tagRegex, () => replacement);
  }
  return html.replace(/<\/head>/i, () => `    ${replacement}\n  </head>`);
}

export default async function middleware(request: Request): Promise<Response> {
  try {
    // Tránh vòng lặp vô hạn khi middleware tự fetch /index.html
    if (request.headers.get('x-og-bypass') === '1') {
      return next();
    }

    const url = new URL(request.url);
    const hasGuestParam =
      url.searchParams.has('g') || url.searchParams.has('to');

    if (!hasGuestParam) {
      return next();
    }

    const guest = resolveGuestFromUrl(url);
    if (!guest) {
      return next();
    }

    const indexUrl = new URL('/index.html', request.url);
    const originResponse = await fetch(indexUrl, {
      headers: {
        'x-og-bypass': '1',
      },
    });

    if (!originResponse.ok) {
      return next();
    }

    let html = await originResponse.text();

    const safeTitle = escapeHtml(
      `${guest.prefix} ${guest.name} • Lễ Tốt Nghiệp Hoàng Tùng`,
    );
    const safeDescription = escapeHtml(
      `${guest.prefix} ${guest.name} đến chung vui Lễ Tốt Nghiệp tại HCMUTE — Thứ Bảy, 20/06/2026 (08:30 - 11:30).`,
    );
    const safeUrl = escapeHtml(request.url);
    const safeOgImageUrl = escapeHtml(
      `${url.origin}/api/og?${url.searchParams.toString()}`,
    );

    html = replaceOrInsertTitle(html, safeTitle);
    html = replaceOrInsertMeta(html, 'name', 'description', safeDescription);
    html = replaceOrInsertMeta(html, 'property', 'og:title', safeTitle);
    html = replaceOrInsertMeta(
      html,
      'property',
      'og:description',
      safeDescription,
    );
    html = replaceOrInsertMeta(html, 'property', 'og:url', safeUrl);
    html = replaceOrInsertMeta(html, 'property', 'og:image', safeOgImageUrl);
    html = replaceOrInsertMeta(
      html,
      'property',
      'og:image:secure_url',
      safeOgImageUrl,
    );
    html = replaceOrInsertMeta(html, 'property', 'og:image:type', 'image/png');
    html = replaceOrInsertMeta(html, 'name', 'twitter:title', safeTitle);
    html = replaceOrInsertMeta(
      html,
      'name',
      'twitter:description',
      safeDescription,
    );
    html = replaceOrInsertMeta(html, 'name', 'twitter:image', safeOgImageUrl);

    return new Response(html, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch {
    return next();
  }
}
