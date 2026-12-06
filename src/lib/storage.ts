import { BookingsMap, DayBooking, SlotData, SlotKey } from "@/types/booking";
import { getInitialMockBookings } from "./constants";

const STORAGE_KEY = "timeline_bookings_v2";
const SLOT_KEYS: SlotKey[] = ["9h", "12h", "15h"];
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function loadBookingsFromStorage(): BookingsMap {
  if (typeof window === "undefined") {
    return getInitialMockBookings();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialMockBookings();
      saveBookingsToStorage(initial);
      return initial;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading bookings from localStorage:", error);
    return getInitialMockBookings();
  }
}

/**
 * Persists bookings. Returns false when the write fails (most often because
 * the browser's localStorage quota is full from base64 nail photos), so the
 * caller can warn the user that the latest change was not saved.
 */
export function saveBookingsToStorage(bookings: BookingsMap): boolean {
  if (typeof window === "undefined") return true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    return true;
  } catch (error) {
    console.error("Error saving bookings to localStorage:", error);
    return false;
  }
}

export function createEmptyDayBooking(dateStr: string): DayBooking {
  return {
    date: dateStr,
    slots: {
      "9h": { isBooked: false, clientName: "", note: "" },
      "12h": { isBooked: false, clientName: "", note: "" },
      "15h": { isBooked: false, clientName: "", note: "" },
    },
  };
}

// The update helpers below are pure: persistence happens in one place
// (the page's save effect), so failures can be reported to the user.

export function updateSlotBooking(
  prevMap: BookingsMap,
  dateStr: string,
  slotKey: SlotKey,
  slotData: SlotData
): BookingsMap {
  const existingDay = prevMap[dateStr] || createEmptyDayBooking(dateStr);
  return {
    ...prevMap,
    [dateStr]: {
      ...existingDay,
      slots: {
        ...existingDay.slots,
        [slotKey]: { ...slotData },
      },
    },
  };
}

export function clearSlotBooking(
  prevMap: BookingsMap,
  dateStr: string,
  slotKey: SlotKey
): BookingsMap {
  return updateSlotBooking(prevMap, dateStr, slotKey, {
    isBooked: false,
    clientName: "",
    note: "",
    contact: "",
    tag: "",
  });
}

export function moveSlotBooking(
  prevMap: BookingsMap,
  fromDateStr: string,
  fromSlotKey: SlotKey,
  toDateStr: string,
  toSlotKey: SlotKey
): BookingsMap {
  const fromDay = prevMap[fromDateStr];
  if (!fromDay || !fromDay.slots[fromSlotKey]?.isBooked) return prevMap;
  if (fromDateStr === toDateStr && fromSlotKey === toSlotKey) return prevMap;
  // Never overwrite another client's booking.
  if (prevMap[toDateStr]?.slots[toSlotKey]?.isBooked) return prevMap;

  const slotToMove = { ...fromDay.slots[fromSlotKey] };
  const cleared = clearSlotBooking(prevMap, fromDateStr, fromSlotKey);
  return updateSlotBooking(cleared, toDateStr, toSlotKey, slotToMove);
}

function optionalString(value: unknown, field: string, where: string): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    throw new Error(`${where}: trường "${field}" phải là chuỗi`);
  }
  return value;
}

function parseSlot(value: unknown, where: string): SlotData {
  if (value === undefined || value === null) {
    return { isBooked: false, clientName: "", note: "" };
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${where}: dữ liệu ca không hợp lệ`);
  }
  const v = value as Record<string, unknown>;
  if (typeof v.isBooked !== "boolean") {
    throw new Error(`${where}: thiếu hoặc sai trường "isBooked"`);
  }
  const clientName = optionalString(v.clientName, "clientName", where) ?? "";
  if (v.isBooked && !clientName.trim()) {
    throw new Error(`${where}: ca đã đặt nhưng thiếu tên khách`);
  }
  const slot: SlotData = { isBooked: v.isBooked, clientName };
  const note = optionalString(v.note, "note", where);
  const contact = optionalString(v.contact, "contact", where);
  const tag = optionalString(v.tag, "tag", where);
  const imageUrl = optionalString(v.imageUrl, "imageUrl", where);
  const createdAt = optionalString(v.createdAt, "createdAt", where);
  if (note !== undefined) slot.note = note;
  if (contact !== undefined) slot.contact = contact;
  if (tag !== undefined) slot.tag = tag;
  if (imageUrl !== undefined) slot.imageUrl = imageUrl;
  if (createdAt !== undefined) slot.createdAt = createdAt;
  return slot;
}

/**
 * Validates untrusted JSON (e.g. an imported backup) and returns a clean
 * BookingsMap. Throws an Error with a Vietnamese message describing the
 * first problem found.
 */
export function parseBookingsMap(input: unknown): BookingsMap {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new Error("Dữ liệu phải là một object theo ngày (YYYY-MM-DD)");
  }
  const result: BookingsMap = {};
  for (const [dateKey, day] of Object.entries(input as Record<string, unknown>)) {
    if (!DATE_KEY_RE.test(dateKey)) {
      throw new Error(`Khoá ngày "${dateKey}" không đúng định dạng YYYY-MM-DD`);
    }
    if (typeof day !== "object" || day === null || Array.isArray(day)) {
      throw new Error(`Ngày ${dateKey}: dữ liệu không hợp lệ`);
    }
    const slots = (day as Record<string, unknown>).slots;
    if (typeof slots !== "object" || slots === null || Array.isArray(slots)) {
      throw new Error(`Ngày ${dateKey}: thiếu trường "slots"`);
    }
    const s = slots as Record<string, unknown>;
    result[dateKey] = {
      date: dateKey,
      slots: {
        "9h": parseSlot(s["9h"], `Ngày ${dateKey}, ca 9h`),
        "12h": parseSlot(s["12h"], `Ngày ${dateKey}, ca 12h`),
        "15h": parseSlot(s["15h"], `Ngày ${dateKey}, ca 15h`),
      },
    };
    const unknownKeys = Object.keys(s).filter((k) => !SLOT_KEYS.includes(k as SlotKey));
    if (unknownKeys.length > 0) {
      throw new Error(`Ngày ${dateKey}: ca không xác định "${unknownKeys[0]}"`);
    }
  }
  return result;
}

export function exportBookingsAsJson(bookings: BookingsMap): void {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(bookings, null, 2)
  )}`;
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", jsonString);
  const timestamp = new Date().toISOString().slice(0, 10);
  downloadAnchor.setAttribute("download", `timeline-booking-${timestamp}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function getSampleBookings(): BookingsMap {
  return getInitialMockBookings();
}
