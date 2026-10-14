export type SlotKey = "9h" | "12h" | "15h";

export interface SlotConfig {
  id: SlotKey;
  title: string;
  timeLabel: string;
  shortTime: string;
  period: "morning" | "noon" | "afternoon";
}

export interface SlotData {
  isBooked: boolean;
  clientName: string;
  note?: string;
  contact?: string;
  tag?: string;
  imageUrl?: string;
  createdAt?: string;
}

export interface DayBooking {
  date: string; // YYYY-MM-DD
  slots: {
    "9h": SlotData;
    "12h": SlotData;
    "15h": SlotData;
  };
}

export type BookingsMap = Record<string, DayBooking>;

export type ViewMode = "day" | "week" | "month";
