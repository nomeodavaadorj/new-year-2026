"use client";

import React, { useState, useEffect, useRef, useCallback, useId } from "react";

interface InteractiveSpotlightProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
}

export default function InteractiveSpotlight({ stageRef }: InteractiveSpotlightProps) {
  // Prevent SSR hydration mismatch
  const [mounted, setMounted] = useState(false);

  // Unique id for SVG defs (colons from useId are not valid in url(#...))
  const maskId = useId().replace(/:/g, "");

  // Target coordinates (where the light wants to go)
  const targetPos = useRef({ x: 0, y: 0 });
  // Current interpolated coordinates (smooth physics easing)
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const animFrameRef = useRef<number | null>(null);
  const idleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // Delay timer so the spotlight lingers before drifting back to center
  const returnToCenterRef = useRef<NodeJS.Timeout | null>(null);

  // Set default center position (over the Countdown Billboard)
  const setCenterPosition = useCallback(() => {
    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      targetPos.current = {
        x: rect.width / 2,
        y: Math.min(rect.height * 0.35, 230),
      };
    } else if (typeof window !== "undefined") {
      targetPos.current = {
        x: window.innerWidth / 2,
        y: 230,
      };
    }
  }, [stageRef]);

  // Delay before the spotlight drifts back to center after interaction stops
  const scheduleReturnToCenter = useCallback(
    (delay = 2000) => {
      if (returnToCenterRef.current) clearTimeout(returnToCenterRef.current);
      returnToCenterRef.current = setTimeout(() => {
        setIsHovering(false);
        setCenterPosition();
      }, delay);
    },
    [setCenterPosition]
  );

  // Initial positioning & window resize listener
  useEffect(() => {
    setMounted(true);
    setCenterPosition();
    setCurrentPos(targetPos.current);

    const handleResize = () => {
      setCenterPosition();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setCenterPosition]);

  // Mouse / pointer / touch movement listener over the stage
  useEffect(() => {
    if (!mounted) return;

    const updateFromClientCoords = (clientX: number, clientY: number) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();

      const relativeX = clientX - rect.left;
      const relativeY = clientY - rect.top;

      // Cancel any pending return-to-center while the user is actively moving
      if (returnToCenterRef.current) {
        clearTimeout(returnToCenterRef.current);
        returnToCenterRef.current = null;
      }

      if (
        relativeX >= -50 &&
        relativeX <= rect.width + 50 &&
        relativeY >= -50 &&
        relativeY <= rect.height + 50
      ) {
        setIsHovering(true);
        targetPos.current = {
          x: Math.max(20, Math.min(rect.width - 20, relativeX)),
          y: Math.max(20, Math.min(rect.height - 20, relativeY)),
        };

        if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
        idleTimeoutRef.current = setTimeout(() => {
          setIsHovering(false);
          setCenterPosition();
        }, 2800);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateFromClientCoords(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateFromClientCoords(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleMouseLeave = () => {
      // Let the spotlight linger briefly before drifting back to center
      scheduleReturnToCenter(2000);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
      if (returnToCenterRef.current) clearTimeout(returnToCenterRef.current);
    };
  }, [mounted, stageRef, setCenterPosition, scheduleReturnToCenter]);

  // Smooth follow-spot physics animation loop (lerp)
  useEffect(() => {
    if (!mounted) return;

    const loop = () => {
      setCurrentPos((prev) => {
        const dx = targetPos.current.x - prev.x;
        const dy = targetPos.current.y - prev.y;

        const easing = isHovering ? 0.085 : 0.045;
        return { x: prev.x + dx * easing, y: prev.y + dy * easing };
      });

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [mounted, isHovering]);

  // If not mounted yet on the client, render null to guarantee 100% exact SSR match
  if (!mounted) {
    return null;
  }

  // Stage dimensions for computing permanent hole positions
  const sw = stageRef.current?.clientWidth ?? window.innerWidth;
  const sh = stageRef.current?.clientHeight ?? window.innerHeight;
  const isMobile = sw < 768;

  // Torch warm glow dimensions (visual spot)
  const glowWidth = isHovering ? 360 : 440;
  const glowHeight = isHovering ? 220 : 280;

  // Dark cover cutout radii
  const torchRX = glowWidth * 0.4;
  const torchRY = glowHeight * 0.4;

  // Overhead spotlight cone geometry from top rig (sw * 0.5, 0) down to (currentPos.x, currentPos.y)
  const originX = sw * 0.5;
  const originY = 0;
  const deltaX = currentPos.x - originX;
  const deltaY = Math.max(currentPos.y - originY, 80);
  const beamLength = Math.hypot(deltaX, deltaY);
  const beamSpreadWidth = isHovering ? glowWidth * 1.05 : glowWidth * 1.1;

  // Beam polygon (replaces rotate + clip-path)
  const dirX = deltaX / beamLength;
  const dirY = deltaY / beamLength;
  const perpX = dirY;
  const perpY = -dirX;
  const endX = originX + dirX * beamLength;
  const endY = originY + dirY * beamLength;
  const topHalf = beamSpreadWidth * 0.14; // matches the old 36%–64% top edge
  const botHalf = beamSpreadWidth * 0.5;
  const beamPoints = [
    `${originX + perpX * topHalf},${originY + perpY * topHalf}`,
    `${originX - perpX * topHalf},${originY - perpY * topHalf}`,
    `${endX - perpX * botHalf},${endY - perpY * botHalf}`,
    `${endX + perpX * botHalf},${endY + perpY * botHalf}`,
  ].join(" ");

  // Permanent hole: Countdown Billboard
  const bbX = isMobile ? sw * 0.5 : sw * 0.498;
  const bbY = isMobile ? sh * 0.294 : sh * 0.338;
  const bbRX = isMobile ? sw * 0.33 : sw * 0.17;
  const bbRY = isMobile ? sh * 0.075 : sh * 0.14;

  // Permanent hole: Dress Code Camera
  const camX = isMobile ? sw * 0.22 : sw * 0.18;
  const camY = isMobile ? sh * 0.77 : sh * 0.76;
  const camRX = isMobile ? sw * 0.14 : sw * 0.09;
  const camRY = isMobile ? sh * 0.13 : sh * 0.17;

  // Floating golden particles
  const particles = [
    { left: "18%", top: "25%", size: 3, dur: "7s", delay: "0s" },
    { left: "32%", top: "45%", size: 2, dur: "9s", delay: "1.2s" },
    { left: "48%", top: "18%", size: 4, dur: "6s", delay: "0.5s" },
    { left: "62%", top: "52%", size: 2.5, dur: "8s", delay: "2.1s" },
    { left: "78%", top: "30%", size: 3.5, dur: "7.5s", delay: "1.8s" },
    { left: "85%", top: "60%", size: 2, dur: "10s", delay: "0.3s" },
    { left: "22%", top: "68%", size: 3, dur: "8.5s", delay: "3s" },
  ];

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden animate-fadeIn"
      style={{ zIndex: 14 }}
    >
      {/* Dark cover with soft holes + overhead beam, all in one SVG */}
      <svg
        className="absolute inset-0 pointer-events-none"
        width="100%"
        height="100%"
        style={{ zIndex: 1 }}
      >
        <defs>
          {/* Soft hole gradient (black = hole in the mask) */}
          <radialGradient id={`${maskId}-hole`}>
            <stop offset="0" stopColor="#000" stopOpacity="1" />
            <stop offset="0.4" stopColor="#000" stopOpacity="1" />
            <stop offset="0.75" stopColor="#000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>

          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={sw} height={sh}>
            <rect x="0" y="0" width={sw} height={sh} fill="#fff" />
            {/* Moving torch */}
            <ellipse
              cx={currentPos.x}
              cy={currentPos.y}
              rx={torchRX}
              ry={torchRY}
              fill={`url(#${maskId}-hole)`}
            />
            {/* Countdown billboard */}
            <ellipse cx={bbX} cy={bbY} rx={bbRX} ry={bbRY} fill={`url(#${maskId}-hole)`} />
            {/* Dress code camera */}
            <ellipse cx={camX} cy={camY} rx={camRX} ry={camRY} fill={`url(#${maskId}-hole)`} />
          </mask>

          {/* Beam gradient along the beam direction */}
          <linearGradient
            id={`${maskId}-beam`}
            gradientUnits="userSpaceOnUse"
            x1={originX}
            y1={originY}
            x2={endX}
            y2={endY}
          >
            <stop offset="0" stopColor="rgb(255,232,165)" stopOpacity="0.24" />
            <stop offset="0.55" stopColor="rgb(255,210,115)" stopOpacity="0.11" />
            <stop offset="1" stopColor="rgb(255,200,100)" stopOpacity="0.02" />
          </linearGradient>

          {/* Blur for the beam, region fixed to the stage so nothing gets clipped to a box */}
          <filter
            id={`${maskId}-blur`}
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={sw}
            height={sh}
          >
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* Dark cover */}
        <rect
          x="0"
          y="0"
          width={sw}
          height={sh}
          fill="#000"
          fillOpacity="0.91"
          mask={`url(#${maskId})`}
        />

        {/* Overhead beam cone */}
        <polygon
          points={beamPoints}
          fill={`url(#${maskId}-beam)`}
          filter={`url(#${maskId}-blur)`}
        />
      </svg>

      {/* Light emitters — overflow-hidden so blur never paints outside the stage */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 2 }}>
        {/* Torch warm glow pool — sits at the landing spot */}
        <div
          className="absolute rounded-full pointer-events-none will-change-transform"
          style={{
            width: `${glowWidth}px`,
            height: `${glowHeight}px`,
            left: `${currentPos.x}px`,
            top: `${currentPos.y}px`,
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 240, 190, 0.38) 0%, rgba(255, 200, 100, 0.18) 40%, rgba(180, 110, 30, 0.06) 70%, transparent 85%)",
            filter: "blur(14px)",
            mixBlendMode: "screen",
            zIndex: 2,
          }}
        />

        {/* Torch inner specular core — bright hot spot */}
        <div
          className="absolute rounded-full pointer-events-none will-change-transform"
          style={{
            width: isHovering ? "120px" : "160px",
            height: isHovering ? "72px" : "100px",
            left: `${currentPos.x}px`,
            top: `${currentPos.y}px`,
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 255, 240, 0.60) 0%, rgba(255, 230, 160, 0.30) 45%, transparent 75%)",
            filter: "blur(5px)",
            mixBlendMode: "screen",
            zIndex: 2,
          }}
        />
      </div>

      {/* Floating golden dust particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="glitter-particle"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: p.dur,
            animationDelay: p.delay,
            zIndex: 3,
          }}
        />
      ))}
    </div>
  );
}