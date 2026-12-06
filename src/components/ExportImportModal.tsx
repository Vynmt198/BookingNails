"use client";

import React, { useState } from "react";
import { X, Download, Upload, Copy, Check, Database, RefreshCw } from "lucide-react";
import { BookingsMap } from "@/types/booking";
import { exportBookingsAsJson, parseBookingsMap } from "@/lib/storage";

interface ExportImportModalProps {
  isOpen: boolean;
  bookings: BookingsMap;
  onClose: () => void;
  onImportSuccess: (newBookings: BookingsMap) => void;
}

export function ExportImportModal({
  isOpen,
  bookings,
  onClose,
  onImportSuccess,
}: ExportImportModalProps) {
  // Mounted fresh each time it opens (see page.tsx).
  const [jsonText, setJsonText] = useState(() => JSON.stringify(bookings, null, 2));
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState("");

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    exportBookingsAsJson(bookings);
  };

  const handleApplyImport = () => {
    try {
      setImportError("");
      let raw: unknown;
      try {
        raw = JSON.parse(jsonText);
      } catch (err) {
        setImportError(
          "Lỗi cú pháp JSON: " + (err instanceof Error ? err.message : "Kiểm tra lại định dạng")
        );
        return;
      }
      const validated = parseBookingsMap(raw);
      onImportSuccess(validated);
      onClose();
    } catch (err) {
      setImportError(
        "Dữ liệu không hợp lệ: " + (err instanceof Error ? err.message : "Kiểm tra lại cấu trúc")
      );
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        setJsonText(content);
        setImportError("");
      } catch {
        setImportError("Không thể đọc tệp tin đã chọn");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white dark:bg-neutral-900 rounded-t-3xl sm:rounded-2xl shadow-2xl border-t sm:border border-neutral-200 dark:border-neutral-800 overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mt-2.5 sm:hidden shrink-0" />

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 shrink-0">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
            <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
              Sao lưu & Đồng bộ JSON
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3 overflow-y-auto flex-1">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="py-2.5 px-2 rounded-xl text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-neutral-900 dark:text-white" />
                  <span className="font-bold">Đã chép</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-neutral-500" />
                  <span>Sao chép</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="py-2.5 px-2 rounded-xl text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải file .json</span>
            </button>

            <label className="py-2.5 px-2 rounded-xl text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition">
              <Upload className="w-3.5 h-3.5 text-neutral-500" />
              <span>Nhập file</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <textarea
            rows={8}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full p-3 font-mono text-xs rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-400"
          />

          {importError && (
            <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white font-medium">
              {importError}
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={handleApplyImport}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 transition cursor-pointer shadow-md active:scale-98"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Cập nhật & Lưu dữ liệu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
