import React, { useState, useCallback, useEffect, useRef } from "react";
import { shareVipStoryImage } from "@/lib/shareVipStory";

// Zoom scale steps for the cinematic tap-to-zoom dive
const ZOOM_STEPS = [
    1,   // Step 0: Full pinching hand holding the tiny secret note
    6,   // Step 1: Comfort meme tease
    28,  // Step 2: Fine dining meme tease
    85,  // Step 3: Vibes & energy meme tease
    180, // Step 4: Full crisp Nuit Rouge invitation card
];

// Playful pleading messages for the runaway "No" button
const PLEADING_MESSAGES = [
    "Please tap Yes!",
    "Don't do me like that!",
    "Come on, say Yes!",
    "Wrong button! Tap Yes!",
    "Not an option!",
    "Pretty please? 💚",
    "You know you want to!",
    "Nice try, nope!",
    "My heart can't take it!",
    "Just press the green one!",
];

// Escalating comic speech bubbles from the peeking monster
const MONSTER_REACTIONS = [
    "Don't let the grinch steal your spot...",
    "Hey! That button is slippery!",
    "Oop—almost! Just tap YES already!",
    "Why are you running away from a good time?!",
    "Okay now you're just teasing me! 😭",
    "Even a Grinch knows Nuit Rouge is peak!",
    "Give up! The 'No' button works for me!",
];

type Particle = {
    id: number;
    x: number;
    y: number;
    color: string;
    size: number;
    angle: number;
    speed: number;
    shape: "circle" | "star" | "rect";
};

type Puff = {
    id: number;
    x: number;
    y: number;
    word: string;
};

const COMIC_WORDS = ["WHOOSH!", "NOPE!", "POOF!", "ZOINK!", "AHA!", "SLIP!"];
const GENZ_CALLOUTS = ["6-7!!", "AURA +6700", "SO PEAK", "NO CAP", "COOKING", "SIX SEVENN"];
const CONFETTI_COLORS = ["#C41E3A", "#2E7D32", "#FFF176", "#4CAF50", "#FFFFFF", "#FF6B6B"];

