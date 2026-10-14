import { BookingsMap, DayBooking, SlotData, SlotKey } from "@/types/booking";
import { getInitialMockBookings } from "./constants";

const STORAGE_KEY = "timeline_bookings_v2";

export function loadBookingsFromStorage(): BookingsMap {
  if (typeof window === "undefined") {
    return getInitialMockBookings();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialMockBookings();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (error) {
    console.error("Error reading bookings from localStorage:", error);
    return getInitialMockBookings();
  }
}

export function saveBookingsToStorage(bookings: BookingsMap): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch (error) {
    console.error("Error saving bookings to localStorage:", error);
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

export function updateSlotBooking(
  prevMap: BookingsMap,
  dateStr: string,
  slotKey: SlotKey,
  slotData: SlotData
): BookingsMap {
  const existingDay = prevMap[dateStr] || createEmptyDayBooking(dateStr);
  const updatedDay: DayBooking = {
    ...existingDay,
    slots: {
      ...existingDay.slots,
      [slotKey]: {
        ...slotData,
      },
    },
  };

  const newMap = {
    ...prevMap,
    [dateStr]: updatedDay,
  };

  saveBookingsToStorage(newMap);
  return newMap;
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

  const slotToMove = { ...fromDay.slots[fromSlotKey] };

  // First clear old
  let intermediate = clearSlotBooking(prevMap, fromDateStr, fromSlotKey);
  // Then set new
  return updateSlotBooking(intermediate, toDateStr, toSlotKey, slotToMove);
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

export function resetToSampleBookings(): BookingsMap {
  const fresh = getInitialMockBookings();
  saveBookingsToStorage(fresh);
  return fresh;
}
