import { SlotConfig, SlotKey, BookingsMap } from "@/types/booking";

export const FIXED_SLOTS: SlotConfig[] = [
  {
    id: "9h",
    title: "Ca sáng",
    timeLabel: "09:00 - 11:00",
    shortTime: "09:00",
    period: "morning",
  },
  {
    id: "12h",
    title: "Ca trưa",
    timeLabel: "12:00 - 14:00",
    shortTime: "12:00",
    period: "noon",
  },
  {
    id: "15h",
    title: "Ca chiều",
    timeLabel: "15:00 - 17:00",
    shortTime: "15:00",
    period: "afternoon",
  },
];

export const BOOKING_TAGS = ["Tay", "Chân", "Tay - Chân"];

// Helper to format Date to YYYY-MM-DD
export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getInitialMockBookings(today: Date = new Date("2026-10-13T00:00:00")): BookingsMap {
  const mock: BookingsMap = {};

  const addDay = (offset: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    return formatDateKey(d);
  };

  const dayMinus1 = addDay(-1);
  const day0 = addDay(0);
  const day1 = addDay(1);
  const day2 = addDay(2);
  const day3 = addDay(3);
  const day4 = addDay(4);

  // Yesterday
  mock[dayMinus1] = {
    date: dayMinus1,
    slots: {
      "9h": {
        isBooked: true,
        clientName: "Chị Lan Anh",
        note: "Sơn gel thạch màu hồng pastel",
        contact: "0912.345.678",
        tag: "Tay",
      },
      "12h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
      "15h": {
        isBooked: true,
        clientName: "Chị Thảo Nguyên",
        note: "Chà gót + sơn dưỡng móng chân",
        contact: "0988.223.344",
        tag: "Chân",
      },
    },
  };

  // Today
  mock[day0] = {
    date: day0,
    slots: {
      "9h": {
        isBooked: true,
        clientName: "Chị Ngọc Mai",
        note: "Combo tay chân vẽ móng nghệ thuật",
        contact: "0905.123.456",
        tag: "Tay - Chân",
      },
      "12h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
      "15h": {
        isBooked: true,
        clientName: "Thu Trang",
        note: "Đắp gel nhũ + đính đá nhẹ",
        contact: "0987.654.321",
        tag: "Tay",
        imageUrl:
          "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'><rect width='240' height='240' rx='24' fill='%23f7ede2'/><circle cx='120' cy='120' r='85' fill='%23f5cac3'/><path d='M95 55 C95 32 145 32 145 55 L150 170 C150 190 90 190 90 170 Z' fill='%23f28482'/><path d='M105 50 C105 40 135 40 135 50 L137 100 C137 105 103 105 103 100 Z' fill='%23ffffff' opacity='0.85'/><circle cx='120' cy='70' r='5' fill='%23ffffff'/><circle cx='115' cy='88' r='3.5' fill='%23ffffff'/><circle cx='126' cy='105' r='4' fill='%23ffffff'/></svg>",
      },
    },
  };

  // Tomorrow
  mock[day1] = {
    date: day1,
    slots: {
      "9h": {
        isBooked: true,
        clientName: "Chị Phương Uyên",
        note: "Dưỡng phục hồi móng + làm sạch da",
        contact: "0934.112.233",
        tag: "Chân",
      },
      "12h": {
        isBooked: true,
        clientName: "Hương Giang",
        note: "Combo tay chân đón tiệc cưới",
        contact: "0909.887.766",
        tag: "Tay - Chân",
      },
      "15h": {
        isBooked: true,
        clientName: "Thanh Trúc",
        note: "Sơn đầu móng kiểu Pháp (French)",
        contact: "0918.445.566",
        tag: "Tay",
      },
    },
  };

  // Day after tomorrow
  mock[day2] = {
    date: day2,
    slots: {
      "9h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
      "12h": {
        isBooked: true,
        clientName: "Phạm Quỳnh Chi",
        note: "Trọn gói combo tay chân thư giãn",
        contact: "0977.888.999",
        tag: "Tay - Chân",
      },
      "15h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
    },
  };

  // Day 3
  mock[day3] = {
    date: day3,
    slots: {
      "9h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
      "12h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
      "15h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
    },
  };

  // Day 4
  mock[day4] = {
    date: day4,
    slots: {
      "9h": {
        isBooked: true,
        clientName: "Minh Thư",
        note: "Sơn gel ombre màu thạch",
        contact: "0944.332.211",
        tag: "Tay",
      },
      "12h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
      "15h": {
        isBooked: false,
        clientName: "",
        note: "",
      },
    },
  };

  return mock;
}
