"use client";

import React, { useState, useEffect, useRef } from "react";

interface CountdownBillboardProps {
    targetDate?: string;
    onOpenVenueMap?: () => void;
}

const GOLD_LINE = "rgba(223, 184, 108, 0.85)";

const BULB = 1.75;
const BULB_OFFSET = 0.18;
const RING = BULB + BULB_OFFSET * 2;

const u = (w: number, h: number) => `min(${w}cqw, ${h}cqh)`;

function Divider() {
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1.6cqw" }}>
            <span style={{ width: "14cqw", height: "1px", background: "linear-gradient(to right, transparent, #dfb86c)" }} />
            <span style={{ width: "1.4cqw", height: "1.4cqw", transform: "rotate(45deg)", border: "1px solid #f5d996" }} />
            <span style={{ width: "14cqw", height: "1px", background: "linear-gradient(to left, transparent, #dfb86c)" }} />
        </div>
    );
}

function MarqueeBulb({ isLit }: { isLit: boolean }) {
    return (
        <span
            style={{
                position: "relative",
                width: `${BULB}cqw`,
                height: `${BULB}cqw`,
                borderRadius: "9999px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease, background 280ms ease",
                outline: "1px solid rgba(36, 20, 6, 0.85)",
                ...(isLit
                    ? {
                        background:
                            "radial-gradient(circle at 38% 36%, #ffffff 0%, #fff7d1 28%, #ffd166 64%, #c97b1e 92%, #6e3d08 100%)",
                        boxShadow: [
                            "0 0 0 1px #e5be70",
                            "inset 0 -1.5px 3px rgba(138, 72, 10, 0.7)",
                            "inset 0 1.5px 2px rgba(255, 255, 255, 0.95)",
                            "0 0 0.7cqw 0.16cqw rgba(255, 244, 194, 0.98)",
                            "0 0 1.7cqw 0.42cqw rgba(245, 179, 66, 0.65)",
                            "0 0 2.8cqw 0.7cqw rgba(217, 119, 24, 0.28)",
                        ].join(", "),
                        transform: "scale(1.07)",
                    }
                    : {
                        background:
                            "radial-gradient(circle at 35% 32%, rgba(255, 232, 175, 0.32) 0%, #6b4c24 38%, #36220d 78%, #1d1105 100%)",
                        boxShadow: [
                            "0 0 0 1px rgba(168, 126, 62, 0.45)",
                            "inset 0 1px 2px rgba(255, 235, 185, 0.35)",
                            "inset 0 -1.5px 3px rgba(0, 0, 0, 0.92)",
                            "0 1px 2px rgba(0, 0, 0, 0.75)",
                        ].join(", "),
                        transform: "scale(0.95)",
                    }),
            }}
        >
            {/* Inner tungsten filament */}
            <span
                style={{
                    width: "42%",
                    height: "42%",
                    borderRadius: "9999px",
                    transition: "all 260ms ease",
                    ...(isLit
                        ? {
                            background: "radial-gradient(circle, #ffffff 15%, #ffea96 75%, transparent 100%)",
                            boxShadow: "0 0 3px 1px #ffffff",
                            opacity: 1,
                        }
                        : {
                            border: "1px solid rgba(212, 162, 89, 0.32)",
                            opacity: 0.55,
                        }),
                }}
            />

            <span
                style={{
                    position: "absolute",
                    top: "15%",
                    left: "20%",
                    width: "32%",
                    height: "20%",
                    borderRadius: "9999px",
                    transform: "rotate(-28deg)",
                    background: isLit
                        ? "rgba(255, 255, 255, 0.92)"
                        : "rgba(255, 244, 214, 0.38)",
                    pointerEvents: "none",
                }}
            />
        </span>
    );
}

