"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

interface SecretSantaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SECRET_SANTA_PATH = "/secret-santa";

const SANTA_INFO = {
  budget: "50,000₮",
  drawDate: "2026.12.21 17:00",
  giftDate: "2026.12.25 12:30",
};

const HOW_IT_WORKS = [
  {
    icon: "🎲",
    title: "Сугалаа",
    text: "Зохион байгуулагчдын зүгээс таныг хэний нууц санта болохыг сугалуулна.",
  },
  {
    icon: "🎁",
    title: "Бэлэг бэлдэх",
    text: "Тогтоосон төсвийн дотор сугалсан хүндээ тохирох гоё бэлэг бэлдээрэй.",
  },
  {
    icon: "🤫",
    title: "Нууцаа хадгал",
    text: "Бэлэг эзэндээ очихоос өмнө хэний нууц санта болохоо битгий задлаарай. Нууц Санта л байх ёстой жүү!",
  },
  {
    icon: "🎉",
    title: "Бэлэг гардуулах",
    text: "Сүүлчийн баасан гаригийн цайны цагаар Нууц Санта чинь хэн байсныг мэдэх болно оо.",
  },
];

export default function SecretSantaModal({ isOpen, onClose }: SecretSantaModalProps) {
  const router = useRouter();

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGo = () => {
    onClose();
    router.push(SECRET_SANTA_PATH);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />

      <div
        style={{ background: "rgb(16, 8, 8)" }}
        className="relative z-10 w-full max-w-lg max-h-[88vh] flex flex-col rounded-2xl border-2 border-[#e2b865] shadow-[0_0_70px_rgba(226,184,101,0.35)] overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close Secret Santa modal"
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full border border-[#e2b865]/40 bg-black/60 text-[#e2b865] hover:text-white hover:border-[#e2b865] flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Header */}
        <div className="px-6 pt-5 pb-4 text-center border-b border-[#e2b865]/20 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#e2b865]/40 bg-black/50 text-[#ffe2a0] text-[10px] font-cinzel tracking-[0.2em] uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            <span>Mystery Gift Mission</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-wider gold-text-gradient uppercase">
            Secret Santa
          </h3>
          <p className="text-s font-playfair italic text-[#e7cf9e]/85 mt-0.5">
            Хамгийн дурсамжтай шинэ жилийг хамтдаа бүтээе 🎅
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 py-4 space-y-4">
          {/* Quick facts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { label: "Төсөв", value: SANTA_INFO.budget },
              { label: "Сугалаа", value: SANTA_INFO.drawDate },
              { label: "Бэлэг гардуулах", value: SANTA_INFO.giftDate },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-xl border border-[#e2b865]/25 bg-black/45 px-3 py-2.5 text-center"
              >
                <p className="text-[9px] font-cinzel font-bold tracking-[0.18em] uppercase text-[#e2b865]/80">
                  {f.label}
                </p>
                <p className="mt-1 text-xs font-sans-clean font-semibold text-[#fff3d6] leading-snug">
                  {f.value}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-cinzel font-bold tracking-[0.18em] uppercase text-[#ffe2a0]">
              Хэрхэн явагдах вэ?
            </p>
            {HOW_IT_WORKS.map((step, i) => (
              <div
                key={step.title}
                className="flex items-start gap-3 p-3 rounded-xl border border-[#e2b865]/25 bg-black/40"
              >
                <span className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-base border border-[#e2b865]/40 bg-[#1b050b]">
                  {step.icon}
                </span>
                <div className="min-w-0 text-left">
                  <p className="text-xs sm:text-sm font-sans-clean font-semibold text-[#fff3d6]">
                    {i + 1}. {step.title}
                  </p>
                  <p className="text-[11px] sm:text-xs font-sans-clean text-[#cdb9a0] mt-0.5 leading-relaxed">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-5 sm:px-6 py-4 border-t border-[#e2b865]/20 shrink-0 flex flex-col sm:flex-row items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-full text-[11px] font-cinzel font-bold tracking-wider uppercase text-[#cdb9a0] hover:text-[#fff3d6] cursor-pointer"
          >
            Close
          </button>
          {/* <button
            type="button"
            onClick={handleGo}
            className="w-full sm:w-auto px-6 py-2.5 rounded-full font-cinzel font-bold text-[11px] tracking-wider uppercase bg-gradient-to-r from-[#f2cf7e] to-[#c9983c] text-[#140307] hover:scale-105 transition-all cursor-pointer shadow-[0_0_14px_rgba(226,184,101,0.4)]"
          >
            🎅 Go to Secret Santa
          </button> */}
        </div>
      </div>
    </div>
  );
}