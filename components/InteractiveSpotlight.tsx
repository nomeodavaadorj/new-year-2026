"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, useId } from "react";

interface InteractiveSpotlightProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
}

// Tuning (units: 1/second). Higher = snappier.
const FOLLOW_RATE = 24; // responsive, silky cursor tracking
const IDLE_RATE = 3.5; // gentle drift back to center
const HOVER_BLEND_RATE = 9; // glow shrink/grow when you start/stop moving
const CANVAS_RES = 0.5; // cover resolution; holes are soft so 0.5 is invisible
const HOLE_SPRITE_SIZE = 256;

// Beam geometry in its own local space (pre-blurred once, then only transformed)
const BEAM_W = 484; // 440 * 1.1
const BEAM_LEN = 1000;
const BEAM_PAD = 40;
const BEAM_PIVOT_X = BEAM_PAD + BEAM_W / 2; // 282
const BEAM_PIVOT_Y = BEAM_PAD; // 40

export default function InteractiveSpotlight({ stageRef }: InteractiveSpotlightProps) {
  const [mounted, setMounted] = useState(false);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  const uid = useId().replace(/:/g, "");

  // Animation state lives in refs (no React re-render per frame)
  const target = useRef({ x: 0, y: 0 });
  const cur = useRef({ x: 0, y: 0 });
  const hover = useRef(0);
  const hoverTarget = useRef(0);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const idleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const returnToCenterRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // DOM refs mutated directly
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const staticCoverRef = useRef<HTMLCanvasElement | null>(null);
  const holeSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const stageRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);

  const setCenterPosition = useCallback(() => {
    const cached = stageRectRef.current;
    if (cached && cached.width > 0) {
      target.current = { x: cached.width / 2, y: Math.min(cached.height * 0.35, 230) };
    } else if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      target.current = { x: rect.width / 2, y: Math.min(rect.height * 0.35, 230) };
    } else if (typeof window !== "undefined") {
      target.current = { x: window.innerWidth / 2, y: 230 };
    }
  }, [stageRef]);

  // Write current animated values to the DOM / canvas
  const apply = useCallback(() => {
    const { w: sw, h: sh } = dimsRef.current;
    if (!sw || !sh) return;
    const { x, y } = cur.current;
    const hv = hover.current;

    const glowW = 440 - 80 * hv; // 440 -> 360
    const glowH = 280 - 60 * hv; // 280 -> 220

    // ---- Dark cover (canvas): copy pre-baked static cover, punch 1 moving torch hole ----
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const staticCover = staticCoverRef.current;
    const holeSprite = holeSpriteRef.current;
    if (canvas && ctx && staticCover && holeSprite) {
      const k = canvas.width / sw;
      const rx = glowW * 0.4 * k;
      const ry = glowH * 0.4 * k;

      ctx.globalCompositeOperation = "copy";
      ctx.drawImage(staticCover, 0, 0);

      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(holeSprite, x * k - rx, y * k - ry, rx * 2, ry * 2);
      ctx.globalCompositeOperation = "source-over";
    }

    // ---- Beam (transform only, pre-blurred) ----
    const beam = beamRef.current;
    if (beam) {
      const originX = sw * 0.5;
      const deltaX = x - originX;
      const deltaY = Math.max(y, 80);
      const beamLength = Math.hypot(deltaX, deltaY) || 1;
      const dirX = deltaX / beamLength;
      const dirY = deltaY / beamLength;
      const angle = (Math.atan2(-dirX, dirY) * 180) / Math.PI;
      const spread = glowW * (1.1 - 0.05 * hv);
      const sx = spread / BEAM_W;
      const sy = beamLength / BEAM_LEN;
      beam.style.transform = `translate3d(${originX - BEAM_PIVOT_X}px, ${-BEAM_PIVOT_Y}px, 0) rotate(${angle}deg) scale(${sx}, ${sy})`;
    }

    // ---- Glow + core ----
    if (glowRef.current) {
      glowRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${glowW / 440}, ${glowH / 280})`;
    }
    if (coreRef.current) {
      const s = 1 - 0.25 * hv;
      coreRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${s})`;
    }
  }, []);

  // Time-based smoothing loop. Sleeps when settled.
  const tick = useCallback(
    (now: number) => {
      const last = lastTimeRef.current;
      const dt = last == null ? 1 / 60 : Math.min((now - last) / 1000, 0.05);
      lastTimeRef.current = now;

      hover.current += (hoverTarget.current - hover.current) * (1 - Math.exp(-dt * HOVER_BLEND_RATE));
      const rate = hoverTarget.current ? FOLLOW_RATE : IDLE_RATE;
      const alpha = 1 - Math.exp(-dt * rate);

      cur.current.x += (target.current.x - cur.current.x) * alpha;
      cur.current.y += (target.current.y - cur.current.y) * alpha;

      const settled =
        Math.abs(target.current.x - cur.current.x) < 0.05 &&
        Math.abs(target.current.y - cur.current.y) < 0.05 &&
        Math.abs(hoverTarget.current - hover.current) < 0.002;

      if (settled) {
        cur.current.x = target.current.x;
        cur.current.y = target.current.y;
        hover.current = hoverTarget.current;
        apply();
        rafRef.current = null;
        lastTimeRef.current = null;
        return;
      }

      apply();
      rafRef.current = requestAnimationFrame(tick);
    },
    [apply]
  );

  const kick = useCallback(() => {
    if (rafRef.current == null) {
      lastTimeRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const returnToCenter = useCallback(() => {
    hoverTarget.current = 0;
    setCenterPosition();
    kick();
  }, [setCenterPosition, kick]);

  const scheduleReturnToCenter = useCallback(
    (delay = 2000) => {
      if (returnToCenterRef.current) clearTimeout(returnToCenterRef.current);
      returnToCenterRef.current = setTimeout(returnToCenter, delay);
    },
    [returnToCenter]
  );

  // Mount + stage size tracking
  useEffect(() => {
    const measure = () => {
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        stageRectRef.current = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        };
      }
      const w = stageRef.current?.clientWidth ?? window.innerWidth;
      const h = stageRef.current?.clientHeight ?? window.innerHeight;
      setDims((d) => (d.w === w && d.h === h ? d : { w, h }));
      setCenterPosition();
      kick();
    };

    measure();
    cur.current = { ...target.current };
    setMounted(true);

    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", measure, { passive: true });
    let ro: ResizeObserver | null = null;
    if (stageRef.current && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(stageRef.current);
    }
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
      ro?.disconnect();
    };
  }, [stageRef, setCenterPosition, kick]);

  // Size the canvas, pre-bake hole sprite & static cover once per resize
  useLayoutEffect(() => {
    if (!mounted || !dims.w) return;
    const c = canvasRef.current;
    if (c) {
      const cw = Math.max(1, Math.ceil(dims.w * CANVAS_RES));
      const ch = Math.max(1, Math.ceil(dims.h * CANVAS_RES));
      c.width = cw;
      c.height = ch;
      ctxRef.current = c.getContext("2d");

      // Build reusable unit hole sprite once
      if (!holeSpriteRef.current) {
        const hs = document.createElement("canvas");
        hs.width = HOLE_SPRITE_SIZE;
        hs.height = HOLE_SPRITE_SIZE;
        const hctx = hs.getContext("2d");
        if (hctx) {
          const r = HOLE_SPRITE_SIZE / 2;
          const g = hctx.createRadialGradient(r, r, 0, r, r, r);
          g.addColorStop(0, "rgba(0,0,0,1)");
          g.addColorStop(0.4, "rgba(0,0,0,1)");
          g.addColorStop(0.75, "rgba(0,0,0,0.5)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          hctx.fillStyle = g;
          hctx.fillRect(0, 0, HOLE_SPRITE_SIZE, HOLE_SPRITE_SIZE);
        }
        holeSpriteRef.current = hs;
      }

      // Pre-bake dark room + 4 static cutouts onto offscreen staticCoverRef
      const sc = staticCoverRef.current ?? document.createElement("canvas");
      sc.width = cw;
      sc.height = ch;
      const sctx = sc.getContext("2d");
      const hs = holeSpriteRef.current;
      if (sctx && hs) {
        const sw = dims.w;
        const sh = dims.h;
        const k = cw / sw;
        const isMobile = sw < 768;

        sctx.globalCompositeOperation = "source-over";
        sctx.clearRect(0, 0, cw, ch);
        sctx.fillStyle = "rgba(0,0,0,0.91)";
        sctx.fillRect(0, 0, cw, ch);

        sctx.globalCompositeOperation = "destination-out";
        const staticHole = (cx: number, cy: number, rx: number, ry: number) => {
          const rk = rx * k;
          const ryk = ry * k;
          sctx.drawImage(hs, cx * k - rk, cy * k - ryk, rk * 2, ryk * 2);
        };

        // Countdown billboard
        staticHole(
          isMobile ? sw * 0.5 : sw * 0.498,
          isMobile ? sh * 0.294 : sh * 0.338,
          isMobile ? sw * 0.33 : sw * 0.17,
          isMobile ? sh * 0.075 : sh * 0.14
        );
        // Dress code camera
        staticHole(
          isMobile ? sw * 0.22 : sw * 0.18,
          isMobile ? sh * 0.77 : sh * 0.76,
          isMobile ? sw * 0.14 : sw * 0.09,
          isMobile ? sh * 0.13 : sh * 0.17
        );
        // Oscar statue (Vote Now)
        staticHole(
          isMobile ? sw * 0.15 : sw * 0.225,
          isMobile ? sh * 0.555 : sh * 0.5,
          isMobile ? sw * 0.115 : sw * 0.068,
          isMobile ? sh * 0.14 : sh * 0.195
        );
        // Party Playlist (Gramophone & DJ Booth)
        staticHole(
          isMobile ? sw * 0.78 : sw * 0.905,
          isMobile ? sh * 0.885 : sh * 0.64,
          isMobile ? sw * 0.17 : sw * 0.092,
          isMobile ? sh * 0.085 : sh * 0.155
        );
        // VIP Pass (Invitation table / red carpet)
        staticHole(
          isMobile ? sw * 0.5 : sw * 0.625,
          isMobile ? sh * 0.835 : sh * 0.9,
          isMobile ? sw * 0.14 : sw * 0.078,
          isMobile ? sh * 0.085 : sh * 0.11
        );
        // Secret Santa (Clapperboard & wax-sealed envelope table)
        staticHole(
          isMobile ? sw * 0.83 : sw * 0.68,
          isMobile ? sh * 0.73 : sh * 0.64,
          isMobile ? sw * 0.14 : sw * 0.068,
          isMobile ? sh * 0.1 : sh * 0.105
        );
        // Party Agenda (Champagne Tower Cart)
        staticHole(
          isMobile ? sw * 0.86 : sw * 0.79,
          isMobile ? sh * 0.55 : sh * 0.52,
          isMobile ? sw * 0.13 : sw * 0.08,
          isMobile ? sh * 0.13 : sh * 0.16
        );
        sctx.globalCompositeOperation = "source-over";
      }
      staticCoverRef.current = sc;
    }
    apply();
  }, [mounted, dims, apply]);

  // Pointer / touch input
  useEffect(() => {
    if (!mounted) return;

    const updateFromClientCoords = (clientX: number, clientY: number) => {
      const rect =
        stageRectRef.current ??
        (stageRef.current ? stageRef.current.getBoundingClientRect() : null);
      if (!rect) return;
      const relativeX = clientX - rect.left;
      const relativeY = clientY - rect.top;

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
        hoverTarget.current = 1;
        target.current = {
          x: Math.max(20, Math.min(rect.width - 20, relativeX)),
          y: Math.max(20, Math.min(rect.height - 20, relativeY)),
        };
        kick();

        if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
        idleTimeoutRef.current = setTimeout(returnToCenter, 2800);
      }
    };

    const handlePointerMove = (e: PointerEvent) => updateFromClientCoords(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) updateFromClientCoords(e.touches[0].clientX, e.touches[0].clientY);
    };
    const handleMouseLeave = () => scheduleReturnToCenter(2000);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
      if (returnToCenterRef.current) clearTimeout(returnToCenterRef.current);
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [mounted, stageRef, kick, returnToCenter, scheduleReturnToCenter]);

  if (!mounted || !dims.w) return null;

  const particles = [
    { left: "18%", top: "25%", size: 3, dur: "7s", delay: "0s" },
    { left: "32%", top: "45%", size: 2, dur: "9s", delay: "1.2s" },
    { left: "48%", top: "18%", size: 4, dur: "6s", delay: "0.5s" },
    { left: "62%", top: "52%", size: 2.5, dur: "8s", delay: "2.1s" },
    { left: "78%", top: "30%", size: 3.5, dur: "7.5s", delay: "1.8s" },
    { left: "85%", top: "60%", size: 2, dur: "10s", delay: "0.3s" },
    { left: "22%", top: "68%", size: 3, dur: "8.5s", delay: "3s" },
  ];

  const topHalf = BEAM_W * 0.14;
  const cx = BEAM_W / 2;

  const isMobileView = dims.w < 768;
  const oscarTarget = {
    x: isMobileView ? dims.w * 0.15 : dims.w * 0.225,
    y: isMobileView ? dims.h * 0.555 : dims.h * 0.5,
    originX: isMobileView ? dims.w * 0.08 : dims.w * 0.14,
  };
  const playlistTarget = {
    x: isMobileView ? dims.w * 0.78 : dims.w * 0.905,
    y: isMobileView ? dims.h * 0.885 : dims.h * 0.64,
    originX: isMobileView ? dims.w * 0.88 : dims.w * 0.96,
  };
  const vipTarget = {
    x: isMobileView ? dims.w * 0.5 : dims.w * 0.625,
    y: isMobileView ? dims.h * 0.835 : dims.h * 0.9,
    originX: isMobileView ? dims.w * 0.5 : dims.w * 0.68,
  };
  const santaTarget = {
    x: isMobileView ? dims.w * 0.83 : dims.w * 0.68,
    y: isMobileView ? dims.h * 0.73 : dims.h * 0.64,
    originX: isMobileView ? dims.w * 0.9 : dims.w * 0.72,
  };
  const agendaTarget = {
    x: isMobileView ? dims.w * 0.86 : dims.w * 0.79,
    y: isMobileView ? dims.h * 0.55 : dims.h * 0.52,
    originX: isMobileView ? dims.w * 0.92 : dims.w * 0.84,
  };

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden animate-fadeIn"
      style={{ zIndex: 14 }}
    >
      {/* Dark cover: low-res canvas, scaled up by CSS (holes are soft so it's seamless) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ width: "100%", height: "100%", zIndex: 1, backfaceVisibility: "hidden" }}
      />

      {/* Fixed Theater Spotlights on Oscar Statue & Party Playlist (isolated static GPU layer) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ zIndex: 2, transform: "translate3d(0,0,0)", contain: "strict" }}
      >
        <svg
          width={dims.w}
          height={dims.h}
          viewBox={`0 0 ${dims.w} ${dims.h}`}
          className="absolute inset-0 pointer-events-none"
          style={{ mixBlendMode: "screen" }}
        >
          <defs>
            <linearGradient id={`${uid}-fixed-beam`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgb(255,236,180)" stopOpacity="0.28" />
              <stop offset="0.55" stopColor="rgb(255,212,120)" stopOpacity="0.14" />
              <stop offset="1" stopColor="rgb(255,200,100)" stopOpacity="0.02" />
            </linearGradient>
            <filter id={`${uid}-fixed-blur`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          {/* Spotlight shaft on Oscar Statue */}
          <polygon
            points={`${oscarTarget.originX - 24},0 ${oscarTarget.originX + 24},0 ${oscarTarget.x + (isMobileView ? 58 : 88)},${oscarTarget.y + (isMobileView ? 65 : 110)} ${oscarTarget.x - (isMobileView ? 58 : 88)},${oscarTarget.y + (isMobileView ? 65 : 110)}`}
            fill={`url(#${uid}-fixed-beam)`}
            filter={`url(#${uid}-fixed-blur)`}
          />
          {/* Spotlight shaft on Party Playlist */}
          <polygon
            points={`${playlistTarget.originX - 24},0 ${playlistTarget.originX + 24},0 ${playlistTarget.x + (isMobileView ? 68 : 105)},${playlistTarget.y + (isMobileView ? 45 : 95)} ${playlistTarget.x - (isMobileView ? 68 : 105)},${playlistTarget.y + (isMobileView ? 45 : 95)}`}
            fill={`url(#${uid}-fixed-beam)`}
            filter={`url(#${uid}-fixed-blur)`}
          />
          {/* Spotlight shaft on VIP Pass */}
          <polygon
            points={`${vipTarget.originX - 20},0 ${vipTarget.originX + 20},0 ${vipTarget.x + (isMobileView ? 54 : 85)},${vipTarget.y + (isMobileView ? 40 : 75)} ${vipTarget.x - (isMobileView ? 54 : 85)},${vipTarget.y + (isMobileView ? 40 : 75)}`}
            fill={`url(#${uid}-fixed-beam)`}
            filter={`url(#${uid}-fixed-blur)`}
          />
          {/* Spotlight shaft on Secret Santa */}
          <polygon
            points={`${santaTarget.originX - 20},0 ${santaTarget.originX + 20},0 ${santaTarget.x + (isMobileView ? 52 : 76)},${santaTarget.y + (isMobileView ? 42 : 72)} ${santaTarget.x - (isMobileView ? 52 : 76)},${santaTarget.y + (isMobileView ? 42 : 72)}`}
            fill={`url(#${uid}-fixed-beam)`}
            filter={`url(#${uid}-fixed-blur)`}
          />
          {/* Spotlight shaft on Party Agenda */}
          <polygon
            points={`${agendaTarget.originX - 20},0 ${agendaTarget.originX + 20},0 ${agendaTarget.x + (isMobileView ? 52 : 84)},${agendaTarget.y + (isMobileView ? 55 : 95)} ${agendaTarget.x - (isMobileView ? 52 : 84)},${agendaTarget.y + (isMobileView ? 55 : 95)}`}
            fill={`url(#${uid}-fixed-beam)`}
            filter={`url(#${uid}-fixed-blur)`}
          />
        </svg>

        {/* Warm floor/object spotlight pool on Oscar Statue */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${oscarTarget.x}px`,
            top: `${oscarTarget.y}px`,
            width: isMobileView ? "140px" : "220px",
            height: isMobileView ? "170px" : "280px",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 236, 175, 0.28) 0%, rgba(255, 200, 100, 0.12) 48%, transparent 78%)",
            filter: "blur(14px)",
            mixBlendMode: "screen",
          }}
        />

        {/* Warm floor/object spotlight pool on Party Playlist */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${playlistTarget.x}px`,
            top: `${playlistTarget.y}px`,
            width: isMobileView ? "160px" : "260px",
            height: isMobileView ? "110px" : "220px",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 236, 175, 0.26) 0%, rgba(255, 200, 100, 0.12) 48%, transparent 78%)",
            filter: "blur(14px)",
            mixBlendMode: "screen",
          }}
        />

        {/* Warm floor/object spotlight pool on VIP Pass */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${vipTarget.x}px`,
            top: `${vipTarget.y}px`,
            width: isMobileView ? "140px" : "210px",
            height: isMobileView ? "100px" : "150px",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 236, 175, 0.24) 0%, rgba(255, 200, 100, 0.11) 48%, transparent 78%)",
            filter: "blur(14px)",
            mixBlendMode: "screen",
          }}
        />

        {/* Warm floor/object spotlight pool on Secret Santa */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${santaTarget.x}px`,
            top: `${santaTarget.y}px`,
            width: isMobileView ? "140px" : "190px",
            height: isMobileView ? "110px" : "160px",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 236, 175, 0.26) 0%, rgba(255, 200, 100, 0.12) 48%, transparent 78%)",
            filter: "blur(14px)",
            mixBlendMode: "screen",
          }}
        />

        {/* Warm floor/object spotlight pool on Party Agenda */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${agendaTarget.x}px`,
            top: `${agendaTarget.y}px`,
            width: isMobileView ? "140px" : "220px",
            height: isMobileView ? "140px" : "240px",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 236, 175, 0.26) 0%, rgba(255, 200, 100, 0.12) 48%, transparent 78%)",
            filter: "blur(14px)",
            mixBlendMode: "screen",
          }}
        />
      </div>

      {/* Light emitters */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 2 }}>
        {/* Overhead beam: blurred once, only its transform changes */}
        <div
          ref={beamRef}
          className="absolute pointer-events-none will-change-transform"
          style={{
            left: 0,
            top: 0,
            width: BEAM_W + BEAM_PAD * 2,
            height: BEAM_LEN + BEAM_PAD * 2,
            transformOrigin: `${BEAM_PIVOT_X}px ${BEAM_PIVOT_Y}px`,
            backfaceVisibility: "hidden",
            zIndex: 1,
          }}
        >
          <svg
            width={BEAM_W + BEAM_PAD * 2}
            height={BEAM_LEN + BEAM_PAD * 2}
            viewBox={`${-BEAM_PAD} ${-BEAM_PAD} ${BEAM_W + BEAM_PAD * 2} ${BEAM_LEN + BEAM_PAD * 2}`}
            style={{ overflow: "visible" }}
          >
            <defs>
              <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgb(255,232,165)" stopOpacity="0.24" />
                <stop offset="0.55" stopColor="rgb(255,210,115)" stopOpacity="0.11" />
                <stop offset="1" stopColor="rgb(255,200,100)" stopOpacity="0.02" />
              </linearGradient>
              <filter
                id={`${uid}-blur`}
                filterUnits="userSpaceOnUse"
                x={-BEAM_PAD}
                y={-BEAM_PAD}
                width={BEAM_W + BEAM_PAD * 2}
                height={BEAM_LEN + BEAM_PAD * 2}
              >
                <feGaussianBlur stdDeviation="10" />
              </filter>
            </defs>
            <polygon
              points={`${cx - topHalf},0 ${cx + topHalf},0 ${BEAM_W},${BEAM_LEN} 0,${BEAM_LEN}`}
              fill={`url(#${uid}-beam)`}
              filter={`url(#${uid}-blur)`}
            />
          </svg>
        </div>

        {/* Torch warm glow pool */}
        <div
          ref={glowRef}
          className="absolute rounded-full pointer-events-none will-change-transform"
          style={{
            width: "440px",
            height: "280px",
            left: 0,
            top: 0,
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 240, 190, 0.38) 0%, rgba(255, 200, 100, 0.18) 40%, rgba(180, 110, 30, 0.06) 70%, transparent 85%)",
            filter: "blur(14px)",
            mixBlendMode: "screen",
            backfaceVisibility: "hidden",
            zIndex: 2,
          }}
        />

        {/* Torch inner specular core */}
        <div
          ref={coreRef}
          className="absolute rounded-full pointer-events-none will-change-transform"
          style={{
            width: "160px",
            height: "100px",
            left: 0,
            top: 0,
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255, 255, 240, 0.60) 0%, rgba(255, 230, 160, 0.30) 45%, transparent 75%)",
            filter: "blur(5px)",
            mixBlendMode: "screen",
            backfaceVisibility: "hidden",
            zIndex: 2,
          }}
        />
      </div>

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