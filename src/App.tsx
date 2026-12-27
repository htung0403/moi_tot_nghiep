import { lazy, Suspense, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import { eventConfig } from './data/eventConfig';
import { useActiveSection } from './hooks/useActiveSection';
import { usePreloadImages } from './hooks/usePreloadImages';
import { parseGuestParam } from './utils/guestParam';
import { ChibiStage } from './components/ChibiStage';
import {
  BackgroundStage,
  ScrollProgressBar,
  ScrollRevealSection,
  SectionDotsNav,
  StickyMiniChibi,
} from './components/scrollytelling';
import {
  FinaleSection,
  GuideSection,
  LocationSection,
  ScheduleSection,
} from './components/sections';

// Tải tách chunk công cụ tạo link ẩn để khách bình thường không bao giờ tải mã quản trị
const InviteLinkGenerator = lazy(
  () => import('./components/admin/InviteLinkGenerator'),
);

export function App() {
  const guestInfo = useMemo(() => {
    if (typeof window === 'undefined') {
      return parseGuestParam('');
    }
    return parseGuestParam(window.location.search);
  }, []);

  const activeSection = useActiveSection('hero');
  const isDarkBackdrop =
    activeSection === 'location' || activeSection === 'finale';

  const preloadUrls = useMemo(
    () =>
      guestInfo.isLinkGenerator
        ? []
        : [
            eventConfig.chibi.poses.hero,
            eventConfig.chibi.poses.schedule,
            eventConfig.chibi.poses.location,
            eventConfig.chibi.poses.finale,
            eventConfig.location.campusBgImage,
          ],
    [guestInfo.isLinkGenerator],
  );
  usePreloadImages(preloadUrls);

  // Chế độ ẩn: chỉ kích hoạt khi URL có `?tao-link=1`
  if (guestInfo.isLinkGenerator) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense
          fallback={
            <div className="bg-editorial-dot-grid flex min-h-[100svh] items-center justify-center font-body text-sm font-bold text-ink">
              Đang mở trình tạo link...
            </div>
          }
        >
          <InviteLinkGenerator config={eventConfig} />
        </Suspense>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Dùng overflow-x-clip thay vì overflow-x-hidden để vừa chống tràn ngang vừa giữ nguyên lg:sticky */}
      <div className="relative isolate min-h-[100svh] overflow-x-clip bg-transparent text-ink">
        {/* Lớp nền động cố định phía sau toàn trang (chỉ animate opacity & transform) */}
        <BackgroundStage
          activeSection={activeSection}
          campusBgImage={eventConfig.location.campusBgImage}
        />

        {/* Thanh tiến trình cuộn phẳng kèm icon mũ cử nhân cố định cạnh trên */}
        <ScrollProgressBar />

        {/* Hành trình 5 chặng Scrollytelling (bỏ z-10 để mix-blend-multiply của Chibi hòa trực tiếp vào BackgroundStage) */}
        <main className="relative">
          {/* Chặng 1: Hero — Sân khấu Chibi mở màn (chibi-board.webp) */}
          <ScrollRevealSection
            sectionId="hero"
            ariaLabel="Mở màn thư mời tốt nghiệp"
            disableReveal
          >
            <ChibiStage
              config={eventConfig}
              guestInfo={guestInfo}
              isDarkBackdrop={isDarkBackdrop}
            />
          </ScrollRevealSection>

          {/* Chặng 2: Schedule — Thời gian & Khung giờ vàng (chibi-schedule.webp) */}
          <ScheduleSection
            config={eventConfig}
            isDarkBackdrop={isDarkBackdrop}
          />

          {/* Chặng 3: Location — Địa điểm HCMUTE, gửi xe & Google Maps (chibi-map.webp) */}
          <LocationSection
            config={eventConfig}
            isDarkBackdrop={isDarkBackdrop}
          />

          {/* Chặng 4: Guide — Dresscode & đội cứu trợ khi lạc */}
          <GuideSection config={eventConfig} isDarkBackdrop={isDarkBackdrop} />

          {/* Chặng 5: Finale — Chốt kèo & Chế độ hậu lễ (chibi-celebrate.webp) */}
          <FinaleSection
            config={eventConfig}
            guestInfo={guestInfo}
            isDarkBackdrop={isDarkBackdrop}
          />
        </main>

        {/* Thanh điều hướng nhanh 5 chấm cố định bên phải trên desktop */}
        <SectionDotsNav currentSection={activeSection} />

        {/* Chibi mini gắn góc dưới phải, tự đổi tư thế theo chặng đang xem */}
        <StickyMiniChibi
          chibi={eventConfig.chibi}
          guestName={guestInfo.name}
          activeSection={activeSection}
          visible={activeSection !== 'hero'}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
