"use client";

import React, { useState, useRef } from "react";
import TheaterCurtains from "@/components/TheaterCurtains";
import InteractiveSpotlight from "@/components/InteractiveSpotlight";
import StageScene from "@/components/StageScene";
import { SecretItemData } from "@/components/SecretFeatureSpot";
import TeaserModal from "@/components/TeaserModal";
import VenueMapModal from "@/components/VenueMapModal";
import VoteNowModal from "@/components/VoteNowModal";
import PartyPlaylistModal from "@/components/PartyPlaylistModal";
import PartyAgendaModal from "@/components/PartyAgendaModal";
import Invitation from "@/components/Invitation";

export default function Home() {
  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [guestName, setGuestName] = useState("Our guest of honour");
  const [isFirstReleaseMode, setIsFirstReleaseMode] = useState(true);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Modal states
  const [selectedItem, setSelectedItem] = useState<SecretItemData | null>(null);
  const [isVenueMapOpen, setIsVenueMapOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState("home");

  return (
    <div className="relative w-screen h-screen bg-[#0c0106] text-[#f5ead6] flex flex-col justify-between overflow-hidden select-none">
      <TheaterCurtains
        isOpen={curtainsOpen}
        onOpen={(name) => {
          setCurtainsOpen(true);
          setGuestName(name);
        }}
        onClose={() => setCurtainsOpen(false)}
      />

      <main
        ref={stageRef}
        className="relative w-full h-screen overflow-hidden flex items-center justify-center cursor-default"
      >
        <InteractiveSpotlight stageRef={stageRef} />

        {/* FULL SCREEN STAGE SCENE WITH TAP-TO-ZOOM BILLBOARD */}
        <StageScene
          isFirstReleaseMode={isFirstReleaseMode}
          onItemClick={(item) => setSelectedItem(item)}
          onOpenVenueMap={() => setIsVenueMapOpen(true)}
          guestName={guestName}
        />
      </main>


      {/* INTERACTIVE MODALS */}

      {/* Secret Teaser / Feature Details Modal */}
      <TeaserModal
        item={
          selectedItem &&
          selectedItem.id !== "voteNow" &&
          selectedItem.id !== "partyPlaylist" &&
          selectedItem.id !== "vipPass" &&
          selectedItem.id !== "menuDrinks"
            ? selectedItem
            : null
        }
        onClose={() => setSelectedItem(null)}
        isFirstReleaseMode={isFirstReleaseMode}
      />

      {/* Party Agenda & Seating Plan Modal */}
      <PartyAgendaModal
        isOpen={selectedItem?.id === "menuDrinks"}
        onClose={() => setSelectedItem(null)}
      />

      {/* VIP Pass Interactive Invitation */}
      {selectedItem?.id === "vipPass" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0c0106] animate-fadeIn">
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            aria-label="Close VIP Invitation"
            className="fixed top-4 right-4 z-[60] px-3.5 py-1.5 rounded-full border border-[#e2b865]/60 bg-black/75 text-[#ffe2a0] hover:text-white hover:border-[#e2b865] font-cinzel font-bold text-xs tracking-wider uppercase shadow-lg cursor-pointer backdrop-blur-md transition-colors"
          >
            ✕ Stage
          </button>
          <Invitation />
        </div>
      )}

      {/* Vote Now Nominations & Outlook Forms Modal */}
      <VoteNowModal
        isOpen={selectedItem?.id === "voteNow"}
        onClose={() => setSelectedItem(null)}
      />

      {/* Party Playlist (Instagram Music Search + W/L Voting) Modal */}
      <PartyPlaylistModal
        isOpen={selectedItem?.id === "partyPlaylist"}
        onClose={() => setSelectedItem(null)}
        guestName={guestName}
      />

      {/* Venue Map Blueprint Modal */}
      <VenueMapModal
        isOpen={isVenueMapOpen}
        onClose={() => setIsVenueMapOpen(false)}
      />

      {/* General Notification / Gala Bulletin Modal */}
      {isNotificationOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="absolute inset-0" onClick={() => setIsNotificationOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-gradient-to-b from-[#1e0309] to-[#0c0106] border-2 border-[#e2b865] shadow-[0_0_60px_rgba(226,184,101,0.4)] p-6 text-center">
            <button
              onClick={() => setIsNotificationOpen(false)}
              className="absolute top-4 right-4 text-[#e2b865] hover:text-white"
            >
              ✕
            </button>
            <div className="w-12 h-12 rounded-full bg-[#e2b865]/20 border border-[#e2b865] flex items-center justify-center mx-auto mb-3">
              <span className="text-xl">🔔</span>
            </div>
            <h3 className="text-xl font-cinzel font-bold gold-text-gradient mb-2 uppercase">
              Gala Bulletins
            </h3>
            <p className="text-xs text-[#e2b865]/80 font-playfair italic mb-4">
              Nuit Rouge Official Announcements
            </p>
            <div className="p-3 rounded-lg bg-black/50 border border-[#e2b865]/30 text-left text-xs space-y-2 text-[#f5ead6]">
              <div className="border-b border-[#e2b865]/20 pb-2">
                <span className="text-[#ffe2a0] font-bold block">✦ Phase 1 Inauguration</span>
              </div>
              <div>
                <span className="text-[#ffe2a0] font-bold block">✦ Curtains Experience</span>
                <span className="text-[11px] opacity-80">
                  You can close or re-open the velvet curtains anytime using the top bar controls.
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsNotificationOpen(false)}
              className="mt-5 px-6 py-2 rounded-full bg-gradient-to-r from-[#e2b865] to-[#a8802f] text-[#0c0106] font-cinzel font-bold text-xs tracking-wider"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
