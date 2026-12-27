import type { EventConfig } from '../types/event';

/**
 * Nguồn dữ liệu duy nhất cho toàn bộ hành trình Scrollytelling thiệp mời tốt nghiệp.
 * Chỉnh sửa nhanh toàn bộ nội dung hiển thị, các mốc giờ và chế độ sau lễ tại đây.
 */
export const eventConfig: EventConfig = {
  graduate: {
    // TODO: cập nhật thông tin chính thức
    fullName: 'Nguyễn Hoàng Tùng',
    // TODO: cập nhật thông tin chính thức
    wordmarkName: 'Hoàng Tùng',
    // TODO: cập nhật thông tin chính thức
    classOfLabel: 'Class of 2026',
    // TODO: cập nhật thông tin chính thức
    major: 'Công nghệ Thông tin',
    // TODO: cập nhật thông tin chính thức
    faculty: 'Khoa Công nghệ Thông tin',
  },

  hero: {
    eyebrow: 'TRÂN TRỌNG KÍNH MỜI • LỄ TỐT NGHIỆP',
    // TODO: cập nhật thông tin chính thức
    title: 'THƯ MỜI TỐT NGHIỆP',
    // TODO: cập nhật thông tin chính thức
    greeting:
      'Bốn năm thanh xuân tại HCMUTE sắp khép lại bằng một cột mốc thật đáng nhớ. Kéo xuống cùng mình xem trọn lịch trình ngày tung mũ nhé!',
    guestBadgePrefix: 'Thân mời:',
    defaultGuestFallback: 'Thân mời bạn đến chung vui',
    scrollHint: 'Cuộn xuống xem hành trình',
  },

  schedule: {
    // TODO: cập nhật thông tin chính thức
    dateISO: '2026-06-20',
    // TODO: cập nhật thông tin chính thức
    startTime: '08:30',
    // TODO: cập nhật thông tin chính thức
    endTime: '11:30',
    timezone: 'Asia/Ho_Chi_Minh',
    // TODO: cập nhật thông tin chính thức
    dateDisplay: 'Thứ Bảy, 20/06/2026',
    // TODO: cập nhật thông tin chính thức
    timeDisplay: '08:30 – 11:30',
    // TODO: cập nhật thông tin chính thức
    milestones: [
      {
        id: 'ceremony',
        time: '08:30 – 10:15',
        title: 'Nghi thức Lễ Tốt Nghiệp chính',
        description:
          'Đón khách, ổn định chỗ ngồi tại Hội trường Lớn và bước lên sân khấu nhận bằng cử nhân.',
        tag: 'Lễ chính',
        accent: 'ink',
      },
      {
        id: 'photoshoot',
        time: '10:15 – 11:45',
        title: 'Khung giờ vàng chụp ảnh ngoài sảnh',
        description:
          'Mốc đẹp nhất để gặp mình, chụp ảnh tung mũ tại sảnh Tòa nhà Trung tâm và cổng 01 Võ Văn Ngân. Canh giờ này tới là gặp liền không phải chờ!',
        tag: 'Khung giờ vàng',
        accent: 'cobalt',
        isHighlight: true,
      },
      {
        id: 'afterparty',
        time: '12:00 – 14:30',
        title: 'Tiệc nhẹ & Tăng 2 ăn mừng',
        description:
          'Cùng hội bạn thân đi ăn trưa xả hơi gần khu vực Thủ Đức sau buổi lễ (nhắn trước để mình giữ chỗ nhé!).',
        tag: 'Tăng 2',
        accent: 'yellow',
        isOptional: true,
      },
    ],
  },

  location: {
    universityName: 'Trường Đại học Công nghệ Kỹ thuật TP.HCM',
    universityShortName: 'HCMUTE',
    // TODO: cập nhật thông tin chính thức
    building: 'Tòa nhà Trung tâm (Khu A)',
    // TODO: cập nhật thông tin chính thức
    room: 'Hội trường Lớn — Tầng trệt',
    // TODO: cập nhật thông tin chính thức (hiển thị gọn 2 dòng trên bảng Chibi)
    boardLine1: 'HCMUTE • Khu A',
    boardLine2: 'Hội trường Lớn – Tầng trệt',
    address: '01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM',
    // TODO: cập nhật thông tin chính thức
    parkingNote:
      'Gửi xe máy tại bãi giữ xe cổng chính 01 Võ Văn Ngân hoặc cổng Hoàng Diệu 2. Đi bộ thẳng vào Tòa nhà Trung tâm cao 12 tầng ở giữa sân trường là thấy sảnh Hội trường Lớn.',
    // TODO: cập nhật thông tin chính thức (gắn đúng pin tòa nhà/cổng đón)
    googleMapsUrl:
      'https://maps.google.com/?q=01+Vo+Van+Ngan,+Linh+Chieu,+Thu+Duc,+Ho+Chi+Minh+City',
    // TODO: cập nhật thông tin chính thức (URL iframe Google Maps chính xác)
    googleMapsEmbedSrc:
      'https://www.google.com/maps?q=01+Vo+Van+Ngan,+Linh+Chieu,+Thu+Duc,+Ho+Chi+Minh+City&z=17&output=embed',
    // Ảnh nền thực tế trong workspace: public/image/campus-bg.jpg
    // (Nếu bạn chuyển sang public/images/campus-bg.webp hãy cập nhật đường dẫn này)
    campusBgImage: '/image/campus-bg.jpg',
  },

  guide: {
    // TODO: cập nhật thông tin chính thức
    dresscodeSummary:
      'Trang phục lịch sự, thoải mái để chụp ảnh ngoài trời. Gợi ý phối cùng bảng màu nổi bật bên trên để lên hình thật đồng điệu!',
    dresscodeColors: [
      {
        name: 'Xanh Cobalt',
        hex: '#234EC2',
        note: 'Điểm nhấn nổi bật',
      },
      {
        name: 'Trắng Ngà',
        hex: '#FAF8F3',
        note: 'Thanh lịch, sáng ảnh',
      },
      {
        name: 'Đen Mực',
        hex: '#1D232A',
        note: 'Tối giản, sang trọng',
      },
      {
        name: 'Đỏ San Hô',
        hex: '#D64E40',
        note: 'Phụ kiện / hoa tươi',
      },
    ],
    // TODO: cập nhật thông tin chính thức
    rescueContacts: [
      {
        id: 'primary-graduate',
        role: 'Chính chủ tốt nghiệp',
        name: 'Hoàng Tùng',
        phoneDisplay: '0901 234 567',
        phoneHref: 'tel:+84901234567',
        note: 'Gọi mình sau 10:15 khi kết thúc nghi thức trong hội trường nhé!',
      },
      {
        id: 'helper-friend',
        role: 'Bạn hỗ trợ đón khách & giữ đồ',
        name: 'Minh Khôi (Hỗ trợ dẫn đường)',
        phoneDisplay: '0909 876 543',
        phoneHref: 'tel:+84909876543',
        note: 'Nếu mình đang trên sân khấu không nghe máy được, gọi Khôi ra cổng đón và giữ đồ phụ liền!',
      },
    ],
  },

  finale: {
    // TODO: cập nhật thông tin chính thức
    headline: 'HẸN GẶP BẠN NGÀY TUNG MŨ!',
    // TODO: cập nhật thông tin chính thức
    message:
      'Sự có mặt của bạn là món quà tốt nghiệp tuyệt vời nhất đối với mình. Nhớ sạc đầy pin điện thoại để cùng nhau lưu lại thật nhiều khoảnh khắc rực rỡ tại HCMUTE nhé!',
    // Đổi thành true sau khi lễ kết thúc để hiển thị lời cảm ơn & nút xem album ảnh
    postEventMode: false,
    postEventHeadline: 'CẢM ƠN BẠN ĐÃ ĐẾN CHUNG VUI!',
    postEventMessage:
      'Lễ tốt nghiệp đã diễn ra thật trọn vẹn nhờ có bạn bên cạnh. Toàn bộ ảnh đẹp đã được gom gọn trong album bên dưới — ghé tải ảnh ngay nhé!',
    // TODO: cập nhật thông tin chính thức (link Google Photos / Google Drive sau lễ)
    albumUrl: 'https://photos.google.com/',
    albumButtonLabel: 'Xem & tải ảnh chụp chung',
  },

  chibi: {
    // Ảnh thực tế nằm tại public/image/ (tự động fallback về chibi-board.webp nếu thiếu file)
    imageSrc: '/image/chibi-board.webp',
    imageAlt: 'Nhân vật Chibi mặc lễ phục tốt nghiệp HCMUTE cầm bảng thông tin',
    boardEyebrow: 'SAVE THE DATE • HCMUTE',
    poses: {
      hero: '/image/chibi-board.webp',
      schedule: '/image/chibi-schedule.webp',
      location: '/image/chibi-map.webp',
      finale: '/image/chibi-celebrate.webp',
    },
    poseAlts: {
      hero: 'Nhân vật Chibi mặc lễ phục tốt nghiệp HCMUTE cầm bảng thông tin',
      schedule: 'Nhân vật Chibi cầm đồng hồ nháy mắt nhắc giờ lễ tốt nghiệp',
      location: 'Nhân vật Chibi cầm bản đồ chỉ đường tới trường HCMUTE',
      finale: 'Nhân vật Chibi cầm bằng tốt nghiệp vẫy tay ăn mừng rạng rỡ',
    },
    poseCaptions: {
      schedule:
        'Nhớ canh đúng khung giờ vàng 10:15 ra sảnh chụp hình tung mũ với mình nha!',
      location:
        'Cổng 01 Võ Văn Ngân thẳng tiến — gửi xe xong đi thẳng vào Khu A là gặp liền!',
      finale:
        'Bằng tốt nghiệp đã sẵn sàng, chỉ chờ bạn tới chụp 1001 tấm ảnh kỷ niệm thôi!',
    },
    // TODO: cập nhật thông tin chính thức
    speechLines: [
      'Nhớ tới chụp hình với mình nha, có hoa càng vui, không hoa vẫn cười hết cỡ!',
      'Bốn năm cày deadline cuối cùng cũng tới ngày đội mũ cử nhân rồi!',
      'Tới cổng 01 Võ Văn Ngân alo một tiếng là có đội cứu trợ ra đón liền!',
      'Đừng quên bấm "Lưu lịch" để khỏi bị trễ giờ tung mũ nha!',
      'Sạc đầy pin điện thoại sẵn sàng chụp 1001 kiểu ảnh cùng mình nhé!',
    ],
  },

  featureFlags: {
    countdown: false,
    rsvp: false,
    guestbook: false,
    gallery: false,
  },
};
