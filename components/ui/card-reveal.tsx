"use client";

import * as React from "react";

export interface CardRevealConfig {
  headline: string;
  brandMark: string;
  backgroundColor: string;
  gridColor: string;
  cardColor: string;
  inkColor: string;
  revealProgress: number;
  driftSpeed: number;
  parallaxStrength: number;
  showTags: boolean;
  showMarks: boolean;
  scrollReveal: boolean;
}

export const DEFAULT_CARD_REVEAL_CONFIG: CardRevealConfig = {
  headline: "Have an idea?\nWe'll make it real.",
  brandMark: "zombieui.xyz",
  backgroundColor: "#161616",
  gridColor: "#2c2c2c",
  cardColor: "#ffffff",
  inkColor: "#111111",
  revealProgress: 0,
  driftSpeed: 1,
  parallaxStrength: 40,
  showTags: true,
  showMarks: true,
  scrollReveal: true,
};

export interface CardRevealProps extends Partial<CardRevealConfig> {
  imageSrc?: string | null;
  compact?: boolean;
  height?: number | string;
  scrollMode?: "container" | "window";
  className?: string;
  style?: React.CSSProperties;
  onRevealChange?: (revealed: boolean) => void;
  onProgressChange?: (progress: number) => void;
}

export interface CardRevealHandle {
  toggleReveal: () => void;
  setRevealed: (revealed: boolean) => void;
  scrollToProgress: (progress: number) => void;
}

interface FloatingTag {
  label: string;
  left: number;
  top: number;
  bg: string;
  color: string;
  depth: number;
  hideSmall?: boolean;
}

const FLOATING_TAGS: FloatingTag[] = [
  { label: "Virtue", left: -1, top: 17, bg: "#ff6a1a", color: "#2a1100", depth: 0.6 },
  { label: "Memento mori", left: 26, top: 9, bg: "#d6f56a", color: "#1a2400", depth: 1 },
  { label: "Reason", left: 62, top: 12, bg: "#e6a6f5", color: "#2b0a36", depth: 0.5 },
  { label: "Be present", left: 86, top: 4, bg: "#3fc1f0", color: "#00263a", depth: 0.9 },
  { label: "Stoicism", left: 79, top: 26, bg: "#a56cc1", color: "#ffffff", depth: 1.2 },
  { label: "Meditations", left: 5, top: 43, bg: "#bfe9e2", color: "#0b2a25", depth: 0.4 },
  { label: "Duty", left: -1, top: 54, bg: "#f2f0df", color: "#222222", depth: 0.8 },
  { label: "Self-mastery", left: 13, top: 68, bg: "#8be58b", color: "#06260a", depth: 0.7 },
  { label: "Nature", left: 26, top: 84, bg: "#79b8ff", color: "#031c3a", depth: 0.5 },
  { label: "Justice", left: 88, top: 56, bg: "#ffc233", color: "#2e2000", depth: 0.6 },
  { label: "Acceptance", left: 81, top: 86, bg: "#4aa8ff", color: "#ffffff", depth: 0.9, hideSmall: true },
  { label: "Emperor of Rome", left: 66, top: 72, bg: "#ff8fa3", color: "#3a0613", depth: 0.7, hideSmall: true },
  { label: "Logos", left: 41, top: 91, bg: "#d9ff7a", color: "#1a2400", depth: 0.5, hideSmall: true },
  { label: "Impermanence", left: 50, top: 5, bg: "#7be0c3", color: "#06261d", depth: 0.6, hideSmall: true },
  { label: "Wisdom", left: 91, top: 40, bg: "#f2f0df", color: "#222222", depth: 1, hideSmall: true },
  { label: "Courage", left: 3, top: 88, bg: "#ff6a1a", color: "#2a1100", depth: 0.8, hideSmall: true },
];

