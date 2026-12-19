"use client";

import { useEffect, useRef, useState } from "react";
import {
  WORDMARK_LAYOUT,
  MARK_LAYOUT,
  CELL_WIDTH,
  CELL_HEIGHT,
  ROW_STEP,
  isAccentCell,
} from "@/lib/binaryLogo";

function parseHexColor(hex) {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixRgb(a, b, t, alpha = 1) {
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * clamped);
  const g = Math.round(a[1] + (b[1] - a[1]) * clamped);
  const bl = Math.round(a[2] + (b[2] - a[2]) * clamped);
  return `rgba(${r}, ${g}, ${bl}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

// Deterministic pseudo-random helper in [0, 1)
function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function easeOutBounce(t) {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) {
    return n1 * t * t;
  } else if (t < 2 / d1) {
    const u = t - 1.5 / d1;
    return n1 * u * u + 0.75;
  } else if (t < 2.5 / d1) {
    const u = t - 2.25 / d1;
    return n1 * u * u + 0.9375;
  } else {
    const u = t - 2.625 / d1;
    return n1 * u * u + 0.984375;
  }
}

function drawBitCanvas(ctx, x, y, bit, strokeColor, strokeWidth = 1.85) {
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (bit === "0") {
    ctx.beginPath();
    ctx.roundRect(x + 1.6, y + 1.2, 6.8, 9.6, 3.4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x + 2.9, y + 3.1);
    ctx.lineTo(x + 5.1, y + 1.3);
    ctx.lineTo(x + 5.1, y + 10.6);
    ctx.moveTo(x + 2.8, y + 10.6);
    ctx.lineTo(x + 7.4, y + 10.6);
    ctx.stroke();
  }
}

function StaticBinarySvg({
  layout,
  variant,
  color,
  accentColor,
  className,
  ariaLabel,
}) {
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className={className}
      role="img"
      aria-label={ariaLabel}
      fill="none"
    >
      <title>{ariaLabel}</title>
      <g>
        {layout.cells.map((cell) => {
          const stroke = isAccentCell(cell, variant) ? accentColor : color;
          if (cell.bit === "0") {
            return (
              <rect
                key={cell.index}
                x={cell.x + 1.6}
                y={cell.y + 1.2}
                width={6.8}
                height={9.6}
                rx={3.4}
                stroke={stroke}
                strokeWidth={variant === "mark" ? 2.5 : 1.85}
              />
            );
          }
          return (
            <path
              key={cell.index}
              d={`M ${cell.x + 2.9} ${cell.y + 3.1} L ${cell.x + 5.1} ${cell.y + 1.3} L ${cell.x + 5.1} ${cell.y + 10.6} M ${cell.x + 2.8} ${cell.y + 10.6} L ${cell.x + 7.4} ${cell.y + 10.6}`}
              stroke={stroke}
              strokeWidth={variant === "mark" ? 2.5 : 1.85}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Kritz Bitz Binary Logo Component
 *
 * Modes:
 *  - "wave"    : Default. Continuous fluid wave across the 0s and 1s + pointer ripple & click pulse.
 *  - "fly-in"  : Bits stream in rapidly from the left and right edges, locking into the wordmark.
 *  - "matrix"  : Column-by-column digital rain cascading from above and condensing into the logo.
 *  - "explode" : Radial burst scattering bits outward before magnetically reassembling.
 *  - "bounce"  : Bits drop and bounce into place one by one from left to right.
 *  - "loading" : Rhythmic fluid wave loop ideal for loading states & transitions.
 *  - "static"  : Crisp zero-overhead inline SVG (also used when prefers-reduced-motion is set).
 */
export default function BinaryLogo({
  variant = "wordmark",
  mode = "wave",
  color = "#f8fafc",
  accentColor = "#34d399",
  amplitude,
  speed = 1,
  interactive = true,
  replayOnHover = false,
  replayKey = 0,
  className = "w-full h-auto",
  ariaLabel = "kritzbitz",
}) {
  const layout = variant === "mark" ? MARK_LAYOUT : WORDMARK_LAYOUT;
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const pointerRef = useRef({ active: false, x: -9999, y: -9999 });
  const pulseRef = useRef({ active: false, x: 0, y: 0, startTime: 0 });
  const explodeOriginRef = useRef({
    x: layout.width / 2,
    y: layout.height / 2,
  });
  const animStartRef = useRef(null);
  const lastHoverTriggerRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reset animation timeline when mode or replayKey changes
  useEffect(() => {
    animStartRef.current = null;
    explodeOriginRef.current = {
      x: layout.width / 2,
      y: layout.height / 2,
    };
    if (mode === "wave" && replayKey > 0) {
      pulseRef.current = {
        active: true,
        x: 0,
        y: layout.height / 2,
        startTime: performance.now(),
      };
    }
  }, [mode, replayKey, layout.width, layout.height]);

  const effectiveMode = prefersReducedMotion ? "static" : mode;
  // Generous canvas bleed so flying, raining, and big explosions never clip harshly
  const bleedX = variant === "mark" ? 110 : 340;
  const bleedY = variant === "mark" ? 95 : 230;
  const logicalWidth = layout.width + bleedX * 2;
  const logicalHeight = layout.height + bleedY * 2;

  useEffect(() => {
    if (effectiveMode === "static") return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseRgb = parseHexColor(color);
    const accentRgb = parseHexColor(accentColor);
    const brightTipRgb = [220, 252, 231]; // soft emerald-white for matrix heads
    const waveAmp =
      amplitude ?? (effectiveMode === "loading" ? 8.5 : 4.5);

    // Precompute deterministic per-column metadata for Matrix rain
    const activeCols = Array.from(new Set(layout.cells.map((c) => c.col)));
    const colMeta = new Map();
    activeCols.forEach((col) => {
      const r1 = hash01(col * 3.17 + 1.1);
      const r2 = hash01(col * 7.31 + 2.9);
      colMeta.set(col, {
        delay: r1 * 0.85,
        speed: 230 + r2 * 130,
        seed: Math.floor(r1 * 1000),
      });
    });

    // Order cells left-to-right, bottom-to-top within each column for sequential bounce
    const bounceOrderMap = new Map();
    [...layout.cells]
      .sort((a, b) => (a.col !== b.col ? a.col - b.col : b.row - a.row))
      .forEach((cell, orderIdx) => {
        bounceOrderMap.set(cell.index, orderIdx);
      });

    // Precompute deterministic per-cell animation parameters
    const cellParams = layout.cells.map((cell) => {
      const r1 = hash01(cell.index * 1.93 + 0.7);
      const r2 = hash01(cell.index * 5.41 + 3.2);
      const r3 = hash01(cell.index * 9.17 + 6.4);

      // Fly-in: interleaved streams from left & right edges
      const fromLeft = (cell.index + cell.row) % 2 === 0;
      const startOffsetX = fromLeft
        ? -(cell.x + bleedX + 35 + r1 * 130)
        : layout.width - cell.x + bleedX + 35 + r1 * 130;
      const arcOffsetY = (r2 - 0.5) * 95;
      const flyDelay = r3 * 0.45 + (fromLeft ? cell.normX : 1 - cell.normX) * 0.22;
      const flyDuration = 0.78 + r1 * 0.28;

      // Explode: high-energy radial scatter + magnetic curve parameters
      const angleJitter = (r1 - 0.5) * 0.95;
      const blastDist = 175 + r2 * 210;
      const gravityDrop = (r3 - 0.42) * 55;
      const magCurl = (r1 - 0.5) * 95;
      const magStagger = r2 * 0.14;

      // Bounce: one-by-one sequential drop from above
      const bounceOrder = bounceOrderMap.get(cell.index) ?? cell.index;
      const bounceDelay = bounceOrder * 0.015;
      const bounceDropY = -(82 + r1 * 24);
      const bounceDuration = 0.54;

      return {
        startOffsetX,
        arcOffsetY,
        flyDelay,
        flyDuration,
        angleJitter,
        blastDist,
        gravityDrop,
        magCurl,
        magStagger,
        bounceDelay,
        bounceDropY,
        bounceDuration,
        r1,
        r2,
      };
    });

    // Per-cell spring state for liquid motion
    const states = layout.cells.map(() => ({
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      glow: 0,
    }));

    let rafId = 0;
    let displayWidth = 0;
    let displayHeight = 0;
    let canvasCssWidth = 0;
    let canvasCssHeight = 0;
    let dpr = 1;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      displayWidth = rect.width;
      displayHeight = (rect.width / layout.width) * layout.height;
      const scale = displayWidth / layout.width;

      canvasCssWidth = displayWidth + bleedX * 2 * scale;
      canvasCssHeight = displayHeight + bleedY * 2 * scale;

      canvas.width = Math.round(canvasCssWidth * dpr);
      canvas.height = Math.round(canvasCssHeight * dpr);
      canvas.style.width = `${canvasCssWidth}px`;
      canvas.style.height = `${canvasCssHeight}px`;
      canvas.style.left = `${-bleedX * scale}px`;
      canvas.style.top = `${-bleedY * scale}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const render = (now) => {
      if (animStartRef.current === null) {
        animStartRef.current = now;
      }
      const elapsed = (now - animStartRef.current) / 1000;
      const t = (now / 1000) * speed;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasCssWidth, canvasCssHeight);

      const scale = displayWidth / layout.width;
      ctx.scale(scale, scale);

      const ptr = pointerRef.current;
      const pulse = pulseRef.current;
      const pulseAge = pulse.active ? (now - pulse.startTime) / 1000 : 99;
      if (pulseAge > 1.6) {
        pulse.active = false;
      }

      // Matrix rain falling head streaks (drawn behind/alongside settling logo cells)
      if (effectiveMode === "matrix") {
        const rainStartY = -bleedY + 10;
        const rainEndY = layout.height + bleedY - 12;

        activeCols.forEach((col) => {
          const meta = colMeta.get(col);
          const colElapsed = elapsed - meta.delay;
          if (colElapsed <= 0) return;

          const headY = rainStartY + colElapsed * meta.speed;
          if (headY - ROW_STEP * 6 > rainEndY) return;

          const x = bleedX + col * 12;
          const trailCount = 5;

          for (let step = 0; step < trailCount; step++) {
            const dropY = headY - step * ROW_STEP;
            if (dropY < rainStartY || dropY > rainEndY) continue;

            const fade = Math.pow(1 - step / trailCount, 1.6);
            const dropBit =
              (Math.floor(now / 65) + meta.seed + step) % 2 === 0 ? "0" : "1";
            const dropColor =
              step === 0
                ? mixRgb(accentRgb, brightTipRgb, 0.75, 0.95)
                : mixRgb(accentRgb, baseRgb, 0.1, fade * 0.55);

            drawBitCanvas(ctx, x, bleedY + dropY, dropBit, dropColor, 1.75);
          }
        });
      }

      const explodeOrigin = explodeOriginRef.current;

      // Subtle shockwave ring + magnetic core pulse for explode mode
      if (effectiveMode === "explode") {
        const chargeEnd = 0.09;
        const burstEnd = 0.56;
        const reassembleEnd = 1.12;
        const ox = bleedX + explodeOrigin.x;
        const oy = bleedY + explodeOrigin.y;

        if (elapsed >= chargeEnd && elapsed < burstEnd + 0.12) {
          const sp = Math.min(1, (elapsed - chargeEnd) / 0.46);
          const ringR = 14 + easeOutQuart(sp) * 310;
          const ringAlpha = Math.pow(1 - sp, 2) * 0.42;
          ctx.beginPath();
          ctx.arc(ox, oy, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = mixRgb(accentRgb, brightTipRgb, 0.4, ringAlpha);
          ctx.lineWidth = 2.2 * (1 - sp) + 0.6;
          ctx.stroke();

          // Secondary inner shockwave ring
          const innerR = Math.max(0, ringR * 0.62);
          ctx.beginPath();
          ctx.arc(ox, oy, innerR, 0, Math.PI * 2);
          ctx.strokeStyle = mixRgb(accentRgb, baseRgb, 0.2, ringAlpha * 0.45);
          ctx.lineWidth = 1.1;
          ctx.stroke();
        } else if (elapsed >= burstEnd && elapsed < reassembleEnd) {
          // Subtle contracting magnetic field ring pulling inward
          const mp = (elapsed - burstEnd) / (reassembleEnd - burstEnd);
          const pullR = (1 - Math.pow(mp, 2.2)) * 220;
          const pullAlpha = Math.sin(mp * Math.PI) * 0.26;
          if (pullR > 4) {
            ctx.beginPath();
            ctx.arc(ox, oy, pullR, 0, Math.PI * 2);
            ctx.strokeStyle = mixRgb(accentRgb, brightTipRgb, 0.35, pullAlpha);
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < layout.cells.length; i++) {
        const cell = layout.cells[i];
        const st = states[i];
        const p = cellParams[i];
        const baseCx = cell.x + CELL_WIDTH / 2;
        const baseCy = cell.y + CELL_HEIGHT / 2;

        // Shared continuous wave baseline
        const wavePhase =
          cell.normX * Math.PI * 2.2 - t * 2.1 + cell.normY * 0.3;
        const waveS = Math.sin(wavePhase);
        const gentleWaveY = waveS * waveAmp;
        const waveShimmer = Math.pow(Math.max(0, (waveS + 1) / 2), 4) * 0.32;

        let targetDx = 0;
        let targetDy = 0;
        let targetGlow = isAccentCell(cell, variant) ? 0.95 : 0;
        let alpha = 1;
        let renderBit = cell.bit;
        let useDirectPos = false;
        let directDx = 0;
        let directDy = 0;
        let allowInteractive = false;
        let trailDx = 0;
        let trailDy = 0;
        let trailAlpha = 0;

        if (effectiveMode === "loading") {
          const phase =
            cell.normX * Math.PI * 2.6 - t * 3.8 + cell.normY * 0.45;
          const s = Math.sin(phase);
          targetDy = s * waveAmp;
          const crest = Math.max(0, (s + 1) / 2);
          alpha = 0.28 + crest * 0.72;
          targetGlow = Math.max(targetGlow * 0.5, Math.pow(crest, 3) * 0.95);

          if (
            crest > 0.94 &&
            (Math.floor(t * 9) + cell.index) % 4 === 0
          ) {
            renderBit = cell.bit === "0" ? "1" : "0";
          }
        } else if (effectiveMode === "wave") {
          targetDy = gentleWaveY;
          targetGlow = Math.max(targetGlow, waveShimmer);
          allowInteractive = true;
        } else if (effectiveMode === "fly-in") {
          const local = elapsed - p.flyDelay;
          if (local <= 0) {
            continue;
          }
          const prog = Math.min(1, local / p.flyDuration);
          if (prog < 1) {
            useDirectPos = true;
            const eased = easeOutQuart(prog);
            const remain = 1 - eased;
            directDx = p.startOffsetX * remain;
            // Smooth parabolic arc into resting wave position
            directDy =
              p.arcOffsetY * Math.sin(prog * Math.PI) * remain +
              gentleWaveY * eased;
            alpha = Math.min(1, prog * 2.4);
            targetGlow = Math.max(targetGlow, (1 - prog) * 0.95 + Math.sin(prog * Math.PI) * 0.35);

            if (prog < 0.78) {
              const tick = Math.floor(elapsed * 20 + cell.index * 1.9);
              renderBit = tick % 2 === 0 ? "0" : "1";
            }
          } else {
            // Smoothly hand off to gentle wave + interaction
            const settleFade = Math.min(1, (local - p.flyDuration) / 0.45);
            targetDy = gentleWaveY;
            targetGlow = Math.max(
              targetGlow,
              waveShimmer,
              (1 - settleFade) * 0.4
            );
            allowInteractive = true;
          }
        } else if (effectiveMode === "matrix") {
          const meta = colMeta.get(cell.col);
          const colElapsed = elapsed - meta.delay;
          if (colElapsed <= 0) continue;

          const rainStartY = -bleedY + 10;
          const headY = rainStartY + colElapsed * meta.speed;
          if (headY < cell.y) continue;

          const sinceHit = (headY - cell.y) / meta.speed;
          const lockProgress = Math.min(1, sinceHit / 0.45);
          const waveBlend = Math.min(1, Math.max(0, (sinceHit - 0.5) / 0.6));

          targetDy = gentleWaveY * waveBlend;
          targetGlow = Math.max(
            targetGlow,
            waveShimmer * waveBlend,
            (1 - lockProgress) * 1.0
          );
          alpha = Math.min(1, sinceHit * 8);

          if (sinceHit < 0.32) {
            const tick = Math.floor(elapsed * 24 + cell.index * 2.3);
            renderBit = tick % 2 === 0 ? "0" : "1";
          }

          if (sinceHit > 0.6) {
            allowInteractive = true;
          }
        } else if (effectiveMode === "explode") {
          const dxFromOrigin = baseCx - explodeOrigin.x;
          const dyFromOrigin = baseCy - explodeOrigin.y;
          const distFromOrigin = Math.hypot(dxFromOrigin, dyFromOrigin);
          const baseAngle =
            distFromOrigin > 1
              ? Math.atan2(dyFromOrigin, dxFromOrigin)
              : p.r1 * Math.PI * 2;
          const angle = baseAngle + p.angleJitter;
          const distFactor = Math.min(
            1.45,
            0.78 + distFromOrigin / 260
          );
          const blastX = Math.cos(angle) * p.blastDist * distFactor;
          const blastY =
            Math.sin(angle) * (p.blastDist * 0.78) * distFactor +
            p.gravityDrop;

          // Perpendicular unit vector for curved magnetic field line return
          const blastLen = Math.hypot(blastX, blastY) || 1;
          const perpX = -blastY / blastLen;
          const perpY = blastX / blastLen;

          const chargeEnd = 0.09;
          const burstEnd = 0.56;
          const pullStart = burstEnd + p.magStagger;
          const pullDuration = 0.44;
          const pullEnd = pullStart + pullDuration;
          const snapEnd = pullEnd + 0.14;
          const maxHangDrift = p.magStagger * 18;
          const peakX = blastX + (blastX / blastLen) * maxHangDrift;
          const peakY = blastY + (blastY / blastLen) * maxHangDrift;

          if (elapsed < chargeEnd) {
            // Tight implosive charge inward before detonation
            useDirectPos = true;
            const c = easeOutCubic(elapsed / chargeEnd);
            directDx = -dxFromOrigin * 0.16 * c;
            directDy = -dyFromOrigin * 0.16 * c;
            targetGlow = Math.max(targetGlow, 0.35 + c * 0.65);
          } else if (elapsed < pullStart) {
            // Massive explosive radial scatter with rapid deceleration & brief hang
            useDirectPos = true;
            const bRaw = Math.min(1, (elapsed - chargeEnd) / (burstEnd - chargeEnd));
            const eased = easeOutQuart(bRaw);
            const hangDrift = Math.max(0, elapsed - burstEnd) * 18;
            directDx = blastX * eased + (blastX / blastLen) * hangDrift;
            directDy = blastY * eased + (blastY / blastLen) * hangDrift;
            targetGlow = Math.max(targetGlow, Math.max(0.35, 1 - bRaw * 0.55));
            alpha = 0.85 + 0.15 * (1 - bRaw);

            // Fast outward streak right after detonation
            if (bRaw < 0.45) {
              const streak = (1 - bRaw / 0.45) * 0.2;
              trailDx = -blastX * streak;
              trailDy = -blastY * streak;
              trailAlpha = (1 - bRaw / 0.45) * 0.42;
            }

            if (bRaw < 0.92) {
              const tick = Math.floor(elapsed * 26 + cell.index * 1.7);
              renderBit = tick % 2 === 0 ? "0" : "1";
            }
          } else if (elapsed < pullEnd) {
            // Intense accelerating magnetic pull along curved field lines + velocity streaks
            useDirectPos = true;
            const r = (elapsed - pullStart) / pullDuration;
            // Accelerating magnetic pull (slow tug -> ferocious whip home)
            const pull = Math.pow(r, 2.55);
            const remain = 1 - pull;
            const curlOffset = Math.sin(r * Math.PI) * p.magCurl * (1 - r * 0.5);

            directDx = peakX * remain + perpX * curlOffset;
            directDy =
              peakY * remain + perpY * curlOffset + gentleWaveY * pull;

            // Compute instantaneous trail vector pointing back along incoming path
            const prevR = Math.max(0, r - 0.085);
            const prevPull = Math.pow(prevR, 2.55);
            const prevRemain = 1 - prevPull;
            const prevCurl =
              Math.sin(prevR * Math.PI) * p.magCurl * (1 - prevR * 0.5);
            const prevDx = peakX * prevRemain + perpX * prevCurl;
            const prevDy =
              peakY * prevRemain + perpY * prevCurl + gentleWaveY * prevPull;
            trailDx = prevDx - directDx;
            trailDy = prevDy - directDy;
            trailAlpha = Math.sin(r * Math.PI) * 0.55;

            targetGlow = Math.max(targetGlow, 0.35 + Math.pow(r, 1.4) * 0.65);

            if (r < 0.72) {
              const tick = Math.floor(elapsed * 22 + cell.index * 1.3);
              renderBit = tick % 2 === 0 ? "0" : "1";
            }
          } else if (elapsed < snapEnd) {
            // Crisp magnetic overshoot & lock-in snap!
            useDirectPos = true;
            const s = (elapsed - pullEnd) / (snapEnd - pullEnd);
            // Tiny damped overshoot past resting position into crisp lock
            const overshoot = Math.sin(s * Math.PI) * (1 - s) * 14;
            directDx = -(blastX / blastLen) * overshoot;
            directDy = -(blastY / blastLen) * overshoot + gentleWaveY;
            targetGlow = Math.max(targetGlow, (1 - s) * 1.0);
          } else {
            targetDy = gentleWaveY;
            targetGlow = Math.max(targetGlow, waveShimmer);
            allowInteractive = true;
          }
        } else if (effectiveMode === "bounce") {
          const local = elapsed - p.bounceDelay;
          if (local <= 0) continue;

          const prog = Math.min(1, local / p.bounceDuration);
          if (prog < 1) {
            useDirectPos = true;
            const bounced = easeOutBounce(prog);
            directDx = 0;
            directDy = p.bounceDropY * (1 - bounced) + gentleWaveY * prog;
            alpha = Math.min(1, prog * 5);

            // Subtle emerald flash right as each bit hits its landing spot
            const impactDist = Math.abs(prog - 0.36);
            const impactFlash = Math.max(0, 1 - impactDist * 4.5) * 0.95;
            targetGlow = Math.max(targetGlow, impactFlash);

            if (prog < 0.32) {
              const tick = Math.floor(elapsed * 20 + cell.index * 1.5);
              renderBit = tick % 2 === 0 ? "0" : "1";
            }
          } else {
            const settleFade = Math.min(1, (local - p.bounceDuration) / 0.35);
            targetDy = gentleWaveY;
            targetGlow = Math.max(
              targetGlow,
              waveShimmer,
              (1 - settleFade) * 0.25
            );
            allowInteractive = true;
          }
        }

        // Interactive pointer ripple + click pulse
        if (allowInteractive && interactive) {
          if (ptr.active) {
            const dx = baseCx - ptr.x;
            const dy = baseCy - ptr.y;
            const dist = Math.hypot(dx, dy);
            const radius = 92;
            if (dist < radius) {
              const falloff = Math.pow(1 - dist / radius, 2);
              targetDy -= falloff * 11 * Math.cos(dist * 0.055 - t * 4);
              targetGlow = Math.max(targetGlow, falloff * 1.0);
              if (
                falloff > 0.62 &&
                (Math.floor(t * 10) + cell.index) % 3 === 0
              ) {
                renderBit = cell.bit === "0" ? "1" : "0";
              }
            }
          }

          if (pulse.active) {
            const dist = Math.hypot(baseCx - pulse.x, baseCy - pulse.y);
            const ringRadius = pulseAge * 480;
            const ringWidth = 64;
            const delta = Math.abs(dist - ringRadius);
            if (delta < ringWidth) {
              const strength =
                Math.pow(1 - delta / ringWidth, 2) *
                Math.max(0, 1 - pulseAge / 1.5);
              targetDy -= strength * 13;
              targetGlow = Math.max(targetGlow, strength);
              if (strength > 0.45) {
                renderBit = cell.bit === "0" ? "1" : "0";
              }
            }
          }
        }

        if (useDirectPos) {
          st.dx = directDx;
          st.dy = directDy;
          st.vx = 0;
          st.vy = 0;
          st.glow += (targetGlow - st.glow) * 0.25;
        } else {
          const stiffness = effectiveMode === "loading" ? 0.24 : 0.16;
          const damping = 0.72;
          st.vx = (st.vx + (targetDx - st.dx) * stiffness) * damping;
          st.vy = (st.vy + (targetDy - st.dy) * stiffness) * damping;
          st.dx += st.vx;
          st.dy += st.vy;
          st.glow += (targetGlow - st.glow) * 0.18;
        }

        // Draw subtle velocity afterimages during high-speed burst / magnetic whip
        if (trailAlpha > 0.02) {
          const ghostColor1 = mixRgb(accentRgb, baseRgb, 0.15, trailAlpha * 0.55);
          const ghostColor2 = mixRgb(accentRgb, baseRgb, 0.05, trailAlpha * 0.25);
          drawBitCanvas(
            ctx,
            bleedX + cell.x + st.dx + trailDx * 0.5,
            bleedY + cell.y + st.dy + trailDy * 0.5,
            renderBit,
            ghostColor1,
            1.65
          );
          drawBitCanvas(
            ctx,
            bleedX + cell.x + st.dx + trailDx,
            bleedY + cell.y + st.dy + trailDy,
            renderBit,
            ghostColor2,
            1.45
          );
        }

        const stroke = mixRgb(baseRgb, accentRgb, st.glow, alpha);
        drawBitCanvas(
          ctx,
          bleedX + cell.x + st.dx,
          bleedY + cell.y + st.dy,
          renderBit,
          stroke,
          variant === "mark" ? 2.5 : 1.85
        );
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [
    effectiveMode,
    layout,
    variant,
    color,
    accentColor,
    amplitude,
    speed,
    interactive,
    bleedX,
    bleedY,
    logicalWidth,
    logicalHeight,
  ]);

  const toLogicalCoords = (e) => {
    const container = containerRef.current;
    if (!container) return { x: layout.width / 2, y: layout.height / 2 };
    const rect = container.getBoundingClientRect();
    const scaleX = layout.width / rect.width;
    const scaleY = layout.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const triggerModeAnimation = (coords) => {
    const now = performance.now();
    if (effectiveMode === "explode") {
      explodeOriginRef.current = coords;
      animStartRef.current = now;
    } else if (
      effectiveMode === "fly-in" ||
      effectiveMode === "matrix" ||
      effectiveMode === "bounce"
    ) {
      animStartRef.current = now;
    } else {
      pulseRef.current = {
        active: true,
        x: coords.x,
        y: coords.y,
        startTime: now,
      };
    }
  };

  const handlePointerEnter = (e) => {
    if (!interactive || effectiveMode === "static" || effectiveMode === "loading") {
      return;
    }
    const coords = toLogicalCoords(e);
    pointerRef.current = { active: true, x: coords.x, y: coords.y };
    if (!replayOnHover) return;

    const now = performance.now();
    if (now - lastHoverTriggerRef.current < 700) return;
    lastHoverTriggerRef.current = now;
    triggerModeAnimation(coords);
  };

  const handlePointerMove = (e) => {
    if (!interactive || effectiveMode === "static" || effectiveMode === "loading") {
      return;
    }
    const coords = toLogicalCoords(e);
    pointerRef.current = { active: true, x: coords.x, y: coords.y };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleClick = (e) => {
    if (!interactive || effectiveMode === "static" || effectiveMode === "loading") {
      return;
    }
    triggerModeAnimation(toLogicalCoords(e));
  };

  if (effectiveMode === "static") {
    return (
      <StaticBinarySvg
        layout={layout}
        variant={variant}
        color={color}
        accentColor={accentColor}
        className={className}
        ariaLabel={ariaLabel}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
      className={`relative select-none ${
        interactive && effectiveMode !== "loading" ? "cursor-pointer" : ""
      } ${className}`}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      role="img"
      aria-label={ariaLabel}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute block"
      />
    </div>
  );
}