export default function CountdownBillboard({
    targetDate = "2026-12-28T17:00:00",
    onOpenVenueMap,
}: CountdownBillboardProps) {
    const [timeLeft, setTimeLeft] = useState({ days: 24, hours: 6, minutes: 42, seconds: 15 });
    const [phase, setPhase] = useState<0 | 1>(0);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const [bulbCount, setBulbCount] = useState({ across: 18, down: 10 });

    useEffect(() => {
        const target = new Date(targetDate).getTime();

        const update = () => {
            const now = Date.now();
            let diff = target - now;

            if (diff <= 0 || isNaN(target)) {
                diff = (24 * 86400 + 6 * 3600 + 42 * 60 + 15) * 1000;
            }

            setTimeLeft({
                days: Math.floor(diff / 86400000),
                hours: Math.floor((diff / 3600000) % 24),
                minutes: Math.floor((diff / 60000) % 60),
                seconds: Math.floor((diff / 1000) % 60),
            });
        };

        update();
        const id = setInterval(update, 1000);
        return () => clearInterval(id);
    }, [targetDate]);

    useEffect(() => {
        const id = setInterval(() => setPhase((p) => (p === 0 ? 1 : 0)), 750);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const el = rootRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;

        const measure = () => {
            const w = el.clientWidth;
            const h = el.clientHeight;
            if (!w || !h) return;
            const bulbPx = (w * BULB) / 100;
            const spacing = bulbPx * 2.1;
            const ringPx = (w * RING) / 100;
            const across = Math.max(6, Math.floor((w - ringPx * 2) / spacing) + 1);
            const down = Math.max(3, Math.floor((h - ringPx * 2) / spacing) + 1);
            setBulbCount((prev) => (prev.across === across && prev.down === down ? prev : { across, down }));
        };

        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

    const items = [
        { value: String(timeLeft.days), label: "DAYS" },
        { value: pad(timeLeft.hours), label: "HRS" },
        { value: pad(timeLeft.minutes), label: "MIN" },
        { value: pad(timeLeft.seconds), label: "SEC" },
    ];

    const numSize = u(10, 15);

    const venueChipStyle: React.CSSProperties = {
        display: "inline-flex",
        alignItems: "center",
        padding: "0.6cqw 1.8cqw",
        borderRadius: "0.6cqw",
        border: `1px solid ${GOLD_LINE}`,
        backgroundColor: "#231911",
        color: "#f5d996",
        fontSize: u(2.8, 4.2),
        fontWeight: 700,
        letterSpacing: "0.16em",
        cursor: "pointer",
    };

    const rowBase: React.CSSProperties = {
        position: "absolute",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        pointerEvents: "none",
    };

    return (
        <div
            ref={rootRef}
            style={{ containerType: "size", width: "100%", height: "100%", userSelect: "none" } as React.CSSProperties}
        >
            {/* BRONZE MARQUEE FRAME */}
            <div
                style={{
                    position: "relative",
                    boxSizing: "border-box",
                    width: "100%",
                    height: "100%",
                    borderRadius: "2.1cqw",
                    padding: `${RING}cqw`,
                    background:
                        "linear-gradient(180deg, #b89158 0%, #6d502b 18%, #473219 50%, #6d502b 82%, #b89158 100%)",
                    boxShadow:
                        "inset 0 2px 3px rgba(255,240,195,0.65), inset 0 -2px 4px rgba(20,12,4,0.9), 0 1.5cqw 4cqw rgba(0,0,0,0.9)",
                }}
            >
                {/* TOP BULBS */}
                <div style={{ ...rowBase, top: `${BULB_OFFSET}cqw`, left: `${RING}cqw`, right: `${RING}cqw` }}>
                    {Array.from({ length: bulbCount.across }).map((_, i) => (
                        <MarqueeBulb key={`top-${i}`} isLit={(i + phase) % 2 === 0} />
                    ))}
                </div>

                {/* BOTTOM BULBS */}
                <div style={{ ...rowBase, bottom: `${BULB_OFFSET}cqw`, left: `${RING}cqw`, right: `${RING}cqw` }}>
                    {Array.from({ length: bulbCount.across }).map((_, i) => (
                        <MarqueeBulb key={`bot-${i}`} isLit={(i + 1 + phase) % 2 === 0} />
                    ))}
                </div>

                {/* LEFT BULBS */}
                <div
                    style={{
                        ...rowBase,
                        flexDirection: "column",
                        top: `${RING}cqw`,
                        bottom: `${RING}cqw`,
                        left: `${BULB_OFFSET}cqw`,
                    }}
                >
                    {Array.from({ length: bulbCount.down }).map((_, i) => (
                        <MarqueeBulb key={`left-${i}`} isLit={(i + 1 + phase) % 2 === 0} />
                    ))}
                </div>

                {/* RIGHT BULBS */}
                <div
                    style={{
                        ...rowBase,
                        flexDirection: "column",
                        top: `${RING}cqw`,
                        bottom: `${RING}cqw`,
                        right: `${BULB_OFFSET}cqw`,
                    }}
                >
                    {Array.from({ length: bulbCount.down }).map((_, i) => (
                        <MarqueeBulb key={`right-${i}`} isLit={(i + phase) % 2 === 0} />
                    ))}
                </div>

                <div
                    className="font-cinzel"
                    style={{
                        boxSizing: "border-box",
                        width: "100%",
                        height: "100%",
                        overflow: "hidden",
                        borderRadius: "1cqw",
                        background: "radial-gradient(ellipse at 50% 50%, #4a0e1c 0%, #2a0510 100%)",
                        border: "2px solid #e5c27b",
                        boxShadow: "inset 0 0 4cqw rgba(0,0,0,0.95)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-evenly",
                        textAlign: "center",
                        padding: "1cqw 2cqw",
                    }}
                >
                    {/* TITLE */}
                    <h2
                        style={{
                            margin: 0,
                            fontFamily: "'Edwardian Script ITC', 'Snell Roundhand', 'Palace Script MT', 'Kunstler Script', 'Pinyon Script', cursive",
                            fontSize: u(16, 26),
                            lineHeight: 1.2,
                            fontWeight: 600,
                            letterSpacing: "0.02em",
                            textTransform: "none",
                            whiteSpace: "nowrap",
                            background: "linear-gradient(180deg, #fff2c6 0%, #e5be70 55%, #b5893e 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            WebkitTextStroke: "0.6px #e5be70",
                            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.9))",
                        }}
                    >
                        "Nuit Rouge"
                    </h2>

                    <h5
                        style={{
                            margin: 0,
                            fontSize: u(3, 8),
                            lineHeight: 1,
                            fontWeight: 700,
                            letterSpacing: "0.18em",
                            textTransform: "uppercase",
                            whiteSpace: "nowrap",
                            background: "linear-gradient(180deg, #fff2c6 0%, #e5be70 55%, #b5893e 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.9))",
                        }}
                    >
                        UA New Year Party
                    </h5>

                    <Divider />

                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", gap: "1.6cqw" }}>
                        {items.map((item, idx) => (
                            <React.Fragment key={item.label}>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <span
                                        style={{
                                            fontSize: numSize,
                                            lineHeight: 1,
                                            fontWeight: 700,
                                            color: "#ffea9f",
                                            fontVariantNumeric: "tabular-nums",
                                            textShadow: "0 0 12px rgba(255, 215, 105, 0.65)",
                                        }}
                                    >
                                        {item.value}
                                    </span>
                                    <span
                                        style={{
                                            marginTop: "0.8cqw",
                                            fontSize: u(2.8, 4.2),
                                            fontWeight: 600,
                                            letterSpacing: "0.18em",
                                            color: "#e4c27a",
                                        }}
                                    >
                                        {item.label}
                                    </span>
                                </div>
                                {idx < items.length - 1 && (
                                    <span
                                        style={{
                                            height: numSize,
                                            display: "flex",
                                            alignItems: "center",
                                            fontSize: u(6, 9),
                                            fontWeight: 700,
                                            color: "#e4c27a",
                                        }}
                                    >
                                        :
                                    </span>
                                )}
                            </React.Fragment>
                        ))}
                    </div>

                    <Divider />

                    {/* FOOTER */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "2cqw",
                            fontSize: u(3, 8),
                            fontWeight: 600,
                            letterSpacing: "0.16em",
                            color: "#e7c782",
                            whiteSpace: "nowrap",
                        }}
                    >
                        <span style={{ color: "#dfb86c" }}>•</span>
                        <span>DECEMBER 28 2026</span>
                        <span style={{ color: "#dfb86c" }}>•</span>

                        {onOpenVenueMap && (
                            <>
                                <span style={{ color: "#dfb86c" }}>•</span>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenVenueMap();
                                    }}
                                    style={venueChipStyle}
                                >
                                    VENUE MAP
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}