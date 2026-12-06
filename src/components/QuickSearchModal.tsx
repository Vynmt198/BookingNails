"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, X, Calendar, Clock, ArrowRight, Image as ImageIcon } from "lucide-react";
import { BookingsMap, SlotKey, SlotData } from "@/types/booking";
import { FIXED_SLOTS } from "@/lib/constants";
import { parseDateString, getDayOfWeekNameVN, formatDayMonth } from "@/lib/date-utils";

interface QuickSearchModalProps {
  isOpen: boolean;
  bookings: BookingsMap;
  onClose: () => void;
  onSelectBooking: (dateStr: string, slotKey: SlotKey, slotData: SlotData) => void;
}

interface SearchResult {
  dateStr: string;
  slotKey: SlotKey;
  slotData: SlotData;
  clientName: string;
  note?: string;
  contact?: string;
  tag?: string;
  imageUrl?: string;
  timeLabel: string;
  shortTime: string;
  dayName: string;
  formattedDate: string;
}

export function QuickSearchModal({
  isOpen,
  bookings,
  onClose,
  onSelectBooking,
}: QuickSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Mounted fresh each time it opens (see page.tsx), so the query starts empty.
  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [isOpen]);

  if (!isOpen) return null;

  const allBookings: SearchResult[] = [];
  Object.entries(bookings).forEach(([dateStr, dayBooking]) => {
    if (!dayBooking?.slots) return;
    const dateObj = parseDateString(dateStr);
    const dayName = getDayOfWeekNameVN(dateObj);
    const formattedDate = formatDayMonth(dateObj);

    (Object.keys(dayBooking.slots) as SlotKey[]).forEach((slotKey) => {
      const slotData = dayBooking.slots[slotKey];
      if (slotData?.isBooked) {
        const config = FIXED_SLOTS.find((s) => s.id === slotKey);
        allBookings.push({
          dateStr,
          slotKey,
          slotData,
          clientName: slotData.clientName,
          note: slotData.note,
          contact: slotData.contact,
          tag: slotData.tag,
          imageUrl: slotData.imageUrl,
          timeLabel: config?.timeLabel || "",
          shortTime: config?.shortTime || "",
          dayName,
          formattedDate,
        });
      }
    });
  });

  const filtered = query.trim()
    ? allBookings.filter((item) => {
        const q = query.toLowerCase();
        return (
          item.clientName.toLowerCase().includes(q) ||
          item.note?.toLowerCase().includes(q) ||
          item.contact?.toLowerCase().includes(q) ||
          item.tag?.toLowerCase().includes(q) ||
          item.dateStr.includes(q)
        );
      })
    : allBookings.slice(0, 8);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white dark:bg-neutral-900 rounded-t-3xl sm:rounded-2xl shadow-2xl border-t sm:border border-neutral-200 dark:border-neutral-800 overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mt-2.5 sm:hidden shrink-0" />

        <div className="flex items-center px-4 py-3.5 border-b border-neutral-100 dark:border-neutral-800 gap-2.5 shrink-0">
          <Search className="w-5 h-5 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên khách, ghi chú, SĐT..."
            className="w-full bg-transparent text-base text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none"
          />
          {query ? (
            <button
              onClick={() => setQuery("")}
              className="p-1 rounded-md text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onClose}
              className="text-xs font-semibold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 px-2 py-1"
            >
              Đóng
            </button>
          )}
        </div>

        <div className="overflow-y-auto p-2 divide-y divide-neutral-100 dark:divide-neutral-800/60 flex-1">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-400">
              Không tìm thấy lịch hẹn nào phù hợp với &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={`${item.dateStr}-${item.slotKey}`}
                type="button"
                onClick={() => {
                  onSelectBooking(item.dateStr, item.slotKey, item.slotData);
                  onClose();
                }}
                className="w-full text-left p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition flex items-center justify-between gap-3 group cursor-pointer active:scale-[0.99]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
                      {item.clientName}
                    </span>
                    {item.tag && (
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700">
                        {item.tag}
                      </span>
                    )}
                    {item.imageUrl && (
                      <span className="text-[10px] text-neutral-400 flex items-center gap-0.5">
                        <ImageIcon className="w-3 h-3" />
                        <span>Có ảnh mẫu</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="flex items-center gap-1 font-medium text-neutral-700 dark:text-neutral-300">
                      <Calendar className="w-3 h-3 text-neutral-400" />
                      {item.dayName}, {item.formattedDate}
                    </span>
                    <span>-</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-neutral-400" />
                      {item.shortTime}
                    </span>
                  </div>

                  {item.note && (
                    <div className="text-xs text-neutral-400 truncate mt-1">
                      {item.note}
                    </div>
                  )}
                </div>

                <ArrowRight className="w-4 h-4 text-neutral-300 dark:text-neutral-600 group-hover:text-neutral-700 dark:group-hover:text-neutral-200 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
