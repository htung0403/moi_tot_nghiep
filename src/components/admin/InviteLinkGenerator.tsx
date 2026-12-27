import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Link2,
  ListChecks,
  MessageSquareText,
  Plus,
  RotateCcw,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type { EventConfig } from '../../types/event';
import {
  buildInviteUrl,
  DEFAULT_INVITE_PREFIX,
  INVITE_PREFIX_OPTIONS,
  MAX_GUEST_NAME_LENGTH,
  sanitizeGuestText,
} from '../../utils/guestParam';
import { toastVariants } from '../ChibiStage/animations';
import { GuestNameplate } from '../ui/GuestNameplate';

interface InviteLinkGeneratorProps {
  config: EventConfig;
}

type GeneratorTab = 'single' | 'bulk';

interface BulkGuestItem {
  id: string;
  name: string;
  prefix: string;
  sent: boolean;
  createdAt: number;
}

const BULK_STORAGE_KEY = 'moi-tot-nghiep:bulk-invites:v1';
const TEMPLATE_STORAGE_KEY = 'moi-tot-nghiep:invite-message-template:v1';

const DEFAULT_MESSAGE_TEMPLATE =
  'Chào {name} nha! Mình sắp làm lễ tốt nghiệp tại HCMUTE rồi 🎓 Gửi {name} chiếc thiệp mời online, rất mong được gặp và chụp ảnh cùng {name} nha:\n{link}';

function readBulkList(): BulkGuestItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BULK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is BulkGuestItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as BulkGuestItem).id === 'string' &&
        typeof (item as BulkGuestItem).name === 'string' &&
        typeof (item as BulkGuestItem).prefix === 'string' &&
        typeof (item as BulkGuestItem).sent === 'boolean',
    );
  } catch {
    return [];
  }
}

function readMessageTemplate(): string {
  if (typeof window === 'undefined') return DEFAULT_MESSAGE_TEMPLATE;
  try {
    return (
      window.localStorage.getItem(TEMPLATE_STORAGE_KEY) ||
      DEFAULT_MESSAGE_TEMPLATE
    );
  } catch {
    return DEFAULT_MESSAGE_TEMPLATE;
  }
}

function formatInviteMessage(
  template: string,
  name: string,
  link: string,
): string {
  return template.replace(/\{name\}/g, name).replace(/\{link\}/g, link);
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch {
    return false;
  }
}

/**
 * Công cụ ẩn "Trình tạo link mời nhanh" — chỉ hiển thị khi URL có `?tao-link=1`.
 * Hoạt động 100% phía client (static hosting friendly), lưu danh sách khách vào localStorage.
 */
