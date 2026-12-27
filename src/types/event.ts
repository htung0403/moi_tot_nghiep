export type StorySectionId =
  | 'hero'
  | 'schedule'
  | 'location'
  | 'guide'
  | 'finale';

export type AccentTone = 'cobalt' | 'coral' | 'yellow' | 'ink';

export interface FeatureFlags {
  /** Bộ đếm ngược tới giờ làm lễ */
  countdown: boolean;
  /** Biểu mẫu xác nhận tham dự (RSVP) */
  rsvp: boolean;
  /** Sổ lưu bút lời chúc tốt nghiệp */
  guestbook: boolean;
  /** Thư viện ảnh kỷ niệm */
  gallery: boolean;
}

export interface GraduateProfile {
  /** Họ và tên đầy đủ */
  fullName: string;
  /** Tên hiển thị cỡ đại (Wordmark trung tâm) */
  wordmarkName: string;
  /** Nhãn di sản đặt cạnh tên, vd: "Class of 2026" */
  classOfLabel: string;
  /** Chuyên ngành & Khoa */
  major: string;
  faculty: string;
}

export interface HeroConfig {
  /** Dòng chữ nhỏ trên cùng bìa (eyebrow) */
  eyebrow: string;
  /** Tiêu đề chính của sự kiện */
  title: string;
  /** Lời chào mở màn ngắn gọn */
  greeting: string;
  /** Tiền tố khi có tên khách mời qua ?to=... */
  guestBadgePrefix: string;
  /** Câu chào mặc định khi không có ?to=... */
  defaultGuestFallback: string;
  /** Gợi ý cuộn xuống ở chân Hero */
  scrollHint: string;
}

export interface ScheduleMilestone {
  id: string;
  /** Mốc giờ (vd: "08:30") */
  time: string;
  /** Tên hoạt động */
  title: string;
  /** Mô tả ngắn gọn */
  description: string;
  /** Nhãn phân loại ngắn */
  tag: string;
  /** Màu nhấn phẳng theo design tokens */
  accent: AccentTone;
  /** Đánh dấu khung giờ vàng cần làm nổi bật đặc biệt */
  isHighlight?: boolean;
  /** Đánh dấu hoạt động không bắt buộc (vd: tăng 2) */
  isOptional?: boolean;
}

export interface EventSchedule {
  /** Ngày theo chuẩn ISO (YYYY-MM-DD) dùng cho .ics và countdown */
  dateISO: string;
  /** Giờ bắt đầu theo định dạng 24h (HH:mm) */
  startTime: string;
  /** Giờ kết thúc theo định dạng 24h (HH:mm) */
  endTime: string;
  /** Múi giờ IANA */
  timezone: string;
  /** Chuỗi ngày hiển thị thân thiện tiếng Việt */
  dateDisplay: string;
  /** Chuỗi giờ hiển thị trên bảng và thiệp */
  timeDisplay: string;
  /** Danh sách các mốc giờ quan trọng trong ngày lễ */
  milestones: ScheduleMilestone[];
}

export interface LocationConfig {
  /** Tên đầy đủ của trường */
  universityName: string;
  /** Tên viết tắt (vd: HCMUTE) */
  universityShortName: string;
  /** Tòa nhà / Khu */
  building: string;
  /** Hội trường / Phòng */
  room: string;
  /** 2 dòng địa điểm ngắn gọn hiển thị trên mặt bảng Chibi (không bị cắt ...) */
  boardLine1: string;
  boardLine2: string;
  /** Địa chỉ chi tiết */
  address: string;
  /** Ghi chú gửi xe, cổng vào, hướng dẫn tìm tòa nhà */
  parkingNote: string;
  /** Link mở ứng dụng Google Maps */
  googleMapsUrl: string;
  /** URL iframe nhúng Google Maps */
  googleMapsEmbedSrc: string;
  /** Đường dẫn ảnh nền khuôn viên trường trong public/ */
  campusBgImage: string;
}

export interface DresscodeColor {
  name: string;
  hex: string;
  note?: string;
}

export interface RescueContact {
  id: string;
  /** Vai trò (vd: "Chính chủ", "Bạn hỗ trợ đón khách") */
  role: string;
  name: string;
  phoneDisplay: string;
  phoneHref: string;
  note?: string;
}

export interface GuideConfig {
  /** Gợi ý trang phục tóm tắt */
  dresscodeSummary: string;
  /** Bảng màu dresscode gợi ý (tên màu + mã hex) */
  dresscodeColors: DresscodeColor[];
  /** Danh sách liên hệ cứu trợ khi lạc đường */
  rescueContacts: RescueContact[];
}

export interface FinaleConfig {
  /** Tiêu đề chặng kết (trước ngày lễ) */
  headline: string;
  /** Lời nhắn kết ấm áp */
  message: string;
  /** Chế độ sau lễ (mặc định false; bật true để chuyển sang trang cảm ơn + link album) */
  postEventMode: boolean;
  /** Tiêu đề khi bật postEventMode */
  postEventHeadline: string;
  /** Lời cảm ơn khi bật postEventMode */
  postEventMessage: string;
  /** Đường dẫn album ảnh sau lễ */
  albumUrl: string;
  /** Nhãn nút mở album ảnh */
  albumButtonLabel: string;
}

export interface ChibiPoseMap {
  hero: string;
  schedule: string;
  location: string;
  finale: string;
}

export interface ChibiStageConfig {
  /** Đường dẫn ảnh Chibi cầm bảng mặc định (dùng làm fallback) */
  imageSrc: string;
  /** Mô tả alt cho trình đọc màn hình */
  imageAlt: string;
  /** Nhãn nhỏ trên cùng của tấm bảng */
  boardEyebrow: string;
  /** Bộ 4 tư thế Chibi theo từng chặng cuộn */
  poses: ChibiPoseMap;
  /** Mô tả alt tương ứng từng tư thế */
  poseAlts: ChibiPoseMap;
  /** Câu thoại ngắn gắn cùng tư thế Chibi ở các chặng */
  poseCaptions: {
    schedule: string;
    location: string;
    finale: string;
  };
  /** Mảng câu thoại vui khi người xem bấm vào Chibi */
  speechLines: string[];
}

export interface EventConfig {
  graduate: GraduateProfile;
  hero: HeroConfig;
  schedule: EventSchedule;
  location: LocationConfig;
  guide: GuideConfig;
  finale: FinaleConfig;
  chibi: ChibiStageConfig;
  featureFlags: FeatureFlags;
}
