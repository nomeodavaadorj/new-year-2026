export type ShareStoryResult = {
  mode: "shared" | "needs_gesture" | "downloaded" | "cancelled";
};

export interface GeneratedStoryMedia {
  file: File;
  blob: Blob;
  isAnimated: boolean;
}

const STORY_WIDTH = 720;
const STORY_HEIGHT = 1280;

const HAND_CUFF_PATH = "M16 45 L48 45 L45 36 L19 36 Z";
const HAND_FLUFF_PATH =
  "M15 36 C13 33, 17 30, 21 32 C25 29, 31 30, 33 32 C37 29, 43 30, 45 32 C49 30, 51 34, 48 37 C46 40, 17 40, 15 36 Z";
const HAND_PALM_PATH =
  "M21 31 C14 28, 7 23, 5 18 C4 15, 9 13, 12 16 C15 19, 18 20, 19 20 C17 14, 15 7, 19 5 C22 4, 24 10, 25 16 C26 9, 28 3, 32 3 C35 4, 35 11, 34 17 C37 10, 41 6, 44 8 C47 10, 44 17, 41 21 C45 17, 50 15, 52 18 C54 21, 47 28, 41 31 Z";
const HAND_CREASE_PATH = "M23 26 Q32 22 40 26";
const HAND_HIGHLIGHT_PATH = "M20 22 Q24 19 28 21";

