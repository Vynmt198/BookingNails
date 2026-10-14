"use client";

import React, { useState } from "react";
import { X, Calendar, Clock, ArrowRight } from "lucide-react";
import { SlotKey, BookingsMap } from "@/types/booking";
import { FIXED_SLOTS } from "@/lib/constants";
import { parseDateString, getDayOfWeekNameVN, formatDayMonth } from "@/lib/date-utils";

interface MoveSlotModalProps {
  isOpen: boolean;
  fromDateStr: string;
  fromSlotKey: SlotKey | null;
  bookings: BookingsMap;
  onClose: () => void;
  onMoveConfirm: (
    fromDateStr: string,
    fromSlotKey: SlotKey,
    toDateStr: string,
    toSlotKey: SlotKey
  ) => void;
}

export function MoveSlotModal({
  isOpen,
  fromDateStr,
  fromSlotKey,
  bookings,
  onClose,
  onMoveConfirm,
}: MoveSlotModalProps) {
  const [targetDateStr, setTargetDateStr] = useState(fromDateStr);
  const [targetSlotKey, setTargetSlotKey] = useState<SlotKey>("9h");

  React.useEffect(() => {
    if (isOpen) {
      setTargetDateStr(fromDateStr);
      setTargetSlotKey(fromSlotKey === "9h" ? "12h" : "9h");
    }
  }, [isOpen, fromDateStr, fromSlotKey]);

  if (!isOpen || !fromSlotKey || !fromDateStr) return null;

  const originSlotConfig = FIXED_SLOTS.find((s) => s.id === fromSlotKey);
  const originDateObj = parseDateString(fromDateStr);
  const originClient = bookings[fromDateStr]?.slots[fromSlotKey]?.clientName || "";

  const targetDay = bookings[targetDateStr];
  const isTargetOccupied = targetDay?.slots[targetSlotKey]?.isBooked;

  const handleConfirm = () => {
    if (isTargetOccupied) {
      alert("Slot này hiện đã có người đặt, vui lòng chọn ca hoặc ngày khác!");
      return;
    }
    onMoveConfirm(fromDateStr, fromSlotKey, targetDateStr, targetSlotKey);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white dark:bg-neutral-900 rounded-t-3xl sm:rounded-2xl shadow-2xl border-t sm:border border-neutral-200 dark:border-neutral-800 overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mt-2.5 sm:hidden" />

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
          <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
            Dời lịch hẹn sang slot khác
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-800 text-xs">
            <span className="text-neutral-400 block mb-0.5">Lịch hiện tại:</span>
            <div className="font-bold text-neutral-900 dark:text-neutral-100 text-sm">
              {originClient}
            </div>
            <div className="text-neutral-500 mt-0.5">
              {getDayOfWeekNameVN(originDateObj)}, {formatDayMonth(originDateObj)} • {originSlotConfig?.title} ({originSlotConfig?.timeLabel})
            </div>
          </div>

          <div className="flex items-center justify-center text-neutral-400">
            <ArrowRight className="w-4 h-4" />
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                <span>Chọn ngày mới</span>
              </label>
              <input
                type="date"
                value={targetDateStr}
                onChange={(e) => setTargetDateStr(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-base focus:outline-none focus:ring-2 focus:ring-neutral-400 scheme-light dark:scheme-dark"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-neutral-400" />
                <span>Chọn ca mới (3 khung giờ cố định)</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {FIXED_SLOTS.map((s) => {
                  const occupied = bookings[targetDateStr]?.slots[s.id]?.isBooked;
                  const isSelected = targetSlotKey === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setTargetSlotKey(s.id)}
                      disabled={occupied}
                      className={`p-3 rounded-xl text-center border text-xs font-medium transition cursor-pointer active:scale-95 ${
                        isSelected
                          ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900 font-bold shadow-xs"
                          : occupied
                          ? "opacity-40 cursor-not-allowed border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800"
                          : "border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200"
                      }`}
                    >
                      <div className="font-extrabold text-sm">{s.shortTime}</div>
                      <div className="text-[10px] opacity-80 mt-0.5">{s.title}</div>
                      {occupied && (
                        <div className="text-[9px] text-neutral-400 font-medium mt-1">Đã book</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleConfirm}
              disabled={isTargetOccupied}
              className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-900 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-md active:scale-98 cursor-pointer"
            >
              Xác nhận dời lịch
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