export function InviteLinkGenerator({ config }: InviteLinkGeneratorProps) {
  const [activeTab, setActiveTab] = useState<GeneratorTab>('single');
  const [cleanMode, setCleanMode] = useState<boolean>(true);

  // State Tab 1: Tạo nhanh 1 người
  const [singleName, setSingleName] = useState<string>('');
  const [singlePrefix, setSinglePrefix] = useState<string>(
    DEFAULT_INVITE_PREFIX,
  );
  const [messageTemplate, setMessageTemplate] = useState<string>(() =>
    readMessageTemplate(),
  );

  // State Tab 2: Tạo hàng loạt (Bulk List)
  const [bulkInput, setBulkInput] = useState<string>('');
  const [bulkPrefix, setBulkPrefix] = useState<string>(DEFAULT_INVITE_PREFIX);
  const [bulkList, setBulkList] = useState<BulkGuestItem[]>(() =>
    readBulkList(),
  );
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  // Toast phản hồi
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BULK_STORAGE_KEY, JSON.stringify(bulkList));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [bulkList]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEMPLATE_STORAGE_KEY, messageTemplate);
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [messageTemplate]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  const defaultInvitationHref = useMemo(() => {
    if (typeof window === 'undefined') return '/';
    return window.location.pathname || '/';
  }, []);

  const sanitizedSingleName = sanitizeGuestText(
    singleName,
    MAX_GUEST_NAME_LENGTH,
  );

  const singleUrl = useMemo(
    () =>
      buildInviteUrl({
        name: sanitizedSingleName,
        prefix: singlePrefix,
        cleanMode,
      }),
    [sanitizedSingleName, singlePrefix, cleanMode],
  );

  const singleFormattedMessage = useMemo(
    () =>
      formatInviteMessage(
        messageTemplate,
        sanitizedSingleName || 'bạn',
        singleUrl,
      ),
    [messageTemplate, sanitizedSingleName, singleUrl],
  );

  const sentCount = useMemo(
    () => bulkList.filter((item) => item.sent).length,
    [bulkList],
  );

  const handleCopy = async (text: string, successLabel: string) => {
    const ok = await copyTextToClipboard(text);
    showToast(ok ? successLabel : 'Không thể copy tự động, vui lòng thử lại.');
  };

  const handleAddBulkGuests = () => {
    const rawLines = bulkInput
      .split(/\r?\n/)
      .map((line) => sanitizeGuestText(line, MAX_GUEST_NAME_LENGTH))
      .filter((line) => line.length > 0);

    if (rawLines.length === 0) {
      showToast('Hãy nhập ít nhất 1 tên khách (mỗi dòng 1 người).');
      return;
    }

    const existingKeys = new Set(
      bulkList.map(
        (item) => `${item.prefix.toLowerCase()}::${item.name.toLowerCase()}`,
      ),
    );

    const newItems: BulkGuestItem[] = [];
    const now = Date.now();

    rawLines.forEach((name, idx) => {
      const key = `${bulkPrefix.toLowerCase()}::${name.toLowerCase()}`;
      if (existingKeys.has(key)) return;
      existingKeys.add(key);

      newItems.push({
        id: `${now}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        prefix: bulkPrefix,
        sent: false,
        createdAt: now + idx,
      });
    });

    if (newItems.length === 0) {
      showToast('Các tên này đã có trong danh sách rồi!');
      return;
    }

    setBulkList((prev) => [...newItems, ...prev]);
    setBulkInput('');
    setConfirmReset(false);
    showToast(`Đã thêm ${newItems.length} khách vào danh sách!`);
  };

  const handleToggleSent = (id: string) => {
    setBulkList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, sent: !item.sent } : item,
      ),
    );
  };

  const handleRemoveItem = (id: string) => {
    setBulkList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetBulkList = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setBulkList([]);
    setConfirmReset(false);
    showToast('Đã xóa toàn bộ danh sách khách mời.');
  };

  return (
    <div className="bg-editorial-dot-grid min-h-[100svh] w-full px-3 py-5 text-ink sm:px-6 sm:py-8">
      <div className="mx-auto flex w-full max-w-[780px] flex-col gap-5">
        {/* Thanh đầu trang + Nút thoát về giao diện thiệp mặc định */}
        <header className="flex flex-col gap-3 border-b-2 border-ink pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <a
              href={defaultInvitationHref}
              className="inline-flex items-center gap-1.5 rounded-tag border-2 border-ink bg-surface px-3 py-1 font-body text-xs font-extrabold text-ink shadow-solid-sm transition-colors hover:bg-pastel-yellow"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xem thiệp mặc định</span>
            </a>

            <h1 className="mt-3 font-headline text-3xl leading-none font-extrabold tracking-[-0.02em] text-ink uppercase sm:text-4xl">
              Trình Tạo Link Mời Nhanh
            </h1>
            <p className="mt-1 font-body text-xs font-medium text-ink-muted sm:text-sm">
              Cá nhân hóa thiệp tốt nghiệp của {config.graduate.wordmarkName} —
              chạy 100% trên trình duyệt, tối ưu gửi Zalo / Messenger.
            </p>
          </div>

          {/* Chọn chế độ URL: Base64URL sạch (?g=) hoặc gõ tay (?to=) */}
          <div className="flex items-center gap-2 self-start sm:self-end">
            <button
              type="button"
              onClick={() => setCleanMode((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-tag border-2 border-ink bg-surface px-2.5 py-1.5 font-mono text-[11px] font-bold text-ink shadow-solid-sm transition-colors hover:bg-pastel-yellow"
              title="Chuyển giữa link Base64URL (?g=) sạch dấu cách và link đọc được (?to=)"
            >
              <Link2 className="h-3.5 w-3.5 text-cobalt" aria-hidden="true" />
              <span>{cleanMode ? 'Mode: ?g= (Sạch Zalo)' : 'Mode: ?to='}</span>
            </button>
          </div>
        </header>

        {/* Bộ chuyển 2 Tab */}
        <nav
          aria-label="Chế độ tạo link mời"
          className="grid grid-cols-2 gap-2.5"
        >
          <button
            type="button"
            onClick={() => setActiveTab('single')}
            className={`inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-ink px-3 py-2.5 font-body text-xs font-extrabold shadow-solid-sm transition-colors sm:text-sm ${
              activeTab === 'single'
                ? 'bg-cobalt text-bg-ivory'
                : 'bg-surface text-ink hover:bg-pastel-yellow'
            }`}
          >
            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tạo nhanh 1 người</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bulk')}
            className={`inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-ink px-3 py-2.5 font-body text-xs font-extrabold shadow-solid-sm transition-colors sm:text-sm ${
              activeTab === 'bulk'
                ? 'bg-cobalt text-bg-ivory'
                : 'bg-surface text-ink hover:bg-pastel-yellow'
            }`}
          >
            <ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Tạo hàng loạt {bulkList.length > 0 ? `(${bulkList.length})` : ''}
            </span>
          </button>
        </nav>

        {/* TAB 1: TẠO NHANH 1 NGƯỜI */}
        {activeTab === 'single' ? (
          <div className="flex flex-col gap-4">
            <section className="border-2 border-ink bg-surface p-4 shadow-solid-md sm:p-5">
              {/* Nhập tên khách */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="single-guest-name"
                    className="font-body text-xs font-extrabold tracking-wide text-ink uppercase"
                  >
                    Tên khách mời
                  </label>
                  <span className="font-mono text-[11px] font-bold text-ink-muted">
                    {singleName.length}/{MAX_GUEST_NAME_LENGTH}
                  </span>
                </div>
                <input
                  id="single-guest-name"
                  type="text"
                  maxLength={MAX_GUEST_NAME_LENGTH}
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  placeholder="VD: Anh Dũng, Thảo, Gia đình chú Ba..."
                  className="mt-1.5 w-full rounded-tag border-2 border-ink bg-bg-ivory px-3.5 py-2.5 font-body text-sm font-bold text-ink placeholder:font-medium placeholder:text-ink-muted/70 focus:border-cobalt focus:outline-none"
                />
              </div>

              {/* Chọn nhanh tiền tố lời mời */}
              <div className="mt-4">
                <p className="font-body text-xs font-extrabold tracking-wide text-ink uppercase">
                  Tiền tố lời mời
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {INVITE_PREFIX_OPTIONS.map((option) => {
                    const selected = singlePrefix === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSinglePrefix(option)}
                        className={`cursor-pointer rounded-tag border-2 border-ink px-3 py-1.5 font-body text-xs font-extrabold transition-colors ${
                          selected
                            ? 'bg-pastel-yellow text-ink shadow-solid-sm'
                            : 'bg-surface text-ink-muted hover:bg-bg-ivory-alt hover:text-ink'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Preview mẫu Nameplate sẽ hiện ở Section 1 */}
              <div className="mt-5">
                <p className="font-body text-xs font-extrabold tracking-wide text-ink uppercase">
                  Xem trước Nameplate ở Section 1
                </p>
                <div className="bg-editorial-dot-grid mt-2 flex min-h-[76px] w-full items-center justify-center rounded-tag border-2 border-dashed border-ink p-4">
                  <GuestNameplate
                    name={sanitizedSingleName || null}
                    prefix={singlePrefix}
                    fallbackText={config.hero.defaultGuestFallback}
                  />
                </div>
              </div>

              {/* Hiển thị URL sinh ra */}
              <div className="mt-4">
                <p className="font-body text-xs font-extrabold tracking-wide text-ink uppercase">
                  Link mời đã tạo
                </p>
                <div className="mt-1.5 overflow-x-auto rounded-tag border-2 border-ink bg-bg-ivory-alt px-3 py-2 font-mono text-xs font-semibold break-all text-cobalt select-all">
                  {singleUrl}
                </div>
              </div>

              {/* 3 nút thao tác chính */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(singleUrl, 'Đã copy link mời!')
                  }
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-ink bg-cobalt px-3 py-2.5 font-body text-xs font-extrabold text-bg-ivory shadow-solid-sm transition-colors hover:bg-cobalt-dark sm:text-sm"
                >
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Copy Link</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      singleFormattedMessage,
                      'Đã copy tin nhắn + link!',
                    )
                  }
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-ink bg-pastel-yellow px-3 py-2.5 font-body text-xs font-extrabold text-ink shadow-solid-sm transition-colors hover:bg-bg-ivory sm:text-sm"
                >
                  <MessageSquareText
                    className="h-4 w-4 shrink-0 text-coral"
                    aria-hidden="true"
                  />
                  <span>Copy Tin nhắn + Link</span>
                </button>

                <a
                  href={singleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-card border-2 border-ink bg-surface px-3 py-2.5 font-body text-xs font-extrabold text-ink shadow-solid-sm transition-colors hover:bg-bg-ivory-alt sm:text-sm"
                >
                  <ExternalLink
                    className="h-4 w-4 shrink-0 text-cobalt"
                    aria-hidden="true"
                  />
                  <span>Mở xem thử</span>
                </a>
              </div>
            </section>

            {/* Khung tùy chỉnh mẫu tin nhắn gửi kèm */}
            <section className="border-2 border-ink bg-surface p-4 shadow-solid-md sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="invite-message-template"
                  className="font-body text-xs font-extrabold tracking-wide text-ink uppercase"
                >
                  Mẫu tin nhắn Zalo / Messenger (dùng cho cả 2 tab)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMessageTemplate(DEFAULT_MESSAGE_TEMPLATE);
                    showToast('Đã khôi phục mẫu tin nhắn mặc định.');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 font-body text-[11px] font-bold text-cobalt underline underline-offset-2 hover:text-cobalt-dark"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Đặt lại mẫu</span>
                </button>
              </div>
              <p className="mt-1 font-body text-[11px] font-medium text-ink-muted">
                Dùng biến <code className="font-mono font-bold text-ink">{'{name}'}</code>{' '}
                và <code className="font-mono font-bold text-ink">{'{link}'}</code> để tự động thay thế.
              </p>
              <textarea
                id="invite-message-template"
                rows={4}
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
                className="mt-2 w-full rounded-tag border-2 border-ink bg-bg-ivory p-3 font-body text-xs leading-relaxed font-medium text-ink focus:border-cobalt focus:outline-none sm:text-sm"
              />
            </section>
          </div>
        ) : (
          /* TAB 2: TẠO HÀNG LOẠT (BULK LIST) */
          <div className="flex flex-col gap-4">
            <section className="border-2 border-ink bg-surface p-4 shadow-solid-md sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="bulk-guest-textarea"
                  className="font-body text-xs font-extrabold tracking-wide text-ink uppercase"
                >
                  Dán danh sách khách mời (mỗi dòng 1 tên)
                </label>
                <span className="font-body text-[11px] font-bold text-ink-muted">
                  Tự lưu trên máy (localStorage)
                </span>
              </div>

              {/* Chọn tiền tố áp dụng cho đợt dán này */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="font-body text-[11px] font-bold text-ink-muted">
                  Tiền tố:
                </span>
                {INVITE_PREFIX_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setBulkPrefix(option)}
                    className={`cursor-pointer rounded-tag border-[1.5px] border-ink px-2.5 py-1 font-body text-[11px] font-extrabold transition-colors ${
                      bulkPrefix === option
                        ? 'bg-pastel-yellow text-ink'
                        : 'bg-bg-ivory text-ink-muted hover:text-ink'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <textarea
                id="bulk-guest-textarea"
                rows={5}
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                placeholder={'Anh Dũng\nThảo\nMinh Khôi\nGia đình chú Ba'}
                className="mt-2.5 w-full rounded-tag border-2 border-ink bg-bg-ivory p-3 font-body text-sm leading-relaxed font-medium text-ink placeholder:text-ink-muted/70 focus:border-cobalt focus:outline-none"
              />

              <button
                type="button"
                onClick={handleAddBulkGuests}
                className="mt-3 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-card border-2 border-ink bg-cobalt px-4 py-2.5 font-body text-sm font-extrabold text-bg-ivory shadow-solid-sm transition-colors hover:bg-cobalt-dark"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tạo & thêm vào danh sách gửi</span>
              </button>
            </section>

            {/* Thống kê tiến độ gửi + Danh sách theo dõi */}
            <section className="border-2 border-ink bg-surface p-4 shadow-solid-md sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-ink pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-tag border-[1.5px] border-ink bg-pastel-yellow px-2.5 py-1 font-body text-xs font-extrabold text-ink">
                    Đã gửi: {sentCount} / {bulkList.length} người
                  </span>
                </div>

                {bulkList.length > 0 ? (
                  <div className="flex items-center gap-2">
                    {confirmReset ? (
                      <>
                        <button
                          type="button"
                          onClick={handleResetBulkList}
                          className="cursor-pointer rounded-tag border-2 border-ink bg-coral px-2.5 py-1 font-body text-xs font-extrabold text-surface"
                        >
                          Xác nhận xóa hết
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="cursor-pointer rounded-tag border-2 border-ink bg-bg-ivory px-2.5 py-1 font-body text-xs font-bold text-ink"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResetBulkList}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-tag border-[1.5px] border-ink bg-bg-ivory px-2.5 py-1 font-body text-xs font-bold text-coral transition-colors hover:bg-coral hover:text-surface"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Xóa danh sách</span>
                      </button>
                    )}
                  </div>
                ) : null}
              </div>

              {/* Thanh tiến độ gửi phẳng */}
              {bulkList.length > 0 ? (
                <div className="mt-3 h-2 w-full overflow-hidden border-[1.5px] border-ink bg-bg-ivory-alt">
                  <div
                    style={{
                      width: `${Math.round((sentCount / bulkList.length) * 100)}%`,
                    }}
                    className="h-full bg-cobalt transition-all duration-300"
                  />
                </div>
              ) : null}

              {bulkList.length === 0 ? (
                <p className="py-8 text-center font-body text-xs font-medium text-ink-muted sm:text-sm">
                  Chưa có khách nào trong danh sách. Dán danh sách tên ở ô phía
                  trên để tạo link hàng loạt nhé!
                </p>
              ) : (
                <ul className="mt-3 flex flex-col divide-y-[1.5px] divide-ink">
                  {bulkList.map((item) => {
                    const itemUrl = buildInviteUrl({
                      name: item.name,
                      prefix: item.prefix,
                      cleanMode,
                    });
                    const itemMessage = formatInviteMessage(
                      messageTemplate,
                      item.name,
                      itemUrl,
                    );

                    return (
                      <li
                        key={item.id}
                        className={`flex flex-col gap-2.5 py-3 transition-opacity sm:flex-row sm:items-center sm:justify-between ${
                          item.sent ? 'opacity-70' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-tag bg-ink px-1.5 py-0.5 font-body text-[9px] font-extrabold text-bg-ivory uppercase">
                              {item.prefix}
                            </span>
                            <span
                              className={`truncate font-body text-sm font-extrabold text-ink ${
                                item.sent ? 'line-through' : ''
                              }`}
                            >
                              {item.name}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(
                                itemUrl,
                                `Đã copy link của ${item.name}!`,
                              )
                            }
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-tag border-[1.5px] border-ink bg-bg-ivory px-2.5 py-1 font-body text-[11px] font-extrabold text-ink transition-colors hover:bg-pastel-yellow"
                          >
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Link</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(
                                itemMessage,
                                `Đã copy tin nhắn cho ${item.name}!`,
                              )
                            }
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-tag border-[1.5px] border-ink bg-cobalt px-2.5 py-1 font-body text-[11px] font-extrabold text-bg-ivory transition-colors hover:bg-cobalt-dark"
                          >
                            <MessageSquareText
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>Tin nhắn</span>
                          </button>

                          <a
                            href={itemUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Mở thử thiệp của ${item.name}`}
                            title="Mở xem thử"
                            className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-tag border-[1.5px] border-ink bg-surface text-ink transition-colors hover:bg-bg-ivory-alt"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleToggleSent(item.id)}
                            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-tag border-[1.5px] border-ink px-2.5 py-1 font-body text-[11px] font-extrabold transition-colors ${
                              item.sent
                                ? 'bg-pastel-yellow text-ink'
                                : 'bg-surface text-ink-muted hover:text-ink'
                            }`}
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>{item.sent ? 'Đã gửi ✓' : 'Đánh dấu gửi'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            aria-label={`Xóa ${item.name} khỏi danh sách`}
                            title="Xóa dòng này"
                            className="inline-flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-tag border-[1.5px] border-ink bg-surface text-coral transition-colors hover:bg-coral hover:text-surface"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Toast phản hồi phẳng */}
      <AnimatePresence>
        {toastMessage ? (
          <motion.div
            key="admin-toast"
            role="status"
            aria-live="polite"
            variants={toastVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-badge border-2 border-bg-ivory bg-ink px-4 py-2 font-body text-xs font-extrabold whitespace-nowrap text-bg-ivory shadow-solid-sm sm:text-sm"
          >
            <Check
              className="h-4 w-4 shrink-0 text-pastel-yellow"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default InviteLinkGenerator;
