import type { EventConfig } from '../types/event';

/**
 * Escape ký tự đặc biệt theo chuẩn RFC 5545 (iCalendar)
 */
function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Chuyển đổi dateISO (YYYY-MM-DD) và time (HH:mm) thành định dạng YYYYMMDDTHHMMSS
 */
function formatLocalIcsDateTime(dateISO: string, timeHHmm: string): string {
  const cleanDate = dateISO.replace(/-/g, '');
  const [hours = '00', minutes = '00'] = timeHHmm.split(':');
  return `${cleanDate}T${hours.padStart(2, '0')}${minutes.padStart(2, '0')}00`;
}

/**
 * Tạo dấu thời gian UTC chuẩn YYYYMMDDTHHMMSSZ cho DTSTAMP
 */
function formatUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

/**
 * Sinh nội dung tệp .ics thuần phía client từ eventConfig
 */
export function buildIcsContent(config: EventConfig): string {
  const { graduate, hero, schedule, location, guide } = config;
  const primaryContact = guide.rescueContacts[0];

  const dtStart = formatLocalIcsDateTime(schedule.dateISO, schedule.startTime);
  const dtEnd = formatLocalIcsDateTime(schedule.dateISO, schedule.endTime);
  const dtStamp = formatUtcTimestamp(new Date());
  const uid = `graduation-${schedule.dateISO}-${
    graduate.wordmarkName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'hcmute'
  }@moi-tot-nghiep.local`;

  const summary = `${hero.title} — ${graduate.fullName} (${location.universityShortName})`;
  const fullLocation = `${location.room}, ${location.building}, ${location.universityName}, ${location.address}`;
  const descriptionLines = [
    hero.greeting,
    `Địa điểm: ${location.room} — ${location.building} (${location.universityShortName})`,
    `Gửi xe: ${location.parkingNote}`,
    `Bản đồ: ${location.googleMapsUrl}`,
    ...(primaryContact
      ? [`Liên hệ: ${primaryContact.name} (${primaryContact.phoneDisplay})`]
      : []),
  ];

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Moi Tot Nghiep//HCMUTE Graduation Invitation//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    `TZID:${schedule.timezone}`,
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0700',
    'TZOFFSETTO:+0700',
    'TZNAME:+07',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=${schedule.timezone}:${dtStart}`,
    `DTEND;TZID=${schedule.timezone}:${dtEnd}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines.join('\n'))}`,
    `LOCATION:${escapeIcsText(fullLocation)}`,
    `URL:${location.googleMapsUrl}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

/**
 * Tạo và kích hoạt tải file .ics về thiết bị người dùng (không cần backend)
 */
export function downloadIcsFile(
  config: EventConfig,
  filename = 'le-tot-nghiep-hcmute.ics',
): void {
  const icsContent = buildIcsContent(config);
  const blob = new Blob([icsContent], {
    type: 'text/calendar;charset=utf-8',
  });
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
