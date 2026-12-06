"use client";

import React from "react";
import {
  Clock,
  Plus,
  FileText,
  Phone,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from "lucide-react";
import { BookingsMap, SlotKey, SlotData } from "@/types/booking";
import { FIXED_SLOTS } from "@/lib/constants";
import {
  toDateString,
  getDayOfWeekNameVN,
  formatDayMonth,
  getDayOccupancy,
  isSameDay,
} from "@/lib/date-utils";

interface MobileDayViewProps {
  date: Date;
  todayDate: Date;
  bookings: BookingsMap;
  onPrevDay: () => void;
  onNextDay: () => void;
  onSlotClickEmpty: (dateStr: string, slotKey: SlotKey) => void;
  onSlotClickBooked: (
    dateStr: string,
    slotKey: SlotKey,
    slotData: SlotData
  ) => void;
  onQuickDelete: (dateStr: string, slotKey: SlotKey) => void;
}

// ONLY 3 slot colors are allowed in the entire app: 9h (Rose), 12h (Amber), 15h (Emerald)
const SLOT_STYLES: Record<
  SlotKey,
  {
    cardBg: string;
    badgeBg: string;
  }
> = {
  "9h": {
    cardBg:
      "border-l-4 border-l-rose-500 bg-rose-50/50 hover:bg-rose-50/80 dark:bg-rose-950/20 dark:hover:bg-rose-950/30 border-neutral-200/80 dark:border-neutral-800",
    badgeBg: "bg-rose-500 text-white font-bold shadow-2xs",
  },
  "12h": {
    cardBg:
      "border-l-4 border-l-amber-400 bg-amber-50/50 hover:bg-amber-50/80 dark:bg-amber-950/20 dark:hover:bg-amber-950/30 border-neutral-200/80 dark:border-neutral-800",
    badgeBg: "bg-amber-400 text-amber-950 font-extrabold shadow-2xs",
  },
  "15h": {
    cardBg:
      "border-l-4 border-l-emerald-500 bg-emerald-50/50 hover:bg-emerald-50/80 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/30 border-neutral-200/80 dark:border-neutral-800",
    badgeBg: "bg-emerald-500 text-white font-bold shadow-2xs",
  },
};

export function MobileDayView({
  date,
  todayDate,
  bookings,
  onPrevDay,
  onNextDay,
  onSlotClickEmpty,
  onSlotClickBooked,
  onQuickDelete,
}: MobileDayViewProps) {
  const dateStr = toDateString(date);
  const dayBooking = bookings[dateStr];
  const occupancy = getDayOccupancy(dayBooking);
  const isToday = isSameDay(date, todayDate);
  const dayNameVN = getDayOfWeekNameVN(date);
  const formattedDM = formatDayMonth(date);

  return (
    <div className="space-y-3">
      {/* Day Title & Occupancy Banner (Minimalist Monochrome) */}
      <div className="flex items-center justify-between px-1 py-1">
        <div className="flex items-center gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                {dayNameVN}
              </h2>
              {isToday && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 leading-none">
                  Hôm nay
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Ngày {formattedDM}, {date.getFullYear()}
            </p>
          </div>
        </div>

        {/* Occupancy Badge (Minimalist Monochrome) */}
        <div className="px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
          {occupancy.badgeText}
        </div>
      </div>

      {/* 3 Fixed Mobile Slot Cards */}
      <div className="space-y-2.5">
        {FIXED_SLOTS.map((slotConfig) => {
          const slotData: SlotData | undefined =
            dayBooking?.slots?.[slotConfig.id];
          const isBooked = Boolean(slotData?.isBooked);
          const style = SLOT_STYLES[slotConfig.id];

          if (isBooked && slotData) {
            return (
              <div
                key={slotConfig.id}
                onClick={() =>
                  onSlotClickBooked(dateStr, slotConfig.id, slotData)
                }
                className={`relative p-3.5 sm:p-4 rounded-2xl border shadow-2xs hover:shadow-xs transition-all active:scale-[0.99] cursor-pointer ${style.cardBg}`}
              >
                {/* Header of card: Time, Ca name, Tag */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] ${style.badgeBg}`}
                    >
                      {slotConfig.shortTime} - {slotConfig.title}
                    </span>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      ({slotConfig.timeLabel})
                    </span>
                  </div>

                  {slotData.tag && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700">
                      {slotData.tag}
                    </span>
                  )}
                </div>

                {/* Main Content Body: Name + Note + Optional Nail Image Thumbnail */}
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-bold text-neutral-900 dark:text-neutral-100 mb-1 leading-snug">
                      {slotData.clientName}
                    </div>

                    {slotData.note && (
                      <div className="flex items-start gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 mb-2">
                        <FileText className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2 leading-relaxed">
                          {slotData.note}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Nail Sample Image Thumbnail if present */}
                  {slotData.imageUrl && (
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-neutral-200 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 shadow-2xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slotData.imageUrl}
                        alt="Mẫu nails"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 right-0 p-0.5 bg-black/60 rounded-tl-md">
                        <ImageIcon className="w-2.5 h-2.5 text-white" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Contact quick actions for mobile */}
                {slotData.contact && (
                  <div className="flex items-center gap-2 pt-2 border-t border-neutral-200/60 dark:border-neutral-800">
                    <a
                      href={
                        slotData.contact.startsWith("http")
                          ? slotData.contact
                          : `tel:${slotData.contact.replace(/[^\d+]/g, "")}`
                      }
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700 transition"
                    >
                      <Phone className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Gọi: {slotData.contact}</span>
                    </a>

                    <div className="ml-auto flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSlotClickBooked(dateStr, slotConfig.id, slotData);
                        }}
                        className="p-1.5 rounded-lg bg-white/80 dark:bg-neutral-800 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-neutral-700 border border-neutral-200/60 dark:border-neutral-700 transition cursor-pointer"
                        title="Xem chi tiết"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickDelete(dateStr, slotConfig.id);
                        }}
                        className="p-1.5 rounded-lg bg-white/80 dark:bg-neutral-800 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 border border-neutral-200/60 dark:border-neutral-700 transition cursor-pointer"
                        title="Hủy slot"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          }

          /* MOBILE EMPTY CARD (Minimalist Monochrome) */
          return (
            <button
              key={slotConfig.id}
              type="button"
              onClick={() => onSlotClickEmpty(dateStr, slotConfig.id)}
              className="w-full text-left p-4 rounded-2xl border-2 border-dashed border-neutral-200 dark:border-neutral-800 bg-white/60 hover:bg-white dark:bg-neutral-900/40 dark:hover:bg-neutral-900/80 active:bg-neutral-100 dark:active:bg-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{slotConfig.shortTime}</span>
                    <span className="font-normal">
                      - {slotConfig.title} ({slotConfig.timeLabel})
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-sm font-bold text-neutral-700 dark:text-neutral-300 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
                    <Plus className="w-4 h-4 text-neutral-500 group-hover:text-neutral-900 dark:group-hover:text-white" />
                    <span>+ Trống (Chạm để đặt lịch)</span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 group-hover:bg-neutral-200 dark:group-hover:bg-neutral-700 group-hover:text-neutral-800 dark:group-hover:text-neutral-200 transition-colors">
                  Còn trống
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Prev / Next Day Navigator */}
      <div className="flex items-center justify-between pt-2 px-1">
        <button
          type="button"
          onClick={onPrevDay}
          className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition cursor-pointer shadow-2xs"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Ngày trước</span>
        </button>

        <button
          type="button"
          onClick={onNextDay}
          className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 transition cursor-pointer shadow-2xs"
        >
          <span>Ngày sau</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
