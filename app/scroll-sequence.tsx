"use client";

import { useEffect, useRef, useState } from "react";

const TOTAL_FRAMES = 114;
const MAX_DPR = 2;

type LoadState =
  | { readonly kind: "loading"; readonly completed: number }
  | { readonly kind: "ready" }
  | { readonly kind: "error"; readonly missing: number };

function framePath(index: number): string {
  return `/frames/ezgif-frame-${String(index).padStart(3, "0")}.jpg`;
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function stageOpacity(progress: number, stage: number): number {
  switch (stage) {
    case 0:
      return progress <= 0.2 ? 1 : 1 - clamp((progress - 0.2) / 0.05);
    case 1:
      return clamp((progress - 0.4) / 0.05) * (1 - clamp((progress - 0.65) / 0.05));
    case 2:
      return clamp((progress - 0.8) / 0.05);
    default:
      return 0;
  }
}

export function ScrollSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stagesRef = useRef<(HTMLDivElement | null)[]>([]);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef(-1);
  const [loadState, setLoadState] = useState<LoadState>({ kind: "loading", completed: 0 });

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const context = canvas.getContext("2d", { alpha: false });
    if (!context) {
      setLoadState({ kind: "error", missing: TOTAL_FRAMES });
      return;
    }

    let active = true;
    let ready = false;
    let rafId = 0;
    let completed = 0;
    let missing = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    framesRef.current = Array<HTMLImageElement | null>(TOTAL_FRAMES).fill(null);

    const resizeCanvas = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      currentFrameRef.current = -1;
      scheduleDraw();
    };

    const draw = () => {
      rafId = 0;
      if (!active) return;

      const sectionTop = window.scrollY + section.getBoundingClientRect().top;
      const scrollDistance = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = reducedMotion ? 1 : clamp((window.scrollY - sectionTop) / scrollDistance);

      if (!reducedMotion) {
        stagesRef.current.forEach((element, index) => {
          if (!element) return;
          const opacity = stageOpacity(progress, index);
          element.style.opacity = String(opacity);
          element.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
        });
      }
      if (ctaRef.current) ctaRef.current.tabIndex = reducedMotion || progress >= 0.825 ? 0 : -1;

      if (!ready) return;
      const frameIndex = reducedMotion ? 0 : Math.min(TOTAL_FRAMES - 1, Math.floor(progress * (TOTAL_FRAMES - 1)));
      if (frameIndex === currentFrameRef.current) return;
      const image = framesRef.current[frameIndex];
      if (!image) return;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      context.fillStyle = getComputedStyle(canvas).getPropertyValue("--color-canvas").trim();
      context.fillRect(0, 0, width, height);
      context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
      currentFrameRef.current = frameIndex;
    };

    function scheduleDraw() {
      if (rafId === 0) rafId = window.requestAnimationFrame(draw);
    }

    const loadFrame = (index: number): Promise<void> =>
      new Promise((resolve) => {
        const image = new Image();
        image.decoding = "async";
        image.onload = () => {
          void image.decode().then(() => {
            if (active) framesRef.current[index - 1] = image;
            completed += 1;
            if (active) setLoadState({ kind: "loading", completed });
            resolve();
          }).catch(() => {
            missing += 1;
            completed += 1;
            if (active) setLoadState({ kind: "loading", completed });
            resolve();
          });
        };
        image.onerror = () => {
          missing += 1;
          completed += 1;
          if (active) setLoadState({ kind: "loading", completed });
          resolve();
        };
        image.src = framePath(index);
      });

    let nextFrame = 1;
    const worker = async () => {
      while (active && nextFrame <= TOTAL_FRAMES) {
        const index = nextFrame;
        nextFrame += 1;
        await loadFrame(index);
      }
    };

    window.addEventListener("scroll", scheduleDraw, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    void Promise.all(Array.from({ length: 6 }, () => worker())).then(() => {
      if (!active) return;
      if (missing > 0) {
        setLoadState({ kind: "error", missing });
      } else {
        ready = true;
        setLoadState({ kind: "ready" });
        scheduleDraw();
      }
    });

    return () => {
      active = false;
      window.removeEventListener("scroll", scheduleDraw);
      window.removeEventListener("resize", resizeCanvas);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="top" ref={sectionRef} className="sequence relative h-[400vh]" aria-label="Matcha Coffee product story">
      <div className="sequence-sticky sticky top-0 h-screen overflow-hidden">
        <canvas ref={canvasRef} className="sequence-canvas absolute inset-0 h-full w-full" aria-hidden="true" />
        <div className="sequence-vignette" aria-hidden="true" />

        <header className="site-header absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-6 sm:px-10 lg:px-20">
          <a href="#top" className="wordmark" aria-label="Matcha Coffee, back to top">MATCHA<br />COFFEE<span className="wordmark-dot">.</span></a>
          <a href="#order" className="header-order">Order in store <span aria-hidden="true">↗</span></a>
        </header>

        <div className="hero-rail" aria-hidden="true"><span>THE MATCHA COFFEE EXPERIENCE</span><span>SCROLL TO EXPLORE</span></div>

        <div ref={(element) => { stagesRef.current[0] = element; }} className="story-stage story-stage-one">
          <p className="story-overline">A brighter kind of bold</p>
          <h1>Pure Matcha<br /><span>Meets Bold Espresso</span></h1>
          <p className="story-aside">Two worlds. One vivid pause.</p>
        </div>

        <div ref={(element) => { stagesRef.current[1] = element; }} className="story-stage story-stage-two">
          <p className="story-overline">Made for momentum</p>
          <h2>Crafted<br /><span>for the Rush</span></h2>
          <p className="story-aside">For the moments that move you.</p>
        </div>

        <div ref={(element) => { stagesRef.current[2] = element; }} className="story-stage story-stage-three">
          <p className="story-overline">The best of both</p>
          <h2>Taste<br /><span>the Splash</span></h2>
          <a ref={ctaRef} href="#order" className="hero-cta" tabIndex={-1}>Order in store <span aria-hidden="true">↗</span></a>
        </div>

        {loadState.kind === "loading" && (
          <div className="loading-panel" role="status" aria-label="Loading product imagery">
            <span>Preparing the moment</span>
            <progress max={TOTAL_FRAMES} value={loadState.completed} aria-label="Image loading progress" />
            <span>{Math.round((loadState.completed / TOTAL_FRAMES) * 100)}%</span>
          </div>
        )}
        {loadState.kind === "error" && (
          <div className="missing-panel" role="status">
            <strong>Product imagery coming soon.</strong>
            <span>{loadState.missing} of {TOTAL_FRAMES} frames are missing. Add the JPGs to public/frames/ to see the sequence.</span>
          </div>
        )}

        <div className="scroll-cue" aria-hidden="true"><span>SCROLL TO REVEAL</span><i /></div>
      </div>
    </section>
  );
}
