"use client";

import React, { useState } from "react";
import { SecretItemData } from "./SecretFeatureSpot";

const DRESS_CODE_LOOKS = [
  { src: "/content/color_palette.png", label: "Color Palette" },
  { src: "/content/dress.png", label: "Dress Code" },
];

interface TeaserModalProps {
  item: SecretItemData | null;
  onClose: () => void;
  isFirstReleaseMode: boolean;
}

export default function TeaserModal({
  item,
  onClose,
  isFirstReleaseMode,
}: TeaserModalProps) {
  const [isNotified, setIsNotified] = useState(false);
  const [emailInput, setEmailInput] = useState("");

  if (!item) return null;

  const isDressCode = item.id === "dressCode";
  const isLocked = isFirstReleaseMode && item.isLocked;

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setIsNotified(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />
      <div
        style={{
          background: "radial-gradient(ellipse at 50% 50%, #4a0e1c 0%, #2a0510 100%)",
        }}
        className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-[#e2b865] shadow-[0_0_60px_rgba(226,184,101,0.4)] p-6 sm:p-8 text-center"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full border border-[#e2b865]/40 bg-black/60 text-[#e2b865] hover:text-white hover:border-[#e2b865] flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Title */}
        <h3 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-wider gold-text-gradient mb-1 uppercase">
          {isDressCode
            ? "Dress Code & Concept"
            : isLocked
              ? "?? MYSTERY ATTRACTION ??"
              : item.title}
        </h3>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm font-playfair italic text-[#e7cf9e]/90 tracking-wide mb-4">
          {isDressCode
            ? "Hollywood Red Carpet Awards Night"
            : isLocked
              ? ""
              : item.subtitle}
        </p>

        {/* Divider */}
        <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#e2b865] to-transparent mx-auto mb-5" />

        {/* Content Body */}
        {isDressCode ? (
          <div className="text-left text-xs sm:text-sm space-y-4 text-[#f0e6d6]/90 max-w-md mx-auto">
            <div className="p-3.5 rounded-xl bg-black/40 border border-[#e2b865]/30">
              <span className="text-[#ffe2a0] font-cinzel font-bold text-xs uppercase block mb-1">
                ✦ The Concept
              </span>
              <p className="font-sans-clean leading-relaxed text-xs opacity-90">
                Энэ шинэ жилийн үдэш бид Hollywood-ийн гялалзсан ертөнцийг өөрсдийн тайзнаа авчирч, нэгэн дээвэр дор цуглах гэж байна.
                Улаан хивс, гэрэл цацруулсан тайз, тансаг үдэшлэг, NUIT ROUGE...
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-black/40 border border-[#e2b865]/40 space-y-3">
              <span className="text-[#ffe2a0] font-cinzel font-bold text-xs uppercase block">
                ✦ Dress Code
              </span>
              <p className="font-sans-clean leading-relaxed text-xs opacity-90">
                Hollywood-ийн улаан хивсний ёслолоос санаа авсан "NUIT ROUGE" шинэ жилийн үдэшлэгт та өөрийнхөө хамгийн elegant, chic, bold, classic, confident дүр төрхийг бүрдүүлэн хүрэлцэн ирээрэй.
                Учир нь энэ үдэш тайзны гэрэл хэнийг ч орхихгүй. Од бүр өөрийнхөөрөө гялалзана. <br />
                Доорх хувцаслалт, өнгөний иж бүрдлээс санаа авах хувцаслах боломжтой. Эсвэл өөрийнхөөрөө өөрөөр гэрэлтэж ч болно. Сонголт таны гарт...🤫
              </p>

              <div className="flex flex-col gap-2.5 pt-1">
                {DRESS_CODE_LOOKS.map((look, idx) => (
                  <div
                    key={idx}
                    className="group relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#e2b865]/40 bg-black/60"
                  >
                    <img
                      src={look.src}
                      alt={look.label}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-2 text-left">
                      <span className="text-[11px] font-cinzel tracking-wider text-[#ffe2a0]">
                        {look.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full mt-2 py-2.5 rounded-full bg-gradient-to-r from-[#e2b865] to-[#a8802f] text-[#0c0106] font-cinzel font-bold text-xs tracking-widest hover:scale-[1.02] transition-transform cursor-pointer"
            >
              GOT IT • RETURN TO STAGE
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm font-sans-clean leading-relaxed text-[#f0e6d6]/80 max-w-md mx-auto mb-6">
              {isLocked
                ? "This attraction is strictly confidential and kept in deep theater shadow for the premiere! It will be illuminated in Act II. Leave your contact below for early alert notification."
                : item.teaserDescription}
            </p>

            {isLocked ? (
              <div className="mt-4 p-4 rounded-xl bg-black/40 border border-[#e2b865]/30">
                {isNotified ? (
                  <div className="text-xs sm:text-sm text-[#ffe2a0] font-cinzel font-semibold flex items-center justify-center gap-2">
                    <span>✓</span>
                    <span>You will be notified the instant this secret unlocks!</span>
                  </div>
                ) : (
                  <form onSubmit={handleNotify} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      required
                      placeholder="Enter email for unlock alert..."
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#140608] border border-[#e2b865]/40 text-xs text-[#fff] placeholder-[#e2b865]/40 focus:outline-none focus:border-[#e2b865]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#e2b865] to-[#a8802f] text-[#1a0408] font-cinzel font-bold text-xs tracking-wider hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                    >
                      GET NOTIFIED
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#e2b865] to-[#a8802f] text-[#1a0408] font-cinzel font-bold text-xs tracking-widest hover:scale-105 transition-transform cursor-pointer"
              >
                ENTER NOW
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}