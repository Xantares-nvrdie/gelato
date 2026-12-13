"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  BOWL_COUNT,
  COUPE_FILL,
  FLAVOURS,
  HOLD_MS,
  MAX_FRAME_GAP_MS,
  PROPS_SHEET_URL,
  REDUCED_HOLD_MS,
  REDUCED_TURN_MS,
  RING_IMAGE_URL,
  STEP_DEG,
  TURN_MS,
  computeBowlFrame,
  computeFlavourLabelFrame,
  computeLayout,
  computePropCrop,
  computeRingGeometry,
  computeSnapTarget,
  easeInOut,
  lerpHexColor,
  shortestAngleDelta,
  type LayoutMetrics,
  type PropKey,
} from "@/lib/gelato";
import { useCart } from "./CartContext";

const PROP_KEYS: readonly PropKey[] = ["cone", "rasp", "blue", "spoonL", "spoonR"];

function preloadImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
}

export default function GelatoHero() {
  const { addPint } = useCart();

  const heroRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const ringShadowRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const flavourRef = useRef<HTMLParagraphElement | null>(null);
  const bowlRefs = useRef<(HTMLImageElement | null)[]>([]);
  const bowlShadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const propRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activeFlavourIdxRef = useRef(0);
  const pausedRef = useRef(false);
  const jumpToRef = useRef<((targetIndex: number) => void) | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [activeFlavourIndex, setActiveFlavourIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasSpun, setHasSpun] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    let layout: LayoutMetrics = computeLayout(window.innerWidth, window.innerHeight);
    let ringGeom = computeRingGeometry(layout.R, layout.u);

    let step = 0;
    let currentP = 0;
    let phaseStart = 0;
    let lastNow = 0;
    let displayedFlavourIndex = 0;

    let manualTurn: {
      fromP: number;
      toP: number;
      startTime: number;
      duration: number;
      targetStep: number;
    } | null = null;

    let dragState: {
      pointerId: number;
      startX: number;
      startY: number;
      centerX: number;
      centerY: number;
      prevAngle: number;
      prevTime: number;
      velocity: number;
      engaged: boolean;
    } | null = null;

    let suppressNextBowlClick = false;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      manualTurn = null;
      phaseStart = performance.now();
      lastNow = phaseStart;
      currentP = step;
      renderFrame(currentP);
    };
    motionQuery.addEventListener("change", handleMotionChange);

    const fitTitle = () => {
      const titleEl = titleRef.current;
      if (!titleEl) return;
      titleEl.style.fontSize = "100px";
      const measured = titleEl.getBoundingClientRect().width;
      if (measured > 0) {
        const fitted = (100 * (layout.titleTargetWidth * layout.u)) / measured;
        titleEl.style.fontSize = `${fitted}px`;
      }
    };

    const applyStaticLayout = () => {
      layout = computeLayout(window.innerWidth, window.innerHeight);
      ringGeom = computeRingGeometry(layout.R, layout.u);

      const root = document.documentElement;
      root.style.setProperty("--u", `${layout.u}px`);
      root.style.setProperty("--hs", String(layout.stageHeight));

      if (layout.portrait) {
        document.body.classList.add("portrait");
        if (layout.copyTop !== null) {
          root.style.setProperty("--copy-top", String(layout.copyTop));
        }
        if (layout.titleTop !== null) {
          root.style.setProperty("--title-top", String(layout.titleTop));
        }
      } else {
        document.body.classList.remove("portrait");
      }

      const u = layout.u;
      const D = ringGeom.diameter;
      const ri = ringGeom.innerRadiusPx;
      const ro = ringGeom.outerRadiusPx;

      const ringEl = ringRef.current;
      if (ringEl) {
        const sizePx = D * u;
        ringEl.style.width = `${sizePx}px`;
        ringEl.style.height = `${sizePx}px`;
        ringEl.style.backgroundImage = `url("${RING_IMAGE_URL}")`;
        ringEl.style.backgroundSize = `${ringGeom.bgSizePx}px ${ringGeom.bgSizePx}px`;
        ringEl.style.backgroundPosition = `${ringGeom.bgPosXPx}px ${ringGeom.bgPosYPx}px`;
        const mask = `radial-gradient(circle closest-side, transparent ${ri - 1}px, #000 ${ri + 0.5}px, #000 ${ro - 1.5}px, transparent ${ro}px)`;
        ringEl.style.setProperty("mask-image", mask);
        ringEl.style.setProperty("-webkit-mask-image", mask);
      }

      const ringShadowEl = ringShadowRef.current;
      if (ringShadowEl) {
        const pad = 16;
        const shadowD = D + pad * 2;
        const shadowSizePx = shadowD * u;
        ringShadowEl.style.width = `${shadowSizePx}px`;
        ringShadowEl.style.height = `${shadowSizePx}px`;
        ringShadowEl.style.transform = `translate3d(${(layout.cx - shadowD / 2) * u}px, ${(layout.cy - shadowD / 2 + 10) * u}px, 0)`;
        ringShadowEl.style.background = `radial-gradient(circle, transparent ${Math.max(0, ri - 10 * u)}px, rgba(25, 12, 45, 0.16) ${ri + 6 * u}px, rgba(25, 12, 45, 0.16) ${ro - 4 * u}px, transparent ${ro + 14 * u}px)`;
      }

      const bowlSizePx = (layout.big / COUPE_FILL) * u;
      const bowlShadowSizePx = layout.big * 1.12 * u;
      for (let i = 0; i < BOWL_COUNT; i++) {
        const bowlEl = bowlRefs.current[i];
        if (bowlEl) {
          bowlEl.style.width = `${bowlSizePx}px`;
          bowlEl.style.height = `${bowlSizePx}px`;
        }
        const shadowEl = bowlShadowRefs.current[i];
        if (shadowEl) {
          shadowEl.style.width = `${bowlShadowSizePx}px`;
          shadowEl.style.height = `${bowlShadowSizePx}px`;
        }
      }

      layout.props.forEach((placement, idx) => {
        const propEl = propRefs.current[idx];
        if (!propEl) return;
        const crop = computePropCrop(placement, u);
        propEl.style.width = `${crop.widthPx}px`;
        propEl.style.height = `${crop.heightPx}px`;
        propEl.style.backgroundImage = `url("${PROPS_SHEET_URL}")`;
        propEl.style.backgroundSize = `${crop.bgWidthPx}px ${crop.bgHeightPx}px`;
        propEl.style.backgroundPosition = `${crop.bgPosXPx}px ${crop.bgPosYPx}px`;
        propEl.style.transform = `translate3d(${crop.leftPx}px, ${crop.topPx}px, 0) rotate(${crop.rotationDeg}deg)`;
      });

      fitTitle();
      renderFrame(currentP);
    };

    const renderFrame = (p: number) => {
      const u = layout.u;
      const D = ringGeom.diameter;
      const floorP = Math.floor(p);
      const baseIndex = ((floorP % BOWL_COUNT) + BOWL_COUNT) % BOWL_COUNT;
      const nextIndex = (baseIndex + 1) % BOWL_COUNT;
      const t = p - floorP;

      const fromFlavour = FLAVOURS[baseIndex];
      const toFlavour = FLAVOURS[nextIndex];
      const bg = lerpHexColor(fromFlavour.bg, toFlavour.bg, t);
      const ink = lerpHexColor(fromFlavour.ink, toFlavour.ink, t);

      const heroEl = heroRef.current;
      if (heroEl) {
        heroEl.style.background = bg;
        heroEl.style.setProperty("--bg", bg);
        heroEl.style.setProperty("--ink", ink);
      }

      const ringEl = ringRef.current;
      if (ringEl) {
        const tx = (layout.cx - D / 2) * u;
        const ty = (layout.cy - D / 2) * u;
        ringEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${p * STEP_DEG}deg)`;
      }

      const bowlSize = layout.big / COUPE_FILL;
      const shadowSize = layout.big * 1.12;
      for (let i = 0; i < BOWL_COUNT; i++) {
        const frame = computeBowlFrame(i, p, layout);
        const bowlEl = bowlRefs.current[i];
        if (bowlEl) {
          const bx = (frame.x - bowlSize / 2) * u;
          const by = (frame.y - bowlSize / 2) * u;
          bowlEl.style.transform = `translate3d(${bx}px, ${by}px, 0) scale(${frame.scale}) rotate(${frame.rotationDeg}deg)`;
          bowlEl.style.zIndex = String(frame.zIndex);
          const visible = Math.abs(frame.diff) <= 1.35;
          bowlEl.style.pointerEvents = visible ? "auto" : "none";
          bowlEl.style.cursor = dragState?.engaged
            ? "grabbing"
            : Math.abs(frame.diff) > 0.35 && visible
              ? "pointer"
              : "grab";
        }

        const shadowEl = bowlShadowRefs.current[i];
        if (shadowEl) {
          const sx = (frame.x - shadowSize / 2) * u;
          const sy = (frame.y - shadowSize / 2 + 0.05 * layout.big * frame.scale) * u;
          shadowEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) scale(${frame.scale})`;
          shadowEl.style.zIndex = String(frame.shadowZIndex);
        }
      }

      const flavourEl = flavourRef.current;
      const label = computeFlavourLabelFrame(baseIndex, t, u);
      if (label.flavourIndex !== displayedFlavourIndex) {
        displayedFlavourIndex = label.flavourIndex;
        activeFlavourIdxRef.current = displayedFlavourIndex;
        setActiveFlavourIndex(displayedFlavourIndex);
      }
      if (flavourEl) {
        flavourEl.style.opacity = String(label.opacity);
        flavourEl.style.transform = `translate3d(0, ${label.translateYPx}px, 0)`;
      }
    };

    jumpToRef.current = (targetIndex: number) => {
      if (suppressNextBowlClick) {
        suppressNextBowlClick = false;
        return;
      }
      const normalizedTarget = ((targetIndex % BOWL_COUNT) + BOWL_COUNT) % BOWL_COUNT;
      let delta = (((normalizedTarget - currentP) % BOWL_COUNT) + BOWL_COUNT) % BOWL_COUNT;
      if (delta >= 2.5) delta -= BOWL_COUNT;
      if (Math.abs(delta) < 0.01) return;

      const now = performance.now();
      if (reducedMotion) {
        manualTurn = null;
        step = normalizedTarget;
        currentP = step;
        phaseStart = now;
        renderFrame(currentP);
        return;
      }

      manualTurn = {
        fromP: currentP,
        toP: currentP + delta,
        startTime: now,
        duration: TURN_MS,
        targetStep: normalizedTarget,
      };
    };

    // Direct polar drag-to-spin on the lazy-susan turntable
    const heroEl = heroRef.current;
    const stageEl = stageRef.current;

    const getRingCenterClient = () => {
      const rect = stageEl?.getBoundingClientRect();
      if (!rect) return { x: window.innerWidth / 2, y: 0 };
      return {
        x: rect.left + layout.cx * layout.u,
        y: rect.top + layout.cy * layout.u,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, input")) return;

      const center = getRingCenterClient();
      const angle = Math.atan2(e.clientY - center.y, e.clientX - center.x);
      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        centerX: center.x,
        centerY: center.y,
        prevAngle: angle,
        prevTime: performance.now(),
        velocity: 0,
        engaged: false,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;

      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;

      if (!dragState.engaged) {
        if (Math.hypot(dx, dy) < 7) return;
        // On touch, allow normal vertical page scrolling if the gesture is mostly vertical
        if (e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx) * 1.15) {
          dragState = null;
          return;
        }
        dragState.engaged = true;
        manualTurn = null;
        setIsDragging(true);
        setHasSpun(true);
        heroEl?.setPointerCapture?.(e.pointerId);
      }

      const now = performance.now();
      const angle = Math.atan2(
        e.clientY - dragState.centerY,
        e.clientX - dragState.centerX
      );
      const deltaRad = shortestAngleDelta(dragState.prevAngle, angle);
      const deltaSteps = ((deltaRad * 180) / Math.PI) / STEP_DEG;

      const dtSec = Math.max(0.008, (now - dragState.prevTime) / 1000);
      dragState.velocity = dragState.velocity * 0.45 + (deltaSteps / dtSec) * 0.55;
      dragState.prevAngle = angle;
      dragState.prevTime = now;

      currentP += deltaSteps;
      renderFrame(currentP);
    };

    const finishDrag = (e: PointerEvent) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const wasEngaged = dragState.engaged;
      const vel = dragState.velocity;
      dragState = null;

      if (!wasEngaged) return;

      suppressNextBowlClick = true;
      window.setTimeout(() => {
        suppressNextBowlClick = false;
      }, 60);

      setIsDragging(false);
      heroEl?.releasePointerCapture?.(e.pointerId);

      const { snapP, targetStep } = computeSnapTarget(currentP, vel);
      const now = performance.now();
      if (reducedMotion) {
        step = targetStep;
        currentP = targetStep;
        phaseStart = now;
        renderFrame(currentP);
        return;
      }

      manualTurn = {
        fromP: currentP,
        toP: snapP,
        startTime: now,
        duration: 380,
        targetStep,
      };
    };

    heroEl?.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);

    const tick = (now: number) => {
      if (cancelled) return;

      if (lastNow > 0) {
        const gap = now - lastNow;
        if (gap > MAX_FRAME_GAP_MS) {
          phaseStart += gap;
          if (manualTurn) manualTurn.startTime += gap;
        }
      }
      lastNow = now;

      if (dragState?.engaged) {
        phaseStart = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (manualTurn) {
        const progress = Math.min(1, (now - manualTurn.startTime) / manualTurn.duration);
        const eased = easeInOut(progress);
        currentP = manualTurn.fromP + (manualTurn.toP - manualTurn.fromP) * eased;
        if (progress >= 1) {
          step = manualTurn.targetStep;
          currentP = step;
          phaseStart = now;
          manualTurn = null;
        }
        renderFrame(currentP);
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (pausedRef.current) {
        phaseStart = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const holdMs = reducedMotion ? REDUCED_HOLD_MS : HOLD_MS;
      const turnMs = reducedMotion ? REDUCED_TURN_MS : TURN_MS;
      const cycleMs = holdMs + turnMs;

      const elapsed = now - phaseStart;
      if (elapsed < holdMs) {
        currentP = step;
      } else if (elapsed < cycleMs) {
        const progress = (elapsed - holdMs) / turnMs;
        currentP = step + (reducedMotion ? 1 : easeInOut(progress));
      } else {
        step = (step + 1) % BOWL_COUNT;
        phaseStart += cycleMs;
        if (now - phaseStart >= cycleMs) {
          phaseStart = now;
        }
        currentP = step;
      }

      renderFrame(currentP);
      rafId = requestAnimationFrame(tick);
    };

    const handleResize = () => {
      applyStaticLayout();
    };
    window.addEventListener("resize", handleResize);
    const handleFontsLoaded = () => {
      fitTitle();
    };
    document.fonts?.addEventListener?.("loadingdone", handleFontsLoaded);

    const imageUrls = [
      ...FLAVOURS.map((f) => f.bowlUrl),
      RING_IMAGE_URL,
      PROPS_SHEET_URL,
    ];

    Promise.all([
      ...imageUrls.map(preloadImage),
      document.fonts ? document.fonts.ready : Promise.resolve(),
    ]).then(() => {
      if (cancelled) return;

      applyStaticLayout();
      setIsReady(true);

      rafId = requestAnimationFrame((firstNow) => {
        if (cancelled) return;
        phaseStart = firstNow;
        lastNow = firstNow;
        renderFrame(0);
        rafId = requestAnimationFrame(tick);
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      heroEl?.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
      window.removeEventListener("resize", handleResize);
      document.fonts?.removeEventListener?.("loadingdone", handleFontsLoaded);
      motionQuery.removeEventListener("change", handleMotionChange);
      document.body.classList.remove("portrait");
    };
  }, []);

  const handleTogglePause = () => {
    pausedRef.current = !pausedRef.current;
    setIsPaused(pausedRef.current);
  };

  const handleStep = (delta: number) => {
    jumpToRef.current?.(activeFlavourIdxRef.current + delta);
  };

  const handleBuyActive = () => {
    const active = FLAVOURS[activeFlavourIdxRef.current] ?? FLAVOURS[0];
    addPint(active, true);
  };

  const activeFlavour = FLAVOURS[activeFlavourIndex] ?? FLAVOURS[0];

  return (
    <section
      className={`hero${isReady ? " ready" : ""}${isDragging ? " is-dragging" : ""}`}
      id="hero"
      ref={heroRef}
      aria-label="Gelato Lab"
    >
      <div className="waves" aria-hidden="true" />

      <div className="stage" id="stage" ref={stageRef}>
        <div
          className="ring-shadow"
          id="ringShadow"
          ref={ringShadowRef}
          aria-hidden="true"
        />
        <div className="ring" id="ring" ref={ringRef} aria-hidden="true" />
        <h1 className="title" id="title" ref={titleRef}>
          GELATO LAB
        </h1>

        {FLAVOURS.map((flavour, index) => (
          <Fragment key={flavour.id}>
            <div
              className="coupe-shadow"
              ref={(el) => {
                bowlShadowRefs.current[index] = el;
              }}
              aria-hidden="true"
            />
            <img
              className="coupe"
              src={flavour.bowlUrl}
              alt=""
              crossOrigin="anonymous"
              draggable={false}
              fetchPriority={index === 0 ? "high" : "auto"}
              onClick={() => jumpToRef.current?.(index)}
              ref={(el) => {
                bowlRefs.current[index] = el;
              }}
            />
          </Fragment>
        ))}

        {PROP_KEYS.map((key, index) => (
          <div
            key={key}
            className="prop"
            data-prop={key}
            aria-hidden="true"
            ref={(el) => {
              propRefs.current[index] = el;
            }}
          />
        ))}

        <div className="eyebrow">ARTISAN</div>
        <p className="flavour" id="flavour" ref={flavourRef}>
          {activeFlavour.lines[0]}
          <br />
          {activeFlavour.lines[1]}
        </p>
        <button className="buy" type="button" onClick={handleBuyActive}>
          BUY NOW
        </button>
      </div>

      <div className="vignette" aria-hidden="true" />

      <div className="hero-controls" aria-label="Carousel controls">
        <span className={`hero-drag-hint${hasSpun ? " is-dismissed" : ""}`}>
          DRAG RING TO SPIN
        </span>

        <button
          type="button"
          className="hero-ctrl-btn"
          onClick={() => handleStep(-1)}
          aria-label="Previous flavour"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M10 3.5L5.5 8 10 12.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <button
          type="button"
          className="hero-ctrl-btn"
          onClick={handleTogglePause}
          aria-label={isPaused ? "Resume carousel rotation" : "Pause carousel rotation"}
          aria-pressed={isPaused}
        >
          {isPaused ? (
            <svg viewBox="0 0 16 16" fill="currentColor">
              <path d="M5.2 3.6l7.2 4.4-7.2 4.4V3.6z" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" fill="currentColor">
              <rect x="4.5" y="3.5" width="2.5" height="9" rx="0.6" />
              <rect x="9" y="3.5" width="2.5" height="9" rx="0.6" />
            </svg>
          )}
        </button>

        <button
          type="button"
          className="hero-ctrl-btn"
          onClick={() => handleStep(1)}
          aria-label="Next flavour"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6 3.5L10.5 8 6 12.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <span className="hero-counter">
          {activeFlavour.number} / 05
        </span>
      </div>

      <a href="#flavours" className="hero-scroll-cue" aria-label="Scroll to flavours">
        <span>TASTING MENU</span>
        <span className="hero-scroll-line" aria-hidden="true" />
      </a>
    </section>
  );
}