export default function App() {
    const [stage, setStage] = useState<"question" | "zoom">("question");
    const [noPos, setNoPos] = useState<{ x: number; y: number; rot: number } | null>(null);
    const [noAttempts, setNoAttempts] = useState(0);
    const [zoomStep, setZoomStep] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [puffs, setPuffs] = useState<Puff[]>([]);
    const [confetti, setConfetti] = useState<Particle[]>([]);
    const [eyeOffset, setEyeOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [cardTilt, setCardTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [turboSixSeven, setTurboSixSeven] = useState(false);
    const [auraCount, setAuraCount] = useState(0);
    const [sharingStory, setSharingStory] = useState(false);
    const [storyNotice, setStoryNotice] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const ornamentImgRef = useRef<HTMLImageElement>(null);
    const idCounterRef = useRef(0);
    const storyNoticeTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (storyNoticeTimerRef.current) {
                window.clearTimeout(storyNoticeTimerRef.current);
            }
        };
    }, []);

    // Subtle cartoon eye tracking toward pointer or runaway button
    useEffect(() => {
        if (stage !== "question") return;
        const handleMove = (e: PointerEvent) => {
            const vw = window.innerWidth || 800;
            const vh = window.innerHeight || 600;
            const nx = (e.clientX / vw - 0.5) * 2;
            const ny = (e.clientY / vh - 0.5) * 2;
            setEyeOffset({ x: nx * 5.5, y: ny * 4 });
        };
        window.addEventListener("pointermove", handleMove);
        return () => window.removeEventListener("pointermove", handleMove);
    }, [stage]);

    // Keyboard navigation for Screen 2
    useEffect(() => {
        if (stage !== "zoom") return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
                if (zoomStep < ZOOM_STEPS.length - 1) {
                    e.preventDefault();
                    handleDiveIn();
                }
            } else if (e.key === "ArrowLeft" || e.key === "Escape") {
                if (zoomStep > 0) {
                    e.preventDefault();
                    handleZoomOut();
                }
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [stage, zoomStep]);

    // Trigger a comic confetti burst
    const fireConfetti = useCallback((originX = 50, originY = 50, count = 28) => {
        const batch: Particle[] = Array.from({ length: count }).map((_, i) => {
            idCounterRef.current += 1;
            return {
                id: idCounterRef.current,
                x: originX,
                y: originY,
                color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                size: 7 + Math.random() * 8,
                angle: (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4,
                speed: 18 + Math.random() * 28,
                shape: i % 3 === 0 ? "star" : i % 3 === 1 ? "rect" : "circle",
            };
        });
        setConfetti((prev) => [...prev, ...batch]);
        setTimeout(() => {
            const ids = new Set(batch.map((b) => b.id));
            setConfetti((prev) => prev.filter((p) => !ids.has(p.id)));
        }, 1150);
    }, []);

    const handleShareIgStory = useCallback(async () => {
        if (sharingStory) return;
        setSharingStory(true);
        try {
            const result = await shareVipStoryImage(ornamentImgRef.current);
            if (result.mode === "shared") {
                fireConfetti(50, 50, 36);
                setStoryNotice("Ready in your Share Sheet — pick Instagram Stories!");
            } else if (result.mode === "downloaded") {
                fireConfetti(50, 50, 36);
                setStoryNotice("9:16 Story PNG saved! Open Instagram → Your Story to post.");
            }
        } catch {
            setStoryNotice("Could not create Story image. Please try again.");
        } finally {
            setSharingStory(false);
            if (storyNoticeTimerRef.current) {
                window.clearTimeout(storyNoticeTimerRef.current);
            }
            storyNoticeTimerRef.current = window.setTimeout(() => {
                setStoryNotice(null);
            }, 5200);
        }
    }, [sharingStory, fireConfetti]);

    // Move the "No" button to a random safe location inside the viewport
    const dodgeNoButton = useCallback(
        (e?: React.MouseEvent | React.TouchEvent) => {
            if (e && "preventDefault" in e && e.type === "touchstart") {
                e.preventDefault();
            }
            const vw = typeof window !== "undefined" ? window.innerWidth : 800;
            const vh = typeof window !== "undefined" ? window.innerHeight : 600;

            // Spawn a comic "WHOOSH!" puff at the old location
            const oldX = noPos ? noPos.x : vw * 0.58;
            const oldY = noPos ? noPos.y : vh * 0.62;
            idCounterRef.current += 1;
            const puffId = idCounterRef.current;
            const word = COMIC_WORDS[noAttempts % COMIC_WORDS.length];
            setPuffs((prev) => [...prev.slice(-3), { id: puffId, x: oldX, y: oldY, word }]);
            setTimeout(() => {
                setPuffs((prev) => prev.filter((p) => p.id !== puffId));
            }, 650);

            // Compute safe zone avoiding edges and the center card area
            const padX = Math.min(125, vw * 0.2);
            const padY = Math.min(72, vh * 0.14);
            const maxX = Math.max(padX + 20, vw - padX);
            const maxY = Math.max(padY + 20, vh - padY);

            let randomX = padX;
            let randomY = padY;
            for (let attempt = 0; attempt < 12; attempt++) {
                const cx = padX + Math.random() * (maxX - padX);
                const cy = padY + Math.random() * (maxY - padY);
                const farFromOld = Math.hypot(cx - oldX, cy - oldY) > Math.min(180, vw * 0.28);
                const outOfCenter =
                    Math.abs(cx - vw / 2) > Math.min(155, vw * 0.22) ||
                    Math.abs(cy - vh / 2) > Math.min(130, vh * 0.2);
                if (farFromOld && outOfCenter) {
                    randomX = cx;
                    randomY = cy;
                    break;
                }
                randomX = cx;
                randomY = cy;
            }

            const rot = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 6);
            setNoPos({ x: Math.floor(randomX), y: Math.floor(randomY), rot });
            setNoAttempts((prev) => prev + 1);
        },
        [noPos, noAttempts]
    );

    // Smooth celebration jump from Screen 1 to Screen 2
    const handleAccept = () => {
        if (isTransitioning) return;
        setIsTransitioning(true);
        fireConfetti(50, 56, 32);
        setTimeout(() => {
            setStage("zoom");
            setZoomStep(0);
            setIsTransitioning(false);
        }, 480);
    };

    const handleDiveIn = () => {
        setZoomStep((prev) => {
            const next = Math.min(ZOOM_STEPS.length - 1, prev + 1);
            if (next === ZOOM_STEPS.length - 1 && prev !== next) {
                setTimeout(() => fireConfetti(50, 48, 30), 380);
            }
            return next;
        });
    };

    const handleZoomOut = () => {
        setZoomStep((prev) => Math.max(0, prev - 1));
    };

    const handleReset = () => {
        setZoomStep(0);
    };

    const handleBackToQuestion = () => {
        setStage("question");
        setZoomStep(0);
        setNoPos(null);
        setNoAttempts(0);
    };

    // Subtle interactive 3D tilt on the final invitation card
    const handleCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        setCardTilt({ x: -py * 8, y: px * 8 });
    };

    const isPleading = noAttempts >= 2;
    const isDesperate = noAttempts >= 4;
    const reactionText =
        MONSTER_REACTIONS[Math.min(noAttempts, MONSTER_REACTIONS.length - 1)];

    return (
        <div ref={containerRef} className="relative h-screen w-screen overflow-hidden select-none">
            {/* Custom fonts, comic textures, and playful cartoon keyframes */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Fredoka:wght@500;600;700&family=Great+Vibes&family=Playfair+Display:ital,wght@0,700;0,900;1,900&display=swap');

        .font-cartoon {
          font-family: 'Fredoka', ui-rounded, system-ui, sans-serif;
        }
        .font-display {
          font-family: 'Playfair Display', Georgia, serif;
        }

        @keyframes sunburstSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes handFloat {
          0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
          50% { transform: translate(0px, -7px) rotate(-0.6deg); }
        }
        @keyframes scrollBob {
          0%, 100% { transform: translate(400px, 300px) rotate(-7deg) scale(1); }
          50% { transform: translate(400px, 294px) rotate(-4deg) scale(1.06); }
        }
        @keyframes floatSparkle {
          0%, 100% { transform: translateY(0px) scale(0.95) rotate(0deg); opacity: 0.65; }
          50% { transform: translateY(-14px) scale(1.2) rotate(18deg); opacity: 1; }
        }
        @keyframes peekWiggle {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-5px) rotate(-1.8deg); }
          75% { transform: translateY(-2px) rotate(1.8deg); }
        }
        @keyframes earTwitch {
          0%, 88%, 100% { transform: rotate(0deg); }
          92% { transform: rotate(-9deg); }
          96% { transform: rotate(6deg); }
        }
        @keyframes blinkLid {
          0%, 92%, 100% { transform: scaleY(0); }
          95% { transform: scaleY(1); }
        }
        @keyframes sweatDrop {
          0% { transform: translateY(0px) scale(0.7); opacity: 0; }
          25% { opacity: 1; }
          100% { transform: translateY(20px) scale(1); opacity: 0; }
        }
        @keyframes popPuff {
          0% { transform: translate(-50%, -50%) scale(0.4) rotate(-8deg); opacity: 0; }
          25% { transform: translate(-50%, -55%) scale(1.15) rotate(4deg); opacity: 1; }
          100% { transform: translate(-50%, -85%) scale(1.35) rotate(-4deg); opacity: 0; }
        }
        @keyframes confettiFly {
          0% { transform: translate(-50%, -50%) scale(0.4) rotate(0deg); opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.9) rotate(320deg); opacity: 0; }
        }
        @keyframes marqueeBulbA {
          0%, 49% {
            background-color: #FFF59D;
            box-shadow: 0 0 8px 2px rgba(255, 241, 118, 0.95), 0 0 14px rgba(255, 193, 7, 0.65);
            transform: scale(1.14);
          }
          50%, 100% {
            background-color: #8E441A;
            box-shadow: none;
            transform: scale(0.86);
          }
        }
        @keyframes marqueeBulbB {
          0%, 49% {
            background-color: #8E441A;
            box-shadow: none;
            transform: scale(0.86);
          }
          50%, 100% {
            background-color: #FFF59D;
            box-shadow: 0 0 8px 2px rgba(255, 241, 118, 0.95), 0 0 14px rgba(255, 193, 7, 0.65);
            transform: scale(1.14);
          }
        }
        @keyframes buttonJellyHop {
          0%, 100% { transform: translateY(0) scale(1, 1); }
          18% { transform: translateY(-9px) scale(0.95, 1.07); }
          34% { transform: translateY(2px) scale(1.07, 0.92); }
          50% { transform: translateY(-4px) scale(0.98, 1.03); }
          66% { transform: translateY(0) scale(1.02, 0.98); }
        }
        @keyframes buttonWobbleNo {
          0%, 100% { transform: rotate(-2deg) scale(1); }
          25% { transform: rotate(3deg) scale(1.05, 0.95); }
          50% { transform: rotate(-4deg) scale(0.95, 1.05); }
          75% { transform: rotate(2deg) scale(1.02); }
        }
        @keyframes sixSevenLeft {
          0%, 100% { transform: translateY(11px) rotate(-14deg) scale(1.08, 0.92); }
          20% { transform: translateY(14px) rotate(-18deg) scale(1.14, 0.88); }
          50% { transform: translateY(-14px) rotate(12deg) scale(0.96, 1.12); }
          70% { transform: translateY(-17px) rotate(16deg) scale(1.04, 1.14); }
        }
        @keyframes sixSevenRight {
          0%, 100% { transform: translateY(-14px) rotate(14deg) scale(0.96, 1.12); }
          20% { transform: translateY(-17px) rotate(18deg) scale(1.04, 1.14); }
          50% { transform: translateY(11px) rotate(-12deg) scale(1.08, 0.92); }
          70% { transform: translateY(14px) rotate(-16deg) scale(1.14, 0.88); }
        }
        @keyframes sixSevenBeam {
          0%, 100% { transform: rotate(-11deg); }
          50% { transform: rotate(11deg); }
        }
        @keyframes memeSparkPop {
          0%, 100% { opacity: 0.25; transform: scale(0.75) rotate(-10deg); }
          50% { opacity: 1; transform: scale(1.22) rotate(12deg); }
        }
        @keyframes stageEnter {
          0% { opacity: 0; transform: scale(0.94); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes stampBounce {
          0%, 100% { transform: rotate(-2.5deg) translateY(0); }
          50% { transform: rotate(-1.5deg) translateY(-3px); }
        }
        @keyframes paperPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.12); }
        }
        @keyframes irisOut {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.16); opacity: 0; }
        }

        @keyframes snowFall {
          0% { transform: translateY(-12vh) translateX(0px); opacity: 0; }
          10% { opacity: 0.95; }
          50% { transform: translateY(50vh) translateX(18px); opacity: 0.85; }
          90% { opacity: 0.85; }
          100% { transform: translateY(108vh) translateX(-12px); opacity: 0; }
        }
        @keyframes smokeRise {
          0% { transform: translateY(0px) scale(0.7); opacity: 0.55; }
          100% { transform: translateY(-34px) scale(1.7); opacity: 0; }
        }
        @keyframes windowGlow {
          0%, 100% { opacity: 0.88; }
          50% { opacity: 1; }
        }
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.4; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes monsterAssetIdle {
          0%, 100% { transform: translateY(0px) rotate(-0.8deg); }
          50% { transform: translateY(-5px) rotate(0.8deg); }
        }
        @keyframes monsterAssetPlead {
          0%, 100% { transform: translateY(2px) rotate(-5deg) scale(1.04, 0.96); }
          25% { transform: translateY(-12px) rotate(5deg) scale(0.95, 1.08); }
          50% { transform: translateY(0px) rotate(-4deg) scale(1.06, 0.94); }
          75% { transform: translateY(-8px) rotate(4deg) scale(0.97, 1.05); }
        }
        .monster-asset-idle {
          animation: monsterAssetIdle 3.8s ease-in-out infinite;
          transform-origin: center bottom;
        }
        .monster-asset-plead {
          animation: monsterAssetPlead 1.05s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center bottom;
        }
        .smoke-puff {
          animation: smokeRise 3.8s ease-out infinite;
        }
        .star-twinkle {
          animation: starTwinkle 2.8s ease-in-out infinite;
        }
        .window-glow {
          animation: windowGlow 3.2s ease-in-out infinite;
        }
        .comic-halftone {
          background-image: radial-gradient(rgba(0, 0, 0, 0.2) 1.7px, transparent 1.7px);
          background-size: 14px 14px;
        }
        .parchment-dots {
          background-image:
            radial-gradient(rgba(139, 0, 0, 0.08) 1.3px, transparent 1.3px),
            radial-gradient(rgba(22, 48, 32, 0.05) 1px, transparent 1px);
          background-size: 22px 22px;
          background-position: 0 0, 11px 11px;
        }
        .sunburst-spin {
          animation: sunburstSpin 55s linear infinite;
        }
        .hand-float {
          animation: handFloat 3.6s ease-in-out infinite;
          transform-origin: center center;
        }
        .scroll-bob {
          animation: scrollBob 2.6s ease-in-out infinite;
        }
        .peek-wiggle {
          animation: peekWiggle 3s ease-in-out infinite;
          transform-origin: center bottom;
        }
        .ear-twitch {
          animation: earTwitch 4.2s ease-in-out infinite;
          transform-origin: 60px 80px;
        }
        .blink-lid {
          animation: blinkLid 4.8s infinite;
          transform-origin: center top;
        }
        .sweat-drop {
          animation: sweatDrop 1.4s ease-in infinite;
        }
        .yes-bounce {
          animation: buttonJellyHop 1.75s cubic-bezier(0.28, 0.84, 0.42, 1) infinite;
          transform-origin: center bottom;
        }
        .no-wobble {
          animation: buttonWobbleNo 1.9s ease-in-out infinite;
        }
        .stamp-bounce {
          animation: stampBounce 2.8s ease-in-out infinite;
        }
        .bulb-a {
          animation: marqueeBulbA 0.9s steps(1, end) infinite;
        }
        .bulb-b {
          animation: marqueeBulbB 0.9s steps(1, end) infinite;
        }
        .font-whimsy-script {
          font-family: 'Great Vibes', 'Playfair Display', cursive;
        }
        .font-invite-serif {
          font-family: 'Cinzel', 'Playfair Display', Georgia, serif;
        }
        @keyframes handPumpLeft {
          0%, 100% { transform: translateY(10px) rotate(-10deg); }
          50% { transform: translateY(-10px) rotate(6deg); }
        }
        @keyframes handPumpRight {
          0%, 100% { transform: translateY(-10px) rotate(10deg); }
          50% { transform: translateY(10px) rotate(-6deg); }
        }
        @keyframes genzSixSlam {
          0%, 100% {
            transform: translateY(10px) rotate(-16deg) scale(1.12, 0.88);
            text-shadow: -2px 0 0 #00E5FF, 2px 0 0 #FF1744, 2px 2px 0 #000;
          }
          22% {
            transform: translateY(14px) rotate(-20deg) scale(1.18, 0.84);
            text-shadow: -3px 1px 0 #00E5FF, 3px -1px 0 #FF1744, 2px 2px 0 #000;
          }
          50% {
            transform: translateY(-16px) rotate(14deg) scale(0.94, 1.16);
            text-shadow: 0 0 12px rgba(255, 23, 68, 0.85), 2px 2px 0 #000;
          }
          72% {
            transform: translateY(-18px) rotate(18deg) scale(1.06, 1.14);
            text-shadow: 2px 0 0 #FFF176, -2px 0 0 #00E5FF, 2px 2px 0 #000;
          }
        }
        @keyframes genzSevenSlam {
          0%, 100% {
            transform: translateY(-16px) rotate(15deg) scale(0.94, 1.16);
            text-shadow: 0 0 12px rgba(105, 240, 174, 0.85), 2px 2px 0 #000;
          }
          22% {
            transform: translateY(-18px) rotate(20deg) scale(1.06, 1.14);
            text-shadow: -2px 0 0 #FFF176, 2px 0 0 #D500F9, 2px 2px 0 #000;
          }
          50% {
            transform: translateY(10px) rotate(-14deg) scale(1.12, 0.88);
            text-shadow: -2px 0 0 #00E5FF, 2px 0 0 #FF1744, 2px 2px 0 #000;
          }
          72% {
            transform: translateY(14px) rotate(-18deg) scale(1.18, 0.84);
            text-shadow: 3px 1px 0 #00E5FF, -3px -1px 0 #D500F9, 2px 2px 0 #000;
          }
        }
        @keyframes auraGlowRing {
          0%, 100% { box-shadow: 0 0 0 0 rgba(198, 255, 0, 0.7), 5px 5px 0 #000; }
          50% { box-shadow: 0 0 18px 4px rgba(198, 255, 0, 0.55), 5px 5px 0 #000; }
        }
        @keyframes speedLineBlink {
          0%, 40%, 100% { opacity: 0; transform: translateY(4px) scaleY(0.6); }
          15%, 25% { opacity: 1; transform: translateY(-2px) scaleY(1.2); }
        }
        .aura-ring {
          animation: auraGlowRing 1.3s ease-in-out infinite;
        }
        .genz-six {
          display: inline-block;
          animation: genzSixSlam 0.88s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center center;
        }
        .genz-seven {
          display: inline-block;
          animation: genzSevenSlam 0.88s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center center;
        }
        .genz-six-turbo {
          display: inline-block;
          animation: genzSixSlam 0.36s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center center;
        }
        .genz-seven-turbo {
          display: inline-block;
          animation: genzSevenSlam 0.36s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center center;
        }
        .speed-line-l {
          animation: speedLineBlink 0.88s ease-out infinite;
        }
        .speed-line-r {
          animation: speedLineBlink 0.88s ease-out 0.44s infinite;
        }
        .hand-pump-left {
          animation: handPumpLeft 0.95s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center bottom;
        }
        .hand-pump-right {
          animation: handPumpRight 0.95s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center bottom;
        }
        .hand-pump-left-turbo {
          animation: handPumpLeft 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center bottom;
        }
        .hand-pump-right-turbo {
          animation: handPumpRight 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center bottom;
        }
        .meme-six {
          display: inline-block;
          animation: sixSevenLeft 0.95s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center center;
        }
        .meme-seven {
          display: inline-block;
          animation: sixSevenRight 0.95s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center center;
        }
        .meme-six-turbo {
          display: inline-block;
          animation: sixSevenLeft 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center center;
        }
        .meme-seven-turbo {
          display: inline-block;
          animation: sixSevenRight 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
          transform-origin: center center;
        }
        .meme-beam {
          animation: sixSevenBeam 0.95s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
        }
        .meme-beam-turbo {
          animation: sixSevenBeam 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
        }
        .meme-spark {
          animation: memeSparkPop 0.95s ease-in-out infinite;
        }
        .stage-enter {
          animation: stageEnter 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .iris-out {
          animation: irisOut 0.48s cubic-bezier(0.5, 0, 0.75, 0) forwards;
        }
      `}</style>

            {/* Global Comic Confetti Layer */}
            {confetti.length > 0 && (
                <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
                    {confetti.map((p) => {
                        const dx = `${Math.cos(p.angle) * p.speed}vmin`;
                        const dy = `${Math.sin(p.angle) * p.speed}vmin`;
                        return (
                            <div
                                key={p.id}
                                style={
                                    {
                                        left: `${p.x}%`,
                                        top: `${p.y}%`,
                                        "--dx": dx,
                                        "--dy": dy,
                                        animation: "confettiFly 1.05s cubic-bezier(0.16, 1, 0.3, 1) forwards",
                                    } as React.CSSProperties
                                }
                                className="absolute"
                            >
                                {p.shape === "star" ? (
                                    <svg width={p.size * 1.4} height={p.size * 1.4} viewBox="0 0 24 24" fill={p.color} stroke="#111" strokeWidth="1.6">
                                        <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z" />
                                    </svg>
                                ) : p.shape === "rect" ? (
                                    <div
                                        style={{ width: p.size, height: p.size * 0.65, backgroundColor: p.color }}
                                        className="rounded-sm border-2 border-black"
                                    />
                                ) : (
                                    <div
                                        style={{ width: p.size, height: p.size, backgroundColor: p.color }}
                                        className="rounded-full border-2 border-black"
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {stage === "question" ? (
                <div
                    className={`font-cartoon relative flex h-full w-full items-center justify-center overflow-hidden bg-[#8B0000] p-4 ${isTransitioning ? "iris-out" : "stage-enter"
                        }`}
                >
                    {/* Screen 1 Background Image Slot (put your file at public/assets/village_bg.jpg) */}
                    <img
                        src="/assets/village_bg.jpeg"
                        alt="Snowy holiday village background"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
                    />
                    {/* Subtle dark overlay so marquee card & falling snow pop cleanly */}
                    <div className="pointer-events-none absolute inset-0 bg-black/25" />

                    {/* Animated Falling Snowflakes Across Screen 1 */}
                    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                        {Array.from({ length: 28 }).map((_, i) => {
                            const left = (i * 3.7 + (i % 5) * 4.3) % 100;
                            const size = 4 + (i % 4) * 2.2;
                            const dur = 6 + (i % 6) * 1.4;
                            const delay = (i * 0.43) % 7;
                            return (
                                <span
                                    key={i}
                                    className="absolute -top-4 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                                    style={{
                                        left: `${left}%`,
                                        width: size,
                                        height: size,
                                        opacity: 0.85,
                                        animation: `snowFall ${dur}s linear ${delay}s infinite`,
                                    }}
                                />
                            );
                        })}
                    </div>

                    {/* Comic "WHOOSH / NOPE" Puffs left behind where the No button dodged */}
                    {puffs.map((puff) => (
                        <div
                            key={puff.id}
                            style={{
                                left: `${puff.x}px`,
                                top: `${puff.y}px`,
                                animation: "popPuff 0.65s ease-out forwards",
                            }}
                            className="pointer-events-none fixed z-40 rounded-full border-3 border-black bg-[#FFF176] px-3 py-1 text-xs font-extrabold tracking-wider text-[#8B0000] shadow-[3px_3px_0_#000]"
                        >
                            {puff.word}
                        </div>
                    ))}

                    {/* Main Comic Panel Container */}
                    <div className="relative z-10 flex w-full max-w-[440px] flex-col items-center">
                        {/* Animated Green Monster Asset Image (put your file at public/asset/monster.png) */}
                        <div className="relative z-20 -mb-7 flex w-48 justify-center sm:w-56">
                            {/* Cartoon Sweat Drop when user chases No */}
                            {noAttempts >= 1 && (
                                <svg
                                    viewBox="0 0 24 30"
                                    className="sweat-drop pointer-events-none absolute top-4 right-2 z-30 h-8 w-6"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M12 2 C12 2, 22 16, 12 26 C2 16, 12 2, 12 2 Z"
                                        fill="#64B5F6"
                                        stroke="#111"
                                        strokeWidth="2.5"
                                    />
                                </svg>
                            )}
                            <img
                                src="https://www.pngall.com/wp-content/uploads/14/Grinch-Face-PNG-Pic.png"
                                alt="Mischievous green holiday monster peeking over the invitation"
                                className={`h-auto w-full select-none object-contain drop-shadow-[5px_5px_0_rgba(0,0,0,0.8)] ${isPleading ? "monster-asset-plead" : "monster-asset-idle"
                                    }`}
                            />
                        </div>

                        {/* Retro Glowing Cinema Marquee Frame around the Question Card */}
                        <div className="relative w-full rounded-[2.2rem] border-[5px] border-black bg-[#4A080D] p-[19px] shadow-[12px_12px_0_#000] sm:p-[22px]">
                            {/* Top Marquee Bulbs */}
                            <div className="pointer-events-none absolute top-[5px] left-6 right-6 flex items-center justify-between">
                                {Array.from({ length: 11 }).map((_, i) => (
                                    <span
                                        key={`t-${i}`}
                                        className={`h-2.5 w-2.5 rounded-full border border-black/80 ${i % 2 === 0 ? "bulb-a" : "bulb-b"}`}
                                    />
                                ))}
                            </div>
                            {/* Bottom Marquee Bulbs */}
                            <div className="pointer-events-none absolute bottom-[5px] left-6 right-6 flex items-center justify-between">
                                {Array.from({ length: 11 }).map((_, i) => (
                                    <span
                                        key={`b-${i}`}
                                        className={`h-2.5 w-2.5 rounded-full border border-black/80 ${i % 2 === 1 ? "bulb-a" : "bulb-b"}`}
                                    />
                                ))}
                            </div>
                            {/* Left Marquee Bulbs */}
                            <div className="pointer-events-none absolute bottom-6 left-[5px] top-6 flex flex-col items-center justify-between">
                                {Array.from({ length: 7 }).map((_, i) => (
                                    <span
                                        key={`l-${i}`}
                                        className={`h-2.5 w-2.5 rounded-full border border-black/80 ${i % 2 === 0 ? "bulb-b" : "bulb-a"}`}
                                    />
                                ))}
                            </div>
                            {/* Right Marquee Bulbs */}
                            <div className="pointer-events-none absolute bottom-6 right-[5px] top-6 flex flex-col items-center justify-between">
                                {Array.from({ length: 7 }).map((_, i) => (
                                    <span
                                        key={`r-${i}`}
                                        className={`h-2.5 w-2.5 rounded-full border border-black/80 ${i % 2 === 1 ? "bulb-b" : "bulb-a"}`}
                                    />
                                ))}
                            </div>

                            {/* Inner Cream Question Card */}
                            <div className="relative w-full rounded-[1.45rem] border-[4px] border-black bg-[#FFFDF7] p-6 text-center sm:p-8">
                                {/* Tilted Stamp Badge */}
                                <div className="stamp-bounce mx-auto mb-3.5 inline-flex items-center gap-1.5 rounded-xl border-[3px] border-black bg-[#C41E3A] px-4 py-1 text-xs font-bold tracking-widest text-white uppercase shadow-[4px_4px_0_#000]">
                                    <span>★</span>
                                    <span>You Are Invited</span>
                                    <span>★</span>
                                </div>

                                {/* Headline */}
                                <h1 className="font-display text-3xl font-black leading-tight tracking-tight text-black sm:text-4xl">
                                    Are you coming to{" "}
                                    <span className="relative inline-block text-[#8B0000]">
                                        Nuit Rouge
                                        <svg
                                            className="absolute -bottom-1.5 left-0 w-full"
                                            height="8"
                                            viewBox="0 0 180 10"
                                            fill="none"
                                        >
                                            <path
                                                d="M3 7 Q45 2 90 6 T177 5"
                                                stroke="#C41E3A"
                                                strokeWidth="4.5"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                    </span>
                                    {" "} NYP?
                                </h1>

                                {/* Dynamic Monster Reaction Bubble */}
                                {/* <div
                                    className={`mt-4 inline-block rounded-2xl border-2 border-black px-4 py-2 text-sm font-semibold transition-all duration-300 ${noAttempts > 0
                                        ? "bg-[#FFF176] text-black shadow-[3px_3px_0_#000]"
                                        : "bg-[#F3EFE6] text-neutral-700"
                                        }`}
                                >
                                    {reactionText}
                                </div> */}

                                {/* Action Buttons with New Expressive Jelly-Hop Bounce */}
                                <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                                    <button
                                        onClick={handleAccept}
                                        className="yes-bounce group relative cursor-pointer rounded-2xl border-[4px] border-black bg-[#2E7D32] px-8 py-3.5 text-lg font-bold tracking-wide text-white uppercase shadow-[6px_6px_0_#000] transition-colors hover:bg-[#388E3C] active:translate-y-1"
                                    >
                                        <span className="flex items-center gap-2">
                                            <span>Yes, I&apos;m in!</span>
                                            <span className="transition-transform group-hover:rotate-12">🎉</span>
                                        </span>
                                    </button>

                                    {/* Static No Button before first dodge */}
                                    {!noPos && (
                                        <button
                                            onMouseEnter={dodgeNoButton}
                                            onTouchStart={dodgeNoButton}
                                            onClick={dodgeNoButton}
                                            className="no-wobble cursor-pointer rounded-2xl border-[4px] border-black bg-white px-7 py-3.5 text-lg font-bold tracking-wide text-black uppercase shadow-[6px_6px_0_#000]"
                                        >
                                            No
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Un-tappable Runaway "No" Button */}
                    {noPos && (
                        <button
                            onMouseEnter={dodgeNoButton}
                            onTouchStart={dodgeNoButton}
                            onClick={dodgeNoButton}
                            style={{
                                position: "fixed",
                                left: `${noPos.x}px`,
                                top: `${noPos.y}px`,
                                transform: `translate(-50%, -50%) rotate(${noPos.rot}deg)`,
                                transition: "left 260ms cubic-bezier(0.34, 1.56, 0.64, 1), top 260ms cubic-bezier(0.34, 1.56, 0.64, 1), transform 260ms ease",
                            }}
                            className="z-50 flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-2xl border-[4px] border-black bg-[#FFF176] px-5 py-3 text-sm font-bold text-black shadow-[6px_6px_0_#000]"
                        >
                            <span>😅</span>
                            <span>{PLEADING_MESSAGES[(noAttempts - 1) % PLEADING_MESSAGES.length]}</span>
                        </button>
                    )}
                </div>
            ) : (
                /* =========================================================
                   SCREEN 2: CINEMATIC CARTOON PINCH-TO-ZOOM DIVE REVEAL
                   ========================================================= */
                <div className="font-cartoon parchment-dots stage-enter relative h-full w-full overflow-hidden bg-[#F7F3E9] text-[#1A1A1A]">
                    {/* Soft Decorative Vignette */}
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                "radial-gradient(circle at 50% 50%, transparent 45%, rgba(139, 0, 0, 0.08) 100%)",
                        }}
                    />

                    {/* Floating Cartoon Sparkles & Dots */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        {[
                            { left: "9%", top: "18%", size: 22, color: "#C41E3A", delay: "0s", dur: "4s" },
                            { left: "88%", top: "16%", size: 26, color: "#2E7D32", delay: "1s", dur: "4.6s" },
                            { left: "16%", top: "76%", size: 18, color: "#FBC02D", delay: "0.5s", dur: "3.8s" },
                            { left: "84%", top: "70%", size: 24, color: "#C41E3A", delay: "1.5s", dur: "4.2s" },
                            { left: "50%", top: "8%", size: 16, color: "#2E7D32", delay: "0.8s", dur: "5s" },
                        ].map((s, idx) => (
                            <svg
                                key={idx}
                                viewBox="0 0 24 24"
                                style={{
                                    left: s.left,
                                    top: s.top,
                                    width: s.size,
                                    height: s.size,
                                    animation: `floatSparkle ${s.dur} ease-in-out ${s.delay} infinite`,
                                }}
                                className="absolute opacity-60"
                                fill={s.color}
                            >
                                <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
                            </svg>
                        ))}
                    </div>

                    {/* Back to Question Button (Step 0) */}
                    {zoomStep === 0 && (
                        <button
                            onClick={handleBackToQuestion}
                            className="fixed top-4 left-4 z-30 flex cursor-pointer items-center gap-1.5 rounded-full border-[3px] border-black bg-white px-4 py-1.5 text-xs font-bold tracking-wide text-black uppercase shadow-[4px_4px_0_#000] transition-transform hover:-translate-y-0.5 hover:bg-[#FFF176]"
                        >
                            <span>←</span>
                            <span>Back</span>
                        </button>
                    )}

                    {/* Step 0 Header */}
                    <div
                        className={`pointer-events-none fixed top-10 left-0 right-0 z-20 flex flex-col items-center px-4 text-center transition-all duration-700 sm:top-12 ${zoomStep === 0 ? "translate-y-0 opacity-100" : "-translate-y-8 opacity-0"
                            }`}
                    >
                        {/* <div className="stamp-bounce inline-block rounded-xl border-[3px] border-black bg-[#FFF176] px-3.5 py-1 text-[11px] font-bold tracking-widest text-black uppercase shadow-[3px_3px_0_#000]">
                            Shh... It&apos;s Tiny!
                        </div> */}
                        <h1 className="font-display mt-2 text-5xl font-black italic tracking-tight text-[#8B0000] drop-shadow-[4px_4px_0_rgba(0,0,0,0.14)] sm:text-6xl">
                            Zoom in
                        </h1>
                        <p className="mt-1.5 text-xs font-bold tracking-[0.2em] text-[#163020] uppercase sm:text-sm">
                            Tap the tiny secret note to dive inside!
                        </p>
                    </div>

                    {/* =========================================================
              CINEMATIC ZOOM CANVAS (Exact center 50%, 50% focal point)
              ========================================================= */}
                    <div
                        className="relative h-full w-full will-change-transform"
                        style={{
                            transform: `scale(${ZOOM_STEPS[zoomStep]})`,
                            transformOrigin: "50% 50%",
                            transition: "transform 1000ms cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                    >
                        {/* Cartoon Vector Recreation of the Pinching Grinch Hand (Gap centered at 400, 300) */}
                        <div className={`hand-float pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${zoomStep === 0 ? "opacity-100" : "opacity-0"}`}>
                            <svg
                                viewBox="0 0 800 600"
                                preserveAspectRatio="xMidYMid meet"
                                className="h-full w-full overflow-visible"
                                aria-label="Cartoon furry lime-green hand in a red Santa sleeve pinching a tiny secret invitation note"
                            >
                                <defs>
                                    <linearGradient id="grinchFurMain" x1="35%" y1="15%" x2="80%" y2="85%">
                                        <stop offset="0%" stopColor="#9FB53F" />
                                        <stop offset="48%" stopColor="#7F962C" />
                                        <stop offset="100%" stopColor="#586B1A" />
                                    </linearGradient>
                                    <linearGradient id="grinchFurHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#BDD155" />
                                        <stop offset="100%" stopColor="#8CA432" />
                                    </linearGradient>
                                    <linearGradient id="santaSleeve" x1="15%" y1="10%" x2="90%" y2="90%">
                                        <stop offset="0%" stopColor="#D61F2C" />
                                        <stop offset="45%" stopColor="#A60C18" />
                                        <stop offset="100%" stopColor="#6B000A" />
                                    </linearGradient>
                                    <linearGradient id="clawGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#4A4331" />
                                        <stop offset="55%" stopColor="#262218" />
                                        <stop offset="100%" stopColor="#12100B" />
                                    </linearGradient>
                                    <linearGradient id="cuffShadow" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#FFFDF7" />
                                        <stop offset="68%" stopColor="#F1ECE1" />
                                        <stop offset="100%" stopColor="#D7CFC0" />
                                    </linearGradient>
                                </defs>

                                {/* Subtle comic accent ticks radiating around the tiny secret */}
                                <g opacity="0.28" stroke="#C41E3A" strokeWidth="3.2" strokeLinecap="round">
                                    <line x1="350" y1="262" x2="362" y2="270" />
                                    <line x1="336" y1="300" x2="352" y2="300" />
                                    <line x1="350" y1="338" x2="362" y2="330" />
                                    <line x1="400" y1="242" x2="400" y2="255" />
                                    <line x1="400" y1="358" x2="400" y2="345" />
                                </g>

                                {/* =========================================================
                    1. FURRY GREEN HAND BASE SILHOUETTE (exact C-pinch pose)
                    ========================================================= */}
                                {/* Main arched index finger + back of hand + wrist + straight thumb */}
                                <path
                                    d="M 655 370
                     C 635 325, 616 270, 586 232
                     L 578 219 L 566 226
                     C 536 196, 488 188, 444 206
                     L 432 201 L 426 213
                     C 398 224, 370 242, 344 256
                     L 332 254 L 336 263
                     C 326 270, 322 276, 330 282
                     C 348 289, 372 280, 396 264
                     C 424 246, 456 244, 474 260
                     C 452 272, 446 304, 464 330
                     C 476 348, 496 352, 514 342
                     C 482 348, 444 344, 408 336
                     C 378 330, 350 330, 330 344
                     C 322 350, 328 360, 342 362
                     C 386 368, 434 378, 484 396
                     C 528 412, 568 440, 608 468
                     Z"
                                    fill="url(#grinchFurMain)"
                                    stroke="#1E240B"
                                    strokeWidth="4.8"
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                />

                                {/* Top sunlit lime-green fur ridge highlight along the index arch */}
                                <path
                                    d="M 556 222
                     C 526 202, 482 200, 442 216
                     C 414 228, 386 248, 358 262
                     C 388 258, 418 238, 452 228
                     C 486 218, 524 220, 556 238 Z"
                                    fill="url(#grinchFurHighlight)"
                                    opacity="0.7"
                                />

                                {/* Deep olive shadow crease separating the curled fingers from the palm */}
                                <path
                                    d="M 476 254
                     C 442 268, 432 308, 456 336
                     C 472 354, 498 358, 518 344
                     C 496 346, 476 338, 466 322
                     C 454 300, 460 274, 482 260 Z"
                                    fill="#3A470E"
                                />

                                {/* Prominent curled middle-finger knob tucked inside the hollow */}
                                <path
                                    d="M 498 268
                     C 474 274, 462 296, 470 318
                     C 478 338, 502 344, 522 332
                     C 538 322, 540 296, 528 280
                     C 520 270, 508 266, 498 268 Z"
                                    fill="#6E8223"
                                    stroke="#2B340A"
                                    strokeWidth="3.5"
                                    strokeLinejoin="round"
                                />
                                {/* Soft round highlight on the tucked knuckle */}
                                <path
                                    d="M 490 282 C 478 292, 478 310, 490 320 C 488 308, 492 292, 504 282 Z"
                                    fill="#9CB23B"
                                    opacity="0.72"
                                />
                                {/* Dark tucked shadow under the curled knuckle */}
                                <path
                                    d="M 494 334 C 512 344, 536 334, 542 312 C 534 326, 516 334, 494 334 Z"
                                    fill="#36430D"
                                />

                                {/* Secondary tucked ring-finger crease line */}
                                <path
                                    d="M 526 254 C 546 276, 554 310, 536 342"
                                    fill="none"
                                    stroke="#495915"
                                    strokeWidth="4.2"
                                    strokeLinecap="round"
                                />
                                {/* Sweeping fur groove lines across back of hand & wrist */}
                                <g fill="none" stroke="#536518" strokeWidth="2.8" strokeLinecap="round" opacity="0.65">
                                    <path d="M 556 268 C 578 294, 594 326, 610 364" />
                                    <path d="M 538 348 C 564 366, 592 388, 622 418" />
                                    <path d="M 426 352 C 460 358, 498 370, 538 390" />
                                    <path d="M 380 344 C 410 344, 444 348, 478 358" />
                                    <path d="M 498 224 C 474 228, 450 236, 428 248" />
                                </g>

                                {/* Stylized lime-green wispy fur tufts along outer edges */}
                                <g fill="#8DA433" stroke="#1E240B" strokeWidth="2.2" strokeLinejoin="round">
                                    {/* Top ridge tufts */}
                                    <path d="M 492 197 L 484 185 L 502 194 Z" />
                                    <path d="M 528 202 L 526 188 L 541 200 Z" />
                                    <path d="M 562 214 L 568 200 L 575 218 Z" />
                                    {/* Outer knuckle tufts */}
                                    <path d="M 604 260 L 619 258 L 610 272 Z" />
                                    <path d="M 624 300 L 640 302 L 628 314 Z" />
                                    {/* Index underside tufts */}
                                    <path d="M 392 266 L 386 276 L 402 262 Z" />
                                    {/* Thumb lower tufts */}
                                    <path d="M 412 374 L 404 385 L 424 378 Z" />
                                    <path d="M 476 392 L 470 404 L 490 398 Z" />
                                    <path d="M 538 422 L 534 434 L 552 430 Z" />
                                </g>
                                {/* Extra soft hair strands (stroke-only for organic fuzziness) */}
                                <g fill="none" stroke="#9BB23D" strokeWidth="2.2" strokeLinecap="round" opacity="0.85">
                                    <path d="M 462 199 L 452 187" />
                                    <path d="M 514 198 L 508 183" />
                                    <path d="M 588 242 L 604 236" />
                                    <path d="M 616 282 L 634 282" />
                                    <path d="M 366 364 L 352 372" />
                                    <path d="M 448 384 L 438 396" />
                                    <path d="M 508 408 L 500 422" />
                                </g>

                                {/* =========================================================
                    2. SHARP DARK CURVED CLAWS (Upper Index + Lower Thumb)
                    ========================================================= */}
                                {/* Upper Index Claw pointing down-left */}
                                <path
                                    d="M 339 259
                     C 324 264, 309 272, 297 284
                     C 312 278, 326 276, 342 274
                     C 340 269, 339 264, 339 259 Z"
                                    fill="url(#clawGrad)"
                                    stroke="#111"
                                    strokeWidth="2.6"
                                    strokeLinejoin="round"
                                />
                                <path d="M 332 264 C 321 268, 311 273, 304 280" fill="none" stroke="#8E866E" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

                                {/* Lower Thumb Claw pointing sharply left */}
                                <path
                                    d="M 338 346
                     C 320 347, 302 350, 288 358
                     C 305 358, 322 359, 340 361
                     C 339 356, 338 351, 338 346 Z"
                                    fill="url(#clawGrad)"
                                    stroke="#111"
                                    strokeWidth="2.6"
                                    strokeLinejoin="round"
                                />
                                <path d="M 332 350 C 318 351, 306 353, 296 357" fill="none" stroke="#8E866E" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

                                {/* =========================================================
                    3. RED VELVET SANTA SLEEVE (Bottom Right)
                    ========================================================= */}
                                <path
                                    d="M 656 492
                     L 768 370
                     L 860 448
                     L 860 630
                     L 702 630 Z"
                                    fill="url(#santaSleeve)"
                                    stroke="#1A0507"
                                    strokeWidth="5.5"
                                    strokeLinejoin="round"
                                />
                                {/* Velvet fold highlight & deep crease */}
                                <path
                                    d="M 702 496 C 742 522, 774 562, 796 618"
                                    fill="none"
                                    stroke="#E53946"
                                    strokeWidth="14"
                                    strokeLinecap="round"
                                    opacity="0.35"
                                />
                                <path
                                    d="M 744 434 C 776 462, 814 494, 846 530"
                                    fill="none"
                                    stroke="#5C0008"
                                    strokeWidth="10"
                                    strokeLinecap="round"
                                    opacity="0.55"
                                />

                                {/* =========================================================
                    4. FLUFFY WHITE FUR CUFF (Diagonal Band)
                    ========================================================= */}
                                <path
                                    d="M 684 316
                     C 666 306, 646 314, 642 332
                     C 626 334, 616 350, 622 366
                     C 604 374, 598 394, 608 410
                     C 590 422, 586 444, 600 458
                     C 588 476, 594 498, 614 504
                     C 618 524, 638 536, 658 528
                     C 672 544, 696 544, 710 526
                     C 728 530, 746 516, 746 496
                     C 764 490, 774 470, 766 452
                     C 782 438, 782 414, 766 402
                     C 778 384, 774 360, 756 352
                     C 758 332, 742 316, 724 320
                     C 712 308, 696 306, 684 316 Z"
                                    fill="url(#cuffShadow)"
                                    stroke="#1E1B16"
                                    strokeWidth="5"
                                    strokeLinejoin="round"
                                />
                                {/* Fluffy inner curl details on the white cuff */}
                                <g fill="none" stroke="#D1C7B6" strokeWidth="3.2" strokeLinecap="round">
                                    <path d="M 652 362 C 640 374, 642 392, 654 402" />
                                    <path d="M 628 430 C 620 446, 628 466, 644 472" />
                                    <path d="M 692 384 C 708 392, 714 412, 706 428" />
                                    <path d="M 674 480 C 690 492, 714 488, 726 472" />
                                </g>

                                {/* =========================================================
                    5. TINY SECRET FOLDED INVITATION NOTE (Only visible on Step 0)
                    ========================================================= */}
                                {zoomStep === 0 && (
                                    <g className="scroll-bob">
                                        {/* Tiny floating decorative holiday dots matching the minimal charm */}
                                        <circle cx="-36" cy="-14" r="2.6" fill="#C41E3A" opacity="0.7" />
                                        <circle cx="35" cy="-16" r="2.2" fill="#2E7D32" opacity="0.7" />
                                        <circle cx="-32" cy="18" r="2" fill="#FBC02D" opacity="0.8" />
                                        {/* Drop shadow */}
                                        <rect x="-24" y="-17" width="48" height="34" rx="4" fill="rgba(0,0,0,0.2)" transform="translate(3, 4)" />
                                        {/* Envelope body */}
                                        <rect x="-24" y="-17" width="48" height="34" rx="4" fill="#FFFDF7" stroke="#111" strokeWidth="3" />
                                        {/* Envelope flap lines */}
                                        <path d="M-23 -16 L0 3 L23 -16" fill="#F5EFE0" stroke="#111" strokeWidth="2.3" strokeLinejoin="round" />
                                        {/* Tiny scribbled clue lines */}
                                        <line x1="-16" y1="8" x2="2" y2="8" stroke="#163020" strokeWidth="2" strokeLinecap="round" />
                                        <line x1="-16" y1="12" x2="-4" y2="12" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" />
                                        {/* Glowing Crimson Wax Seal */}
                                        <circle cx="0" cy="2" r="6.5" fill="#C41E3A" stroke="#111" strokeWidth="2" />
                                        <circle cx="-1.5" cy="0.5" r="2" fill="#FF8A80" />
                                    </g>
                                )}
                            </svg>
                        </div>

                        {/* STEP 0: Pulsing Interactive Hotspot Directly Centered on the Note */}
                        {zoomStep === 0 && (
                            <button
                                onClick={handleDiveIn}
                                aria-label="Tap the tiny secret to zoom in"
                                style={{
                                    left: "50%",
                                    top: "50%",
                                    animation: "paperPulse 1.9s ease-in-out infinite",
                                }}
                                className="group absolute z-30 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full"
                            >
                                <span className="absolute h-16 w-16 animate-ping rounded-full bg-[#C41E3A]/35" />
                                <span className="relative flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-dashed border-[#8B0000] bg-white/10 transition-transform duration-200 group-hover:scale-125" />
                                <span className="absolute -bottom-8 whitespace-nowrap rounded-full border-2 border-black bg-[#FFF176] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-black uppercase shadow-[2px_2px_0_#000]">
                                    Tap me!
                                </span>
                            </button>
                        )}

                    </div>

                    {/* =====================================================
                STEP 1 LAYER: Deadpan Luxury Meme Tease #1
                ===================================================== */}
                    <div
                        onClick={zoomStep === 1 ? handleDiveIn : undefined}
                        style={{
                            left: "50%",
                            top: "50%",
                            zIndex: 30,
                            transform: `translate(-50%, -50%) scale(${zoomStep === 1 ? 1 : 0.72})`,
                        }}
                        className={`fixed flex w-[335px] max-w-[92vw] flex-col items-center rounded-[2rem] border-[4px] border-black bg-[#FFFDF7] p-7 text-center shadow-[9px_9px_0_#000] transition-all duration-500 ${zoomStep === 1
                            ? "pointer-events-auto cursor-pointer opacity-100 hover:scale-[1.03]"
                            : "pointer-events-none opacity-0"
                            }`}
                    >
                        <img
                            src="https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNWJvY3VpMjhyMHhnenR5MWJybzZ3YTAwZTZnbGN2eHcwNGsxMDZhciZlcD12MV9naWZzX3NlYXJjaCZjdD1n/0i96Lsj1cdNKXaFVPD/giphy.gif"
                            alt=""
                            className="h-62  rounded-2xl object-contain select-none rounded-[2rem]"
                        />
                        <h2 className="font-display mt-3 text-2xl font-black leading-tight text-black">
                            Your <span className="italic text-[#8B0000]">comfort</span> was our priority. We worked hard on it. Trust us bro ✨
                        </h2>

                        <span className="mt-4 inline-flex animate-bounce items-center gap-1.5 rounded-full border-[3px] border-black bg-[#C6FF00] px-5 py-2 text-xs font-black text-black shadow-[3px_3px_0_#000]">
                            <span>Keep digging</span>
                            <span>↓</span>
                        </span>
                    </div>

                    {/* =====================================================
                STEP 2 LAYER: Deadpan "Fine Dining" Meme Tease #2
                ===================================================== */}
                    <div
                        onClick={zoomStep === 2 ? handleDiveIn : undefined}
                        style={{
                            left: "50%",
                            top: "50%",
                            zIndex: 30,
                            transform: `translate(-50%, -50%) scale(${zoomStep === 2 ? 1 : 0.72})`,
                        }}
                        className={`fixed flex w-[345px] max-w-[92vw] flex-col items-center rounded-[2rem] border-[4px] border-black bg-[#FFFDF7] p-7 text-center shadow-[9px_9px_0_#000] transition-all duration-500 ${zoomStep === 2
                            ? "pointer-events-auto cursor-pointer opacity-100 hover:scale-[1.03]"
                            : "pointer-events-none opacity-0"
                            }`}
                    >

                        {/* <span className="rounded-full border-2 border-black bg-[#8B0000] px-3 py-0.5 text-[10px] font-black tracking-widest text-white uppercase">
                            ★ 5-Star Experience ★
                        </span> */}

                        <img src="https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOG56cW40bGt2cTAzdWVmaDZ5eXIxb2d1OGtpMXhkaTB4Zm1oN2ZkdyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/jwNhFOEtt2gWh1T4cy/giphy.gif" alt="" className="h-62  rounded-2xl object-contain select-none rounded-[2rem]" />
                        <h2 className="font-display mt-3 text-2xl font-black leading-tight text-black">
                            We put a lot of thought into your fine-dining experience. Because good food is non-negotiable. 🍷
                        </h2>
                        <span className="mt-4 inline-flex animate-bounce items-center gap-1.5 rounded-full border-[3px] border-black bg-[#FFF176] px-5 py-2 text-xs font-black text-black shadow-[3px_3px_0_#000]">
                            <span>Almost there</span>
                            <span>↓</span>
                        </span>
                    </div>

                    {/* =====================================================
                STEP 3 LAYER: Party Vibes Meme Tease #3 (Same Design!)
                ===================================================== */}
                    <div
                        onClick={zoomStep === 3 ? handleDiveIn : undefined}
                        style={{
                            left: "50%",
                            top: "50%",
                            zIndex: 30,
                            transform: `translate(-50%, -50%) scale(${zoomStep === 3 ? 1 : 0.72})`,
                        }}
                        className={`fixed flex w-[345px] max-w-[92vw] flex-col items-center rounded-[2rem] border-[4px] border-black bg-[#FFFDF7] p-7 text-center shadow-[9px_9px_0_#000] transition-all duration-500 ${zoomStep === 3
                            ? "pointer-events-auto cursor-pointer opacity-100 hover:scale-[1.03]"
                            : "pointer-events-none opacity-0"
                            }`}
                    >
                        <img src="https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExY2VvbzRudHBlYTY5Z2dzcXRmamMxcXEyandsN2ttNXVvYXQ2b3FtMSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/blSTtZehjAZ8I/giphy.gif" alt="" className="h-62  rounded-2xl object-contain select-none rounded-[2rem]" />
                        <h2 className="font-display mt-3 text-2xl font-black leading-tight text-black">
                            Plus music, laughs &amp; zero boring vibes. Bring your <span className="italic text-[#8B0000]">best energy</span> for the night! 🎶
                        </h2>
                        <span className="mt-4 inline-flex animate-bounce items-center gap-1.5 rounded-full border-[3px] border-black bg-[#2E7D32] px-5 py-2 text-xs font-black text-white shadow-[3px_3px_0_#000]">
                            <span>Reveal the real invite</span>
                            <span>✨</span>
                        </span>
                    </div>

                    {/* =====================================================
                STEP 4 LAYER: Frameless Bigger Ornament Card + BIG Text
                              + 2026 (Left) & 2027 (Right) Six-Seven Hands!
                ===================================================== */}
                    {zoomStep === 4 && (
                        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-2 overflow-y-auto p-3 sm:flex-row sm:gap-5 md:gap-8">
                            {/* LEFT SIDE: 2026 + Green Furry Monster Juggling Hand */}
                            <button
                                type="button"
                                onClick={() => {
                                    setTurboSixSeven((prev) => !prev);
                                    setAuraCount((prev) => prev + 1);
                                    fireConfetti(22, 48, 24);
                                }}
                                title="Tap for turbo 6-7!"
                                className="group relative flex shrink-0 cursor-pointer flex-col items-center transition-transform hover:scale-105 active:scale-95"
                            >
                                <span className="meme-spark mb-1 -rotate-6 rounded-full border-2 border-black bg-[#C6FF00] px-2.5 py-0.5 text-[10px] font-black tracking-wide text-black shadow-[3px_3px_0_#000]">
                                    {turboSixSeven ? "⚡ TURBO ⚡" : GENZ_CALLOUTS[auraCount % GENZ_CALLOUTS.length]}
                                </span>
                                <div className="flex items-end leading-none">
                                    <span className="font-display text-2xl font-black tracking-tight text-[#163020] sm:text-3xl">
                                        202
                                    </span>
                                    <span
                                        className={`${turboSixSeven ? "genz-six-turbo" : "genz-six"
                                            } font-display ml-0.5 text-6xl font-black text-[#FF1744] sm:text-7xl md:text-8xl`}
                                    >
                                        6
                                    </span>
                                </div>
                                <div className="relative mt-1 flex flex-col items-center">
                                    <span className="speed-line-l pointer-events-none absolute -top-2 text-xs font-black text-[#00E5FF]">
                                        ▲
                                    </span>
                                    <svg
                                        viewBox="0 0 64 46"
                                        className={`h-14 w-20 overflow-visible sm:h-16 sm:w-24 ${turboSixSeven ? "hand-pump-left-turbo" : "hand-pump-left"
                                            }`}
                                        aria-hidden="true"
                                    >
                                        <path d="M16 45 L48 45 L45 36 L19 36 Z" fill="#B31325" stroke="#111" strokeWidth="2.6" strokeLinejoin="round" />
                                        <path
                                            d="M15 36 C13 33, 17 30, 21 32 C25 29, 31 30, 33 32 C37 29, 43 30, 45 32 C49 30, 51 34, 48 37 C46 40, 17 40, 15 36 Z"
                                            fill="#FFFDF7"
                                            stroke="#111"
                                            strokeWidth="2.4"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M21 31 C14 28, 7 23, 5 18 C4 15, 9 13, 12 16 C15 19, 18 20, 19 20 C17 14, 15 7, 19 5 C22 4, 24 10, 25 16 C26 9, 28 3, 32 3 C35 4, 35 11, 34 17 C37 10, 41 6, 44 8 C47 10, 44 17, 41 21 C45 17, 50 15, 52 18 C54 21, 47 28, 41 31 Z"
                                            fill="#8CB835"
                                            stroke="#111"
                                            strokeWidth="2.5"
                                            strokeLinejoin="round"
                                        />
                                        <path d="M23 26 Q32 22 40 26" fill="none" stroke="#4F6B17" strokeWidth="2.1" strokeLinecap="round" />
                                        <path d="M20 22 Q24 19 28 21" fill="none" stroke="#CEE368" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
                                    </svg>
                                </div>
                            </button>

                            {/* CENTER: FRAMELESS BIGGER Ornament Invitation Card */}
                            <div
                                onPointerMove={handleCardMove}
                                onPointerLeave={() => setCardTilt({ x: 0, y: 0 })}
                                style={{
                                    transform: `perspective(1000px) rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg)`,
                                    transition: "transform 180ms ease-out",
                                }}
                                className="stage-enter relative h-[590px] w-[332px] max-w-[92vw] max-h-[82vh] shrink-0 overflow-visible sm:h-[670px] sm:w-[377px] sm:max-h-[88vh] md:h-[710px] md:w-[400px]"
                            >
                                {/* Frameless Uploaded Grinch Ornament Artwork */}
                                <img
                                    ref={ornamentImgRef}
                                    src="data:image/jpeg;base64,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"
                                    alt="Green monster hand holding a sparkling pink holiday ornament"
                                    className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.22)]"
                                />

                                {/* BIGGER Invitation Text Overlay Centered Inside the Pink Ornament */}
                                <div
                                    style={{ top: "45%", bottom: "5.5%", left: "7.5%", right: "8.5%" }}
                                    className="absolute z-10 flex flex-col items-center justify-center px-2 text-center"
                                >
                                    {/* Curved Top Kicker: YOU'RE INVITED! */}
                                    <svg viewBox="0 0 260 44" className="-mb-2 w-[88%] overflow-visible">
                                        <defs>
                                            <path id="inviteArc" d="M 16 38 Q 130 2 244 38" fill="none" />
                                        </defs>
                                        <text
                                            fill="#B31325"
                                            className="font-invite-serif text-[19px] font-extrabold tracking-[0.07em]"
                                            textAnchor="middle"
                                        >
                                            <textPath href="#inviteArc" startOffset="50%">
                                                YOU&apos;RE INVITED!
                                            </textPath>
                                        </text>
                                    </svg>

                                    {/* Giant Whimsical Lime-Olive Script Headline */}
                                    <h3
                                        className="font-whimsy-script text-[3.35rem] leading-[0.88] text-[#5F7D18] sm:text-[3.85rem] md:text-[4.1rem]"
                                        style={{ textShadow: "0 1.5px 0 rgba(255,255,255,0.75)" }}
                                    >
                                        Nuit Rouge
                                    </h3>

                                    {/* Bold Condensed Crimson Subtitle */}
                                    <p className="font-invite-serif mt-0.5 text-[1.2rem] font-extrabold tracking-[0.14em] text-[#B31325] sm:text-[1.35rem]">
                                        NEW YEAR PARTY
                                    </p>

                                    {/* BIGGER Forest-Green Date + Crimson Time */}
                                    <p className="mt-2.5 text-[12px] font-extrabold tracking-[0.1em] text-[#1D3520] uppercase sm:text-[13.5px]">
                                        MONDAY, 28 DECEMBER 2026
                                    </p>
                                    <p className="mt-0.5 text-[15px] font-black tracking-[0.08em] text-[#B31325] sm:text-[17px]">
                                        5:00 PM
                                    </p>

                                    {/* Clickable Location Link (Google Maps) */}
                                    <a
                                        href="https://www.instagram.com/maisonrouge.ub?fqnt=Z2xyZjM4czJ1YjUw"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/65 px-3 py-1 text-[11px] font-extrabold tracking-[0.08em] text-[#1D3520] uppercase underline decoration-[#B31325] decoration-2 underline-offset-2 transition-colors hover:bg-[#FFF176] hover:text-[#8B0000] sm:text-[12.5px]"
                                    >
                                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 fill-[#B31325]" aria-hidden="true">
                                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                                        </svg>
                                        <span>Maison Rouge, Regis Tower, 120</span>
                                    </a>

                                    {/* Delicate Green Swirl + Red Heart Divider */}
                                    <div className="my-2 flex items-center justify-center gap-2">
                                        <svg viewBox="0 0 42 12" className="h-3.5 w-10 text-[#5F7D18]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                            <path d="M2 6 C12 2, 18 10, 28 6 C33 4, 37 5, 40 6" />
                                            <circle cx="4" cy="7" r="1.4" fill="currentColor" />
                                        </svg>
                                        <span className="text-sm leading-none text-[#C41E3A]">♥</span>
                                        <svg viewBox="0 0 42 12" className="h-3.5 w-10 -scale-x-100 text-[#5F7D18]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                            <path d="M2 6 C12 2, 18 10, 28 6 C33 4, 37 5, 40 6" />
                                            <circle cx="4" cy="7" r="1.4" fill="currentColor" />
                                        </svg>
                                    </div>

                                    {/* Crimson Script Dress Code */}
                                    <p className="font-whimsy-script text-[1.75rem] leading-none text-[#B31325] sm:text-[2rem]">
                                        Let's have a blast!
                                    </p>
                                    {/* <p className="mt-0.5 text-[11px] font-extrabold tracking-[0.13em] text-[#1D3520] uppercase sm:text-[12.5px]">
                                        Now all that's left is to show up and shine.
                                    </p> */}
                                    <button
                                        onClick={() => fireConfetti(50, 50, 40)}
                                        className="mt-2 cursor-pointer rounded-full border-2 border-[#1D3520] bg-[#B31325] px-5 py-1 text-[10px] font-bold tracking-[0.14em] text-[#FFFDF7] uppercase shadow-[3px_3px_0_#1D3520] transition-transform hover:scale-105 active:scale-95 sm:text-[11px]"
                                    >
                                        Can't wait to see you there! 🎉
                                    </button>
                                </div>
                            </div>

                            {/* RIGHT SIDE: 2027 + Green Furry Monster Juggling Hand */}
                            <button
                                type="button"
                                onClick={() => {
                                    setTurboSixSeven((prev) => !prev);
                                    setAuraCount((prev) => prev + 1);
                                    fireConfetti(78, 48, 24);
                                }}
                                title="Tap for turbo 6-7!"
                                className="group relative flex shrink-0 cursor-pointer flex-col items-center transition-transform hover:scale-105 active:scale-95"
                            >
                                <span className="meme-spark mb-1 rotate-6 rounded-full border-2 border-black bg-[#FFF176] px-2.5 py-0.5 text-[10px] font-black tracking-wide text-[#8B0000] shadow-[3px_3px_0_#000]">
                                    {turboSixSeven ? "6-7!! 🔥" : "IT'S COMING"}
                                </span>
                                <div className="flex items-end leading-none">
                                    <span className="font-display text-2xl font-black tracking-tight text-[#163020] sm:text-3xl">
                                        202
                                    </span>
                                    <span
                                        className={`${turboSixSeven ? "genz-seven-turbo" : "genz-seven"
                                            } font-display ml-0.5 text-6xl font-black text-[#2E7D32] sm:text-7xl md:text-8xl`}
                                    >
                                        7
                                    </span>
                                </div>
                                <div className="relative mt-1 flex flex-col items-center">
                                    <span className="speed-line-r pointer-events-none absolute -top-2 text-xs font-black text-[#C6FF00]">
                                        ▲
                                    </span>
                                    <svg
                                        viewBox="0 0 64 46"
                                        className={`h-14 w-20 -scale-x-100 overflow-visible sm:h-16 sm:w-24 ${turboSixSeven ? "hand-pump-right-turbo" : "hand-pump-right"
                                            }`}
                                        aria-hidden="true"
                                    >
                                        <path d="M16 45 L48 45 L45 36 L19 36 Z" fill="#B31325" stroke="#111" strokeWidth="2.6" strokeLinejoin="round" />
                                        <path
                                            d="M15 36 C13 33, 17 30, 21 32 C25 29, 31 30, 33 32 C37 29, 43 30, 45 32 C49 30, 51 34, 48 37 C46 40, 17 40, 15 36 Z"
                                            fill="#FFFDF7"
                                            stroke="#111"
                                            strokeWidth="2.4"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M21 31 C14 28, 7 23, 5 18 C4 15, 9 13, 12 16 C15 19, 18 20, 19 20 C17 14, 15 7, 19 5 C22 4, 24 10, 25 16 C26 9, 28 3, 32 3 C35 4, 35 11, 34 17 C37 10, 41 6, 44 8 C47 10, 44 17, 41 21 C45 17, 50 15, 52 18 C54 21, 47 28, 41 31 Z"
                                            fill="#8CB835"
                                            stroke="#111"
                                            strokeWidth="2.5"
                                            strokeLinejoin="round"
                                        />
                                        <path d="M23 26 Q32 22 40 26" fill="none" stroke="#4F6B17" strokeWidth="2.1" strokeLinecap="round" />
                                        <path d="M20 22 Q24 19 28 21" fill="none" stroke="#CEE368" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
                                    </svg>
                                </div>
                            </button>
                        </div>
                    )}

                    {/* Story share status toast */}
                    {zoomStep === ZOOM_STEPS.length - 1 && storyNotice && (
                        <div
                            role="status"
                            className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full border-[3px] border-black bg-[#FFF176] px-4 py-1.5 text-xs font-extrabold tracking-wide text-black shadow-[4px_4px_0_#000] sm:text-sm"
                        >
                            {storyNotice}
                        </div>
                    )}

                    {/* Persistent Bottom Navigation Bar when zoomed in */}
                    {zoomStep > 0 && (
                        <div className="fixed bottom-5 left-1/2 z-40 flex max-w-[95vw] -translate-x-1/2 items-center gap-2.5 rounded-full border-[4px] border-black bg-white px-3.5 py-2 shadow-[6px_6px_0_#000] sm:gap-3 sm:px-5">
                            <button
                                onClick={handleZoomOut}
                                className="cursor-pointer whitespace-nowrap text-xs font-bold tracking-wide text-black uppercase transition-colors hover:text-[#2E7D32] sm:text-sm"
                            >
                                ← Zoom Out
                            </button>

                            {/* Progress Dots */}
                            <div className="flex items-center gap-1.5 px-1">
                                {ZOOM_STEPS.map((_, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setZoomStep(idx)}
                                        aria-label={`Go to step ${idx + 1}`}
                                        className={`h-2.5 cursor-pointer rounded-full border-2 border-black transition-all ${idx === zoomStep ? "w-6 bg-[#C41E3A]" : "w-2.5 bg-[#E8E2D4] hover:bg-[#FFF176]"
                                            }`}
                                    />
                                ))}
                            </div>

                            {zoomStep < ZOOM_STEPS.length - 1 ? (
                                <button
                                    onClick={handleDiveIn}
                                    className="cursor-pointer whitespace-nowrap text-xs font-bold tracking-wide text-[#2E7D32] uppercase hover:underline sm:text-sm"
                                >
                                    Dive →
                                </button>
                            ) : (
                                <div className="flex items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={handleShareIgStory}
                                        disabled={sharingStory}
                                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-black bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] px-3 py-1 text-[11px] font-black tracking-wide text-white uppercase shadow-[2px_2px_0_#000] transition-transform hover:scale-105 active:scale-95 disabled:opacity-60 sm:px-3.5 sm:text-xs"
                                    >
                                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 fill-none stroke-current" strokeWidth="2.2" aria-hidden="true">
                                            <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                                            <circle cx="12" cy="12" r="4.2" />
                                            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                                        </svg>
                                        <span>{sharingStory ? "Preparing..." : "Share to IG Story"}</span>
                                    </button>
                                    <button
                                        onClick={handleReset}
                                        className="cursor-pointer whitespace-nowrap text-xs font-bold tracking-wide text-[#8B0000] uppercase hover:underline sm:text-sm"
                                    >
                                        Reset
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )
            }
        </div >
    );
}