function waitForFonts(timeoutMs = 1200): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) {
    return Promise.resolve();
  }
  return Promise.race([
    document.fonts.ready.then(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCurvedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  baselineY: number,
  radius: number
) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const chars = text.split("");
  const widths = chars.map((c) => ctx.measureText(c).width + 1.8);
  const totalWidth = widths.reduce((sum, w) => sum + w, 0);
  const totalAngle = totalWidth / radius;
  let angle = -totalAngle / 2;

  for (let i = 0; i < chars.length; i++) {
    const charAngle = widths[i] / radius;
    const midAngle = angle + charAngle / 2;
    ctx.save();
    ctx.translate(
      centerX + Math.sin(midAngle) * radius,
      baselineY - Math.cos(midAngle) * radius
    );
    ctx.rotate(midAngle);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
    angle += charAngle;
  }
  ctx.restore();
}

function renderFallbackOrnament(
  ctx: CanvasRenderingContext2D,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  const cx = boxX + boxW * 0.495;
  const cy = boxY + boxH * 0.72;
  const rx = boxW * 0.44;

  ctx.save();
  const grad = ctx.createRadialGradient(
    cx - rx * 0.25,
    cy - rx * 0.25,
    rx * 0.1,
    cx,
    cy,
    rx
  );
  grad.addColorStop(0, "#fff2f6");
  grad.addColorStop(0.55, "#f9cad8");
  grad.addColorStop(1, "#e692ab");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#b31325";
  ctx.stroke();
  ctx.restore();
}

function renderStaticStoryBase(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  ornamentImg: HTMLImageElement | null
) {
  const s = width / 1080;

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#fffdfb");
  bg.addColorStop(0.55, "#fdf3f3");
  bg.addColorStop(1, "#f7e3e7");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const glowTop = ctx.createRadialGradient(
    width * 0.5,
    height * 0.22,
    20,
    width * 0.5,
    height * 0.22,
    420
  );
  glowTop.addColorStop(0, "rgba(255, 224, 130, 0.28)");
  glowTop.addColorStop(1, "rgba(255, 224, 130, 0)");
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, width, height);

  const glowBottom = ctx.createRadialGradient(
    width * 0.5,
    height * 0.8,
    20,
    width * 0.5,
    height * 0.8,
    440
  );
  glowBottom.addColorStop(0, "rgba(179, 19, 37, 0.14)");
  glowBottom.addColorStop(1, "rgba(179, 19, 37, 0)");
  ctx.fillStyle = glowBottom;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(179, 19, 37, 0.065)";
  const step = Math.round(44 * s);
  for (let y = 28; y < height; y += step) {
    for (let x = y / step % 2 === 0 ? 15 : 30; x < width; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  ctx.strokeStyle = "rgba(179, 19, 37, 0.25)";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 28, 34, width - 56, height - 68, 32);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  const pillW = 300;
  const pillH = 38;
  const pillY = 78;
  ctx.fillStyle = "#000000";
  drawRoundedRect(ctx, width / 2 - pillW / 2 + 4, pillY + 4, pillW, pillH, 19);
  ctx.fill();
  ctx.fillStyle = "#FFF176";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, width / 2 - pillW / 2, pillY, pillW, pillH, 19);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#111111";
  ctx.font = "800 15px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    "✦  VIP PASS  •  NUIT ROUGE 2026  ✦",
    width / 2,
    pillY + pillH / 2 + 1
  );
  ctx.restore();

  const aspect =
    ornamentImg && ornamentImg.naturalWidth > 0 && ornamentImg.naturalHeight > 0
      ? ornamentImg.naturalWidth / ornamentImg.naturalHeight
      : 332 / 590;
  const maxArtHeight = 845;
  const targetW = Math.min(485, maxArtHeight * aspect);
  const targetH = targetW / aspect;
  const artX = (width - targetW) / 2;
  const artY = 128;

  if (ornamentImg && ornamentImg.complete && ornamentImg.naturalWidth > 0) {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.22)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(ornamentImg, artX, artY, targetW, targetH);
    ctx.restore();
  } else {
    renderFallbackOrnament(ctx, artX, artY, targetW, targetH);
  }

  const ovLeft = artX + targetW * 0.075;
  const ovRight = artX + targetW * (1 - 0.085);
  const ovTop = artY + targetH * 0.45;
  const ovBottom = artY + targetH * (1 - 0.055);
  const ovCenterX = (ovLeft + ovRight) / 2;
  const ovCenterY = (ovTop + ovBottom) / 2;
  const os = targetW / 820;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#B31325";
  ctx.font = `800 ${Math.round(34 * os)}px 'Cinzel', 'Playfair Display', Georgia, serif`;
  drawCurvedText(
    ctx,
    "YOU'RE INVITED!",
    ovCenterX,
    ovCenterY + 75 * os,
    365 * os
  );

  ctx.save();
  ctx.shadowColor = "rgba(255, 255, 255, 0.85)";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = "#5F7D18";
  ctx.font = `italic 700 ${Math.round(110 * os)}px 'Great Vibes', 'Playfair Display', Georgia, cursive`;
  ctx.fillText("Nuit Rouge", ovCenterX, ovCenterY - 120 * os);
  ctx.restore();

  ctx.fillStyle = "#B31325";
  ctx.font = `800 ${Math.round(36 * os)}px 'Cinzel', 'Playfair Display', Georgia, serif`;
  ctx.fillText("NEW YEAR PARTY", ovCenterX, ovCenterY - 40 * os);

  ctx.fillStyle = "#1D3520";
  ctx.font = `800 ${Math.round(24 * os)}px system-ui, -apple-system, sans-serif`;
  ctx.fillText("MONDAY, 28 DECEMBER 2026", ovCenterX, ovCenterY + 24 * os);

  ctx.fillStyle = "#B31325";
  ctx.font = `900 ${Math.round(31 * os)}px system-ui, -apple-system, sans-serif`;
  ctx.fillText("5:00 PM", ovCenterX, ovCenterY + 66 * os);

  const locText = "📍  MAISON ROUGE, REGIS TOWER, 120";
  ctx.font = `800 ${Math.round(20 * os)}px system-ui, -apple-system, sans-serif`;
  const locW = ctx.measureText(locText).width + 36 * os;
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  drawRoundedRect(
    ctx,
    ovCenterX - locW / 2,
    ovCenterY + 95 * os,
    locW,
    42 * os,
    21 * os
  );
  ctx.fill();
  ctx.fillStyle = "#1D3520";
  ctx.fillText(locText, ovCenterX, ovCenterY + 117 * os);

  ctx.strokeStyle = "#5F7D18";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ovCenterX - 88 * os, ovCenterY + 162 * os);
  ctx.bezierCurveTo(
    ovCenterX - 66 * os,
    ovCenterY + 153 * os,
    ovCenterX - 52 * os,
    ovCenterY + 172 * os,
    ovCenterX - 28 * os,
    ovCenterY + 162 * os
  );
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ovCenterX + 28 * os, ovCenterY + 162 * os);
  ctx.bezierCurveTo(
    ovCenterX + 52 * os,
    ovCenterY + 172 * os,
    ovCenterX + 66 * os,
    ovCenterY + 153 * os,
    ovCenterX + 88 * os,
    ovCenterY + 162 * os
  );
  ctx.stroke();
  ctx.fillStyle = "#C41E3A";
  ctx.font = `700 ${Math.round(26 * os)}px system-ui, sans-serif`;
  ctx.fillText("♥", ovCenterX, ovCenterY + 163 * os);

  ctx.fillStyle = "#B31325";
  ctx.font = `italic 700 ${Math.round(52 * os)}px 'Great Vibes', 'Playfair Display', Georgia, cursive`;
  ctx.fillText("Let's have a blast!", ovCenterX, ovCenterY + 212 * os);

  const ctaW = 440 * os;
  const ctaH = 44 * os;
  const ctaY = ovCenterY + 252 * os;
  ctx.fillStyle = "#1D3520";
  drawRoundedRect(ctx, ovCenterX - ctaW / 2 + 4, ctaY + 4, ctaW, ctaH, ctaH / 2);
  ctx.fill();
  ctx.fillStyle = "#B31325";
  ctx.strokeStyle = "#1D3520";
  ctx.lineWidth = 2.4;
  drawRoundedRect(ctx, ovCenterX - ctaW / 2, ctaY, ctaW, ctaH, ctaH / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFFDF7";
  ctx.font = `800 ${Math.round(18 * os)}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(
    "CAN'T WAIT TO SEE YOU THERE! 🎉",
    ovCenterX,
    ctaY + ctaH / 2 + 1
  );

  ctx.restore();
}

function drawMonsterHand(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  dy: number,
  rotDeg: number,
  flipped: boolean
) {
  ctx.save();
  ctx.translate(cx, cy + dy);
  if (flipped) ctx.scale(-1, 1);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.translate(-32, -23);

  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const cuff = new Path2D(HAND_CUFF_PATH);
  ctx.fillStyle = "#B31325";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2.6;
  ctx.fill(cuff);
  ctx.stroke(cuff);

  const fluff = new Path2D(HAND_FLUFF_PATH);
  ctx.fillStyle = "#FFFDF7";
  ctx.lineWidth = 2.4;
  ctx.fill(fluff);
  ctx.stroke(fluff);

  const palm = new Path2D(HAND_PALM_PATH);
  ctx.fillStyle = "#8CB835";
  ctx.lineWidth = 2.5;
  ctx.fill(palm);
  ctx.stroke(palm);

  const crease = new Path2D(HAND_CREASE_PATH);
  ctx.strokeStyle = "#4F6B17";
  ctx.lineWidth = 2.1;
  ctx.stroke(crease);

  const highlight = new Path2D(HAND_HIGHLIGHT_PATH);
  ctx.strokeStyle = "rgba(206, 227, 104, 0.8)";
  ctx.lineWidth = 2;
  ctx.stroke(highlight);

  ctx.restore();
}

function drawSlamDigit(
  ctx: CanvasRenderingContext2D,
  digit: string,
  x: number,
  y: number,
  fillColor: string,
  leftShadowColor: string,
  rightShadowColor: string,
  dy: number,
  rotDeg: number,
  scaleX: number,
  scaleY: number
) {
  ctx.save();
  ctx.translate(x, y + dy);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.scale(scaleX, scaleY);
  ctx.font = "900 92px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = leftShadowColor;
  ctx.fillText(digit, -3, 1);
  ctx.fillStyle = rightShadowColor;
  ctx.fillText(digit, 3, -1);
  ctx.fillStyle = "#000000";
  ctx.fillText(digit, 2, 2);

  ctx.fillStyle = fillColor;
  ctx.fillText(digit, 0, 0);
  ctx.restore();
}

function drawStaticSixSevenMeme(
  ctx: CanvasRenderingContext2D,
  width: number,
  turbo: boolean
) {
  const leftCenterX = 186;
  const rightCenterX = 534;
  const baseTextY = 1072;

  // Center arrow: 2026 -> 2027
  ctx.save();
  ctx.translate(width / 2, baseTextY);
  ctx.fillStyle = "#000000";
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("→", 2, 2);
  ctx.fillStyle = "#B31325";
  ctx.fillText("→", 0, 0);
  ctx.restore();

  // LEFT: 2026 + "6" + hand
  ctx.save();
  ctx.translate(leftCenterX, 1004);
  ctx.rotate((-6 * Math.PI) / 180);
  ctx.fillStyle = "#000000";
  drawRoundedRect(ctx, -56 + 3, -14 + 3, 112, 28, 14);
  ctx.fill();
  ctx.fillStyle = "#C6FF00";
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, -56, -14, 112, 28, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#000000";
  ctx.font = "900 12px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(turbo ? "SIX-SEVEN ⚡" : "BYE BYE", 0, 1);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#163020";
  ctx.font = "900 38px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("202", leftCenterX + 8, baseTextY + 26);
  ctx.restore();

  drawSlamDigit(
    ctx,
    "6",
    leftCenterX + 42,
    baseTextY + 2,
    "#C41E3A",
    "#00E5FF",
    "#FFF176",
    -6,
    -8,
    1.04,
    1.06
  );

  ctx.save();
  ctx.fillStyle = "#00E5FF";
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("▲", leftCenterX, 1114);
  ctx.restore();
  drawMonsterHand(ctx, leftCenterX, 1152, 1.5, -4, -6, false);

  // RIGHT: 2027 + "7" + hand
  ctx.save();
  ctx.translate(rightCenterX, 1004);
  ctx.rotate((6 * Math.PI) / 180);
  ctx.fillStyle = "#000000";
  drawRoundedRect(ctx, -64 + 3, -14 + 3, 128, 28, 14);
  ctx.fill();
  ctx.fillStyle = "#FFF176";
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, -64, -14, 128, 28, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#8B0000";
  ctx.font = "900 12px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(turbo ? "6-7!! 🔥" : "IT'S COMING", 0, 1);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#163020";
  ctx.font = "900 38px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("202", rightCenterX + 8, baseTextY + 26);
  ctx.restore();

  drawSlamDigit(
    ctx,
    "7",
    rightCenterX + 42,
    baseTextY + 2,
    "#2E7D32",
    "#00E5FF",
    "#D500F9",
    6,
    8,
    1.04,
    0.96
  );

  ctx.save();
  ctx.fillStyle = "#C6FF00";
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("▲", rightCenterX, 1114);
  ctx.restore();
  drawMonsterHand(ctx, rightCenterX, 1152, 1.5, 4, 6, true);

  // Corner confetti dots
  const confetti = [
    { x: 76, y: 185, color: "#D4AF37", r: 6.5 },
    { x: 642, y: 205, color: "#C41E3A", r: 7 },
    { x: 64, y: 495, color: "#5F7D18", r: 6 },
    { x: 656, y: 535, color: "#FF6B9D", r: 6.5 },
    { x: 78, y: 840, color: "#00E5FF", r: 6 },
    { x: 642, y: 870, color: "#D4AF37", r: 7 },
  ];
  for (const dot of confetti) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = dot.color;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export async function generateVipStoryMedia(
  ornamentImg: HTMLImageElement | null,
  options?: {
    turbo?: boolean;
    onProgress?: (pct: number) => void;
  }
): Promise<GeneratedStoryMedia> {
  await waitForFonts();

  const turbo = Boolean(options?.turbo);
  const onProgress = options?.onProgress;

  const canvas = document.createElement("canvas");
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize story canvas context");
  }

  renderStaticStoryBase(ctx, STORY_WIDTH, STORY_HEIGHT, ornamentImg);
  drawStaticSixSevenMeme(ctx, STORY_WIDTH, turbo);
  onProgress?.(100);

  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas PNG export failed"))),
      "image/png",
      0.96
    );
  });

  return {
    file: new File([pngBlob], "nuit-rouge-vip-story.png", { type: "image/png" }),
    blob: pngBlob,
    isAnimated: false,
  };
}

export function isMobileTouchDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareOrDownloadVipFile(
  file: File
): Promise<ShareStoryResult> {
  if (
    isMobileTouchDevice() &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    (!navigator.canShare || navigator.canShare({ files: [file] }))
  ) {
    try {
      await navigator.share({
        files: [file],
        title: "Nuit Rouge — New Year Party 2026",
        text: "You're invited! Nuit Rouge New Year Party • Dec 28, 2026",
      });
      return { mode: "shared" };
    } catch (err) {
      if (err instanceof DOMException) {
        if (err.name === "AbortError") return { mode: "cancelled" };
        if (err.name === "NotAllowedError") return { mode: "needs_gesture" };
      }
    }
  }

  triggerFileDownload(file, file.name);
  return { mode: "downloaded" };
}

export function openInstagramStoryCamera() {
  if (typeof window === "undefined") return;
  window.location.href = "instagram://story-camera";
}

export async function shareVipStoryImage(
  ornamentImg: HTMLImageElement | null,
  options?: {
    turbo?: boolean;
    onProgress?: (pct: number) => void;
  }
): Promise<ShareStoryResult> {
  const { file } = await generateVipStoryMedia(ornamentImg, options);
  return shareOrDownloadVipFile(file);
}