export function buildCardRevealUsageSnippet(cfg: CardRevealConfig): string {
  return `import { CardReveal } from "@/components/ui/card-reveal";

export default function Demo() {
  return (
    <CardReveal
      headline={${JSON.stringify(cfg.headline)}}
      brandMark={${JSON.stringify(cfg.brandMark)}}
      backgroundColor={${JSON.stringify(cfg.backgroundColor)}}
      gridColor={${JSON.stringify(cfg.gridColor)}}
      cardColor={${JSON.stringify(cfg.cardColor)}}
      inkColor={${JSON.stringify(cfg.inkColor)}}
      driftSpeed={${cfg.driftSpeed}}
      parallaxStrength={${cfg.parallaxStrength}}
      showTags={${cfg.showTags}}
      showMarks={${cfg.showMarks}}
      scrollReveal={${cfg.scrollReveal}}
    />
  );
}`;
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function easeInOutPower2(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export const CardReveal = React.forwardRef<CardRevealHandle, CardRevealProps>(
  function CardReveal(
    {
      headline = DEFAULT_CARD_REVEAL_CONFIG.headline,
      brandMark = DEFAULT_CARD_REVEAL_CONFIG.brandMark,
      imageSrc = "/card-reveal-statue.jpg",
      backgroundColor = DEFAULT_CARD_REVEAL_CONFIG.backgroundColor,
      gridColor = DEFAULT_CARD_REVEAL_CONFIG.gridColor,
      cardColor = DEFAULT_CARD_REVEAL_CONFIG.cardColor,
      inkColor = DEFAULT_CARD_REVEAL_CONFIG.inkColor,
      revealProgress,
      driftSpeed = DEFAULT_CARD_REVEAL_CONFIG.driftSpeed,
      parallaxStrength = DEFAULT_CARD_REVEAL_CONFIG.parallaxStrength,
      showTags = DEFAULT_CARD_REVEAL_CONFIG.showTags,
      showMarks = DEFAULT_CARD_REVEAL_CONFIG.showMarks,
      scrollReveal = DEFAULT_CARD_REVEAL_CONFIG.scrollReveal,
      compact = false,
      height,
      scrollMode = "container",
      className,
      style,
      onRevealChange,
      onProgressChange,
    },
    ref
  ) {
    const scrollerRef = React.useRef<HTMLDivElement | null>(null);
    const stageRef = React.useRef<HTMLDivElement | null>(null);
    const tagElsRef = React.useRef<Array<HTMLSpanElement | null>>([]);
    const pointerTargetRef = React.useRef({ x: 0, y: 0 });
    const pointerSmoothRef = React.useRef({ x: 0, y: 0 });
    const scrollTargetRef = React.useRef(0);
    const scrollSmoothRef = React.useRef(0);

    const [scrollProgress, setScrollProgress] = React.useState(0);
    const [internalRevealed, setInternalRevealed] = React.useState(false);

    const useScroll = scrollReveal && !compact;
    const isControlled = typeof revealProgress === "number";

    const scrollToProgress = React.useCallback(
      (target: number) => {
        const clamped = clamp01(target);
        if (useScroll && scrollMode === "container" && scrollerRef.current) {
          const el = scrollerRef.current;
          const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
          el.scrollTo({ top: clamped * maxScroll, behavior: "smooth" });
        } else {
          setInternalRevealed(clamped > 0.5);
          onRevealChange?.(clamped > 0.5);
          onProgressChange?.(clamped);
        }
      },
      [useScroll, scrollMode, onRevealChange, onProgressChange]
    );

    const toggleReveal = React.useCallback(() => {
      const current = useScroll
        ? scrollProgress
        : isControlled
        ? revealProgress
        : internalRevealed
        ? 1
        : 0;
      const nextTarget = current > 0.5 ? 0 : 1;
      if (useScroll && scrollMode === "container" && scrollerRef.current) {
        scrollToProgress(nextTarget);
      } else if (isControlled) {
        onRevealChange?.(nextTarget > 0.5);
        onProgressChange?.(nextTarget);
      } else {
        setInternalRevealed(nextTarget > 0.5);
        onRevealChange?.(nextTarget > 0.5);
      }
    }, [
      useScroll,
      scrollProgress,
      isControlled,
      revealProgress,
      internalRevealed,
      scrollMode,
      scrollToProgress,
      onRevealChange,
      onProgressChange,
    ]);

    React.useImperativeHandle(
      ref,
      () => ({
        toggleReveal,
        setRevealed: (val: boolean) => scrollToProgress(val ? 1 : 0),
        scrollToProgress,
      }),
      [toggleReveal, scrollToProgress]
    );

    // Sync controlled slider changes to container scroll position when scrollReveal is active
    React.useEffect(() => {
      if (!useScroll || !isControlled || scrollMode !== "container") return;
      const el = scrollerRef.current;
      if (!el) return;
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      if (maxScroll <= 0) return;
      const currentRatio = el.scrollTop / maxScroll;
      if (Math.abs(currentRatio - revealProgress) > 0.02) {
        el.scrollTop = clamp01(revealProgress) * maxScroll;
        scrollTargetRef.current = clamp01(revealProgress);
        scrollSmoothRef.current = clamp01(revealProgress);
        setScrollProgress(clamp01(revealProgress));
      }
    }, [useScroll, isControlled, revealProgress, scrollMode]);

    // Scroll listener (container or window)
    React.useEffect(() => {
      if (!useScroll || typeof window === "undefined") return;

      const updateScrollTarget = () => {
        if (scrollMode === "window") {
          const track = scrollerRef.current;
          if (!track) return;
          const rect = track.getBoundingClientRect();
          const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
          const next = clamp01(-rect.top / scrollable);
          scrollTargetRef.current = next;
        } else {
          const el = scrollerRef.current;
          if (!el) return;
          const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
          scrollTargetRef.current = clamp01(el.scrollTop / maxScroll);
        }
      };

      updateScrollTarget();
      const targetEl = scrollMode === "window" ? window : scrollerRef.current;
      if (!targetEl) return;

      targetEl.addEventListener("scroll", updateScrollTarget, { passive: true });
      window.addEventListener("resize", updateScrollTarget, { passive: true });
      return () => {
        targetEl.removeEventListener("scroll", updateScrollTarget);
        window.removeEventListener("resize", updateScrollTarget);
      };
    }, [useScroll, scrollMode]);

    // Perpetual sinusoidal drift + pointer parallax + smooth scroll scrub inertia
    React.useEffect(() => {
      if (typeof window === "undefined") return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let raf = 0;
      let isVisible = true;
      let isDisposed = false;
      const start = performance.now();
      let lastDriftMs = 0;

      const scheduleNext = () => {
        if (isDisposed || !isVisible || document.hidden || raf) return;
        raf = window.requestAnimationFrame(tick);
      };

      const tick = (now: number) => {
        raf = 0;
        if (isDisposed || !isVisible || document.hidden) return;

        let scrubbing = false;
        // Scrub inertia (mirrors GSAP scrub: 2.5 feel)
        if (useScroll) {
          const diff = scrollTargetRef.current - scrollSmoothRef.current;
          if (Math.abs(diff) > 0.0005) {
            scrubbing = true;
            scrollSmoothRef.current = reduced
              ? scrollTargetRef.current
              : scrollSmoothRef.current + diff * 0.12;
            const rounded = Number(scrollSmoothRef.current.toFixed(4));
            setScrollProgress(rounded);
            onProgressChange?.(rounded);
          }
        }

        if (!reduced && (scrubbing || now - lastDriftMs >= 32)) {
          lastDriftMs = now;
          const t = ((now - start) / 1000) * Math.max(0, driftSpeed);
          const sm = pointerSmoothRef.current;
          const tg = pointerTargetRef.current;
          sm.x += (tg.x - sm.x) * 0.12;
          sm.y += (tg.y - sm.y) * 0.12;

          for (let i = 0; i < FLOATING_TAGS.length; i++) {
            const el = tagElsRef.current[i];
            if (!el) continue;
            const tag = FLOATING_TAGS[i];
            const phase = i * 1.17;
            const dx = Math.sin(t * 0.9 + phase) * (compact ? 6 : 11);
            const dy = Math.cos(t * 0.75 + phase * 0.8) * (compact ? 5 : 9);
            const px = -sm.x * parallaxStrength * tag.depth * (compact ? 0.45 : 1);
            const py = -sm.y * parallaxStrength * tag.depth * (compact ? 0.45 : 1);
            el.style.setProperty("--drift-x", `${(dx + px).toFixed(1)}px`);
            el.style.setProperty("--drift-y", `${(dy + py).toFixed(1)}px`);
          }
        }

        scheduleNext();
      };

      const io =
        typeof IntersectionObserver !== "undefined" && stageRef.current
          ? new IntersectionObserver(
              (entries) => {
                const entry = entries[0];
                isVisible = Boolean(entry?.isIntersecting);
                if (isVisible) {
                  scheduleNext();
                } else if (raf) {
                  window.cancelAnimationFrame(raf);
                  raf = 0;
                }
              },
              { rootMargin: "120px" }
            )
          : null;

      if (io && stageRef.current) io.observe(stageRef.current);

      const handleVis = () => {
        if (document.hidden) {
          if (raf) {
            window.cancelAnimationFrame(raf);
            raf = 0;
          }
        } else {
          scheduleNext();
        }
      };
      document.addEventListener("visibilitychange", handleVis);

      scheduleNext();
      return () => {
        isDisposed = true;
        if (raf) window.cancelAnimationFrame(raf);
        io?.disconnect();
        document.removeEventListener("visibilitychange", handleVis);
      };
    }, [driftSpeed, parallaxStrength, compact, useScroll, onProgressChange]);

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      pointerTargetRef.current.x = (e.clientX - rect.left) / rect.width - 0.5;
      pointerTargetRef.current.y = (e.clientY - rect.top) / rect.height - 0.5;
    };

    const handlePointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };

    const progress = clamp01(
      useScroll
        ? scrollProgress
        : isControlled
        ? revealProgress
        : internalRevealed
        ? 1
        : 0
    );

    const cw = compact ? 148 : 240;
    const ch = compact ? 178 : 284;
    const stageHeight = height ?? (compact ? 320 : 520);

    // Match original GSAP timeline proportions:
    // card grows 0 -> 0.65, tags pull 0 -> 0.5, headline fades 0.15 -> 0.55, photo opens 0.18 -> 1.0
    const cardEase = easeInOutPower2(clamp01(progress / 0.68));
    const tagPull = clamp01(progress / 0.48);
    const headlineOpacity = clamp01(1 - Math.max(0, progress - 0.12) / 0.35);
    const headlineY = -20 * clamp01(progress / 0.55);
    const photoT = clamp01((progress - 0.16) / 0.84);
    const photoEase = easeInOutPower2(photoT);
    const photoOpacity = clamp01(photoT * 1.6);
    const photoScale = 1.3 - 0.3 * photoEase;
    const insetX = (22 * (1 - photoEase)).toFixed(2);
    const insetY = (30 * (1 - photoEase)).toFixed(2);

    const headlineLines = headline.split("\n");
    const isSmoothAnim = !useScroll && !isControlled;

    const stageInner = (
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          position: useScroll ? "sticky" : "relative",
          top: 0,
          width: "100%",
          height: useScroll
            ? scrollMode === "window"
              ? "100vh"
              : stageHeight
            : stageHeight,
          overflow: "hidden",
          backgroundColor,
          backgroundImage: `linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`,
          backgroundSize: `${cw}px ${ch}px`,
          backgroundPosition: `calc(50% - ${cw / 2}px) calc(50% - ${ch / 2}px)`,
          fontFamily:
            '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          userSelect: "none",
        }}
      >
        {/* Floating Stoic / Studio Tags */}
        {showTags &&
          FLOATING_TAGS.map((tag, i) => {
            const curLeft = tag.left + (50 - tag.left) * tagPull;
            const curTop = tag.top + (50 - tag.top) * tagPull;
            const tagScale = 1 - 0.7 * tagPull;
            const tagOpacity = 1 - tagPull;

            return (
              <span
                key={tag.label}
                ref={(el) => {
                  tagElsRef.current[i] = el;
                }}
                style={{
                  position: "absolute",
                  left: `${curLeft.toFixed(2)}%`,
                  top: `${curTop.toFixed(2)}%`,
                  backgroundColor: tag.bg,
                  color: tag.color,
                  padding: compact ? "3px 6px" : "4px 9px",
                  borderRadius: 2,
                  whiteSpace: "nowrap",
                  fontFamily:
                    'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontWeight: 600,
                  fontSize: compact ? 8.5 : 11,
                  lineHeight: 1,
                  textTransform: "uppercase",
                  letterSpacing: "0.03em",
                  opacity: tagOpacity,
                  pointerEvents: "none",
                  zIndex: 1,
                  transform: `translate3d(var(--drift-x, 0px), var(--drift-y, 0px), 0) translate(${
                    tagPull > 0 ? "-50%, -50%" : "0, 0"
                  }) scale(${tagScale.toFixed(3)})`,
                  transition: isSmoothAnim
                    ? "left 700ms cubic-bezier(0.22, 1, 0.36, 1), top 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1)"
                    : "none",
                  display: compact && tag.hideSmall ? "none" : "inline-block",
                }}
              >
                {tag.label}
              </span>
            );
          })}

        {/* Central Reveal Card */}
        <div
          role="button"
          tabIndex={0}
          aria-label={progress > 0.5 ? "Collapse card reveal" : "Reveal card photo"}
          onClick={toggleReveal}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleReveal();
            }
          }}
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: `calc(${cw}px + (100% - ${cw}px) * ${cardEase})`,
            height: `calc(${ch}px + (100% - ${ch}px) * ${cardEase})`,
            transform: "translate(-50%, -50%)",
            backgroundColor: cardColor,
            color: inkColor,
            padding: compact ? 14 : `calc(18px + 22 * ${cardEase}px)`,
            zIndex: 3,
            cursor: "pointer",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
            transition: isSmoothAnim
              ? "width 780ms cubic-bezier(0.22, 1, 0.36, 1), height 780ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "none",
          }}
        >
          <h3
            style={{
              margin: 0,
              position: "relative",
              zIndex: 2,
              fontWeight: 500,
              fontSize: compact ? 13.5 : 17,
              lineHeight: 1.25,
              letterSpacing: "-0.015em",
              opacity: headlineOpacity,
              transform: `translateY(${headlineY.toFixed(1)}px)`,
              transition: isSmoothAnim
                ? "opacity 450ms ease, transform 550ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "none",
            }}
          >
            {headlineLines.map((line, idx) => (
              <React.Fragment key={idx}>
                {line}
                {idx < headlineLines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </h3>

          {/* Reveal Photo Layer */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 1,
              overflow: "hidden",
              opacity: photoOpacity,
              clipPath: `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}%)`,
              transform: `scale(${photoScale.toFixed(3)})`,
              transition: isSmoothAnim
                ? "opacity 700ms ease, clip-path 850ms cubic-bezier(0.22, 1, 0.36, 1), transform 900ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "none",
              pointerEvents: "none",
            }}
          >
            {imageSrc && (
              <img
                src={imageSrc}
                alt="Marble statue reveal"
                style={{
                  width: "100%",
                  height: "100%",
                  display: "block",
                  objectFit: "cover",
                  objectPosition: "60% 30%",
                }}
              />
            )}
          </div>

          <span
            style={{
              position: "absolute",
              left: compact ? 14 : 18,
              bottom: compact ? 12 : 14,
              zIndex: 2,
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontWeight: 600,
              fontSize: 10,
              color: progress > 0.5 ? "#ffffff" : inkColor,
              transition: "color 300ms ease",
            }}
          >
            {brandMark}
          </span>

          {/* 4 Corner Registration Marks */}
          {showMarks && (
            <>
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: 10,
                  height: 10,
                  backgroundColor: "#3fc1f0",
                  transform: `translate(-50%, -50%) scale(${(1 - cardEase * 0.5).toFixed(2)})`,
                  opacity: 1 - cardEase,
                  zIndex: 4,
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: "100%",
                  top: 0,
                  width: 10,
                  height: 10,
                  backgroundColor: "#f45fb0",
                  transform: `translate(-50%, -50%) scale(${(1 - cardEase * 0.5).toFixed(2)})`,
                  opacity: 1 - cardEase,
                  zIndex: 4,
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: "100%",
                  width: 10,
                  height: 10,
                  backgroundColor: "#b48cf5",
                  transform: `translate(-50%, -50%) scale(${(1 - cardEase * 0.5).toFixed(2)})`,
                  opacity: 1 - cardEase,
                  zIndex: 4,
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: "100%",
                  top: "100%",
                  width: 10,
                  height: 10,
                  backgroundColor: "#ff6a1a",
                  transform: `translate(-50%, -50%) scale(${(1 - cardEase * 0.5).toFixed(2)})`,
                  opacity: 1 - cardEase,
                  zIndex: 4,
                }}
              />
            </>
          )}
        </div>

        {/* Scroll hint pill */}
        {useScroll && progress < 0.08 && (
          <div
            style={{
              position: "absolute",
              right: 14,
              bottom: 14,
              zIndex: 5,
              padding: "5px 10px",
              borderRadius: 999,
              backgroundColor: "rgba(9, 9, 11, 0.72)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              color: "#e4e4e7",
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontSize: 10,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              pointerEvents: "none",
            }}
          >
            Scroll to reveal &darr;
          </div>
        )}
      </div>
    );

    if (!useScroll) {
      return (
        <div className={className} style={{ width: "100%", ...style }}>
          {stageInner}
        </div>
      );
    }

    if (scrollMode === "window") {
      return (
        <div
          ref={scrollerRef}
          className={className}
          style={{
            position: "relative",
            width: "100%",
            height: "280vh",
            ...style,
          }}
        >
          {stageInner}
        </div>
      );
    }

    return (
      <div
        ref={scrollerRef}
        className={className}
        style={{
          position: "relative",
          width: "100%",
          height: stageHeight,
          overflowY: "auto",
          overflowX: "hidden",
          ...style,
        }}
      >
        <div style={{ height: "280%", position: "relative" }}>{stageInner}</div>
      </div>
    );
  }
);
