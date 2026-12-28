import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import type {
  CameraMove,
  EnterPrimitive,
  ExitPrimitive,
  HandDrawnMark,
  ObjectKeyframe,
  ObjectTransform,
} from '../../../types/project';
import { PAPER_VOX_TOKENS } from '../config';

export type VisualStyleDelta = {
  opacity: number;
  translateX: number;
  translateY: number;
  scale: number;
  rotate: number;
  clipPath?: string;
};

const IDENTITY_DELTA: VisualStyleDelta = {
  opacity: 1,
  translateX: 0,
  translateY: 0,
  scale: 1,
  rotate: 0,
};

function computeProgress(
  frame: number,
  fps: number,
  startFrame: number,
  duration: number,
  delay = 0,
  easing: 'linear' | 'ease-out' | 'spring' = 'spring',
): number {
  const localFrame = frame - (startFrame + delay);
  const safeDur = Math.max(1, duration);
  if (localFrame <= 0) return 0;
  if (easing === 'spring') {
    return Math.min(
      1.15,
      spring({
        frame: localFrame,
        fps,
        durationInFrames: safeDur,
        config: { damping: 16, stiffness: 175, mass: 0.85 },
      }),
    );
  }
  const raw = Math.min(1, localFrame / safeDur);
  return easing === 'ease-out' ? Easing.out(Easing.cubic)(raw) : raw;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

// ---------------------------------------------------------------------------
// ENTER PRIMITIVE REGISTRY (Extensible — add new entries without rewriting engine)
// ---------------------------------------------------------------------------
export const ENTER_PRIMITIVES: Record<
  string,
  (p: number) => VisualStyleDelta
> = {
  fade: (p) => ({
    ...IDENTITY_DELTA,
    opacity: clamp01(p),
  }),
  'paper-unfold': (p) => {
    const c = clamp01(p);
    return {
      ...IDENTITY_DELTA,
      opacity: clamp01(p * 1.4),
      scale: 0.88 + c * 0.12,
      translateY: (1 - c) * 24,
      clipPath: `inset(${(1 - c) * 48}% 0% ${(1 - c) * 48}% 0%)`,
    };
  },
  'paper-tear': (p) => {
    const c = clamp01(p);
    return {
      ...IDENTITY_DELTA,
      opacity: clamp01(p * 1.5),
      translateY: (1 - c) * 20,
      rotate: (1 - c) * -3.5,
      clipPath: `inset(0% ${(1 - c) * 100}% 0% 0%)`,
    };
  },
  'clipping-reveal': (p) => {
    const c = clamp01(p);
    return {
      ...IDENTITY_DELTA,
      opacity: clamp01(p * 1.4),
      translateY: (1 - c) * 32,
      clipPath: `inset(${(1 - c) * 100}% 0% 0% 0%)`,
    };
  },
  'slide-card': (p) => ({
    ...IDENTITY_DELTA,
    opacity: clamp01(p * 1.4),
    translateX: (1 - p) * 110,
    rotate: (1 - p) * 3.0,
  }),
  'stamp-drop': (p) => ({
    ...IDENTITY_DELTA,
    opacity: clamp01(p * 1.6),
    translateY: (1 - p) * -65,
    scale: 1 + (1 - clamp01(p)) * 0.22,
    rotate: (1 - p) * -2.2,
  }),
  'peel-in': (p) => {
    const c = clamp01(p);
    return {
      ...IDENTITY_DELTA,
      opacity: clamp01(p * 1.4),
      translateX: (1 - c) * -75,
      rotate: (1 - c) * -6.0,
      scale: 0.94 + c * 0.06,
      clipPath: `polygon(0% 0%, ${c * 110}% 0%, ${Math.max(0, c * 100 - 12)}% 100%, 0% 100%)`,
    };
  },
  'zoom-snap': (p) => ({
    ...IDENTITY_DELTA,
    opacity: clamp01(p * 1.5),
    scale: 0.72 + p * 0.28,
  }),
};

export function evaluateEnter(
  enter: EnterPrimitive | undefined,
  frame: number,
  fps: number,
): VisualStyleDelta {
  if (!enter) return IDENTITY_DELTA;
  const p = computeProgress(frame, fps, enter.startFrame, enter.duration, enter.delay ?? 0, 'spring');
  const handler = ENTER_PRIMITIVES[enter.type] ?? ENTER_PRIMITIVES.fade;
  return handler(p);
}

// ---------------------------------------------------------------------------
// EXIT PRIMITIVE REGISTRY
// ---------------------------------------------------------------------------
export const EXIT_PRIMITIVES: Record<
  string,
  (p: number) => VisualStyleDelta
> = {
  fade: (p) => ({
    ...IDENTITY_DELTA,
    opacity: 1 - clamp01(p),
  }),
  'tear-away': (p) => {
    const c = clamp01(p);
    return {
      ...IDENTITY_DELTA,
      opacity: 1 - c,
      translateX: c * 95,
      rotate: c * 7.5,
      clipPath: `inset(0% 0% 0% ${c * 100}%)`,
    };
  },
  'fold-away': (p) => {
    const c = clamp01(p);
    return {
      ...IDENTITY_DELTA,
      opacity: 1 - c,
      scale: 1 - c * 0.14,
      clipPath: `inset(${c * 50}% 0% ${c * 50}% 0%)`,
    };
  },
  'slide-out': (p) => ({
    ...IDENTITY_DELTA,
    opacity: 1 - clamp01(p),
    translateX: -clamp01(p) * 140,
    rotate: -clamp01(p) * 3,
  }),
  'drop-out': (p) => ({
    ...IDENTITY_DELTA,
    opacity: 1 - clamp01(p),
    translateY: clamp01(p) * 90,
    scale: 1 - clamp01(p) * 0.08,
  }),
};

export function evaluateExit(
  exit: ExitPrimitive | undefined,
  frame: number,
  fps: number,
): VisualStyleDelta {
  if (!exit) return IDENTITY_DELTA;
  const start = exit.startFrame + (exit.delay ?? 0);
  if (frame < start) return IDENTITY_DELTA;
  const p = computeProgress(frame, fps, exit.startFrame, exit.duration, exit.delay ?? 0, 'ease-out');
  const handler = EXIT_PRIMITIVES[exit.type] ?? EXIT_PRIMITIVES.fade;
  return handler(p);
}

// ---------------------------------------------------------------------------
// CAMERA PRIMITIVE REGISTRY (Supports single or stacked beat-level moves)
// ---------------------------------------------------------------------------
export const CAMERA_PRIMITIVES: Record<
  string,
  (p: number, from?: number, to?: number, focusX?: number, focusY?: number) => { scale: number; x: number; y: number; rotate: number }
> = {
  static: () => ({ scale: 1, x: 0, y: 0, rotate: 0 }),
  'push-in': (p, from = 1, to = 1.14) => ({
    scale: from + (to - from) * p,
    x: 0,
    y: 0,
    rotate: 0,
  }),
  'pull-out': (p, from = 1.16, to = 1) => ({
    scale: from + (to - from) * p,
    x: 0,
    y: 0,
    rotate: 0,
  }),
  'pan-left': (p, from = 40, to = -40) => ({
    scale: 1.04,
    x: from + (to - from) * p,
    y: 0,
    rotate: 0,
  }),
  'pan-right': (p, from = -40, to = 40) => ({
    scale: 1.04,
    x: from + (to - from) * p,
    y: 0,
    rotate: 0,
  }),
  'parallax-drift': (p, from = -18, to = 18) => ({
    scale: 1.04 + p * 0.04,
    x: from + (to - from) * p,
    y: Math.sin(p * Math.PI) * -10,
    rotate: (p - 0.5) * 0.8,
  }),
  'focus-zoom': (p, from = 1, to = 1.32, focusX = 0, focusY = 0) => {
    const s = from + (to - from) * p;
    return {
      scale: s,
      x: -focusX * p * 0.72,
      y: -focusY * p * 0.72,
      rotate: 0,
    };
  },
};

export function evaluateCamera(
  camera: CameraMove | CameraMove[] | undefined,
  frame: number,
  fps: number,
): { scale: number; x: number; y: number; rotate: number } {
  const moves = !camera ? [] : Array.isArray(camera) ? camera : [camera];
  let scale = 1;
  let x = 0;
  let y = 0;
  let rotate = 0;

  for (const move of moves) {
    const start = move.startFrame + (move.delay ?? 0);
    if (frame < start) continue;
    const p = clamp01(computeProgress(frame, fps, move.startFrame, move.duration, move.delay ?? 0, 'ease-out'));
    const handler = CAMERA_PRIMITIVES[move.type] ?? CAMERA_PRIMITIVES.static;
    const res = handler(p, move.from, move.to, move.focusX, move.focusY);
    scale *= res.scale;
    x += res.x;
    y += res.y;
    rotate += res.rotate;
  }

  return { scale, x, y, rotate };
}

// ---------------------------------------------------------------------------
// KEYFRAME INTERPOLATOR (Continuous object motion after enter / before exit)
// ---------------------------------------------------------------------------
export function evaluateKeyframes(
  keyframes: ObjectKeyframe[] | undefined,
  frame: number,
  base: { x: number; y: number; scale: number; rotate: number; opacity: number },
): { x: number; y: number; scale: number; rotate: number; opacity: number } {
  if (!keyframes || keyframes.length === 0) return base;
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);

  const interpProp = (key: 'x' | 'y' | 'scale' | 'rotate' | 'opacity', fallback: number) => {
    const pts = sorted.filter((k) => typeof k[key] === 'number');
    if (pts.length === 0) return fallback;
    if (pts.length === 1) return pts[0][key] as number;
    return interpolate(
      frame,
      pts.map((pt) => pt.frame),
      pts.map((pt) => pt[key] as number),
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
    );
  };

  return {
    x: interpProp('x', base.x),
    y: interpProp('y', base.y),
    scale: interpProp('scale', base.scale),
    rotate: interpProp('rotate', base.rotate),
    opacity: interpProp('opacity', base.opacity),
  };
}

// ---------------------------------------------------------------------------
// OBJECT TRANSFORMATION EVALUATOR
// ---------------------------------------------------------------------------
export function evaluateTransformProgress(
  transform: ObjectTransform,
  frame: number,
  fps: number,
): number {
  const start = transform.startFrame + (transform.delay ?? 0);
  if (frame < start) return 0;
  return clamp01(
    computeProgress(
      frame,
      fps,
      transform.startFrame,
      transform.duration,
      transform.delay ?? 0,
      transform.easing ?? 'ease-out',
    ),
  );
}

// ---------------------------------------------------------------------------
// HAND-DRAWN MARK OVERLAYS (Target-based SVG strokes)
// ---------------------------------------------------------------------------
export const HandDrawnMarkOverlay: React.FC<{
  mark: HandDrawnMark;
  width: number;
  height: number;
  frame: number;
  fps: number;
}> = ({ mark, width, height, frame, fps }) => {
  const start = mark.startFrame + (mark.delay ?? 0);
  if (frame < start) return null;

  const p = clamp01(computeProgress(frame, fps, mark.startFrame, mark.duration, mark.delay ?? 0, 'ease-out'));
  const stroke = mark.color ?? PAPER_VOX_TOKENS.redInk;
  const sw = mark.strokeWidth ?? 7;

  const w = Math.max(80, width);
  const h = Math.max(60, height);

  switch (mark.type) {
    case 'red-circle': {
      const rx = w * 0.56;
      const ry = h * 0.56;
      const perim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
      return (
        <svg
          width={w + 48}
          height={h + 48}
          viewBox={`0 0 ${w + 48} ${h + 48}`}
          style={{ position: 'absolute', left: -24, top: -24, pointerEvents: 'none', overflow: 'visible', zIndex: 40 }}
        >
          <ellipse
            cx={(w + 48) / 2}
            cy={(h + 48) / 2}
            rx={rx}
            ry={ry}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={perim}
            strokeDashoffset={perim * (1 - p)}
            transform={`rotate(-2 ${(w + 48) / 2} ${(h + 48) / 2})`}
          />
        </svg>
      );
    }
    case 'underline': {
      const len = w * 1.1;
      return (
        <svg
          width={w}
          height={34}
          viewBox={`0 0 ${w} 34`}
          style={{ position: 'absolute', left: 0, bottom: -26, pointerEvents: 'none', overflow: 'visible', zIndex: 40 }}
        >
          <path
            d={
              mark.direction === 'rtl'
                ? `M ${w - 8} 16 Q ${w * 0.5} 4, 8 18`
                : `M 8 16 Q ${w * 0.5} 4, ${w - 8} 18`
            }
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={len}
            strokeDashoffset={len * (1 - p)}
          />
        </svg>
      );
    }
    case 'red-arrow': {
      const len = 180;
      return (
        <svg
          width={140}
          height={120}
          viewBox="0 0 140 120"
          style={{ position: 'absolute', right: -105, top: -64, pointerEvents: 'none', overflow: 'visible', zIndex: 40 }}
        >
          <path
            d="M 130 12 Q 68 30, 22 92"
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={len}
            strokeDashoffset={len * (1 - p)}
          />
          {p > 0.72 ? (
            <path
              d="M 18 66 L 22 94 L 50 86"
              fill="none"
              stroke={stroke}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
        </svg>
      );
    }
    case 'cross-out': {
      const diag = Math.hypot(w, h);
      const p1 = clamp01(p * 2);
      const p2 = clamp01((p - 0.5) * 2);
      return (
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible', zIndex: 40 }}
        >
          <line
            x1={12}
            y1={12}
            x2={w - 12}
            y2={h - 12}
            stroke={stroke}
            strokeWidth={sw + 2}
            strokeLinecap="round"
            strokeDasharray={diag}
            strokeDashoffset={diag * (1 - p1)}
          />
          <line
            x1={w - 12}
            y1={12}
            x2={12}
            y2={h - 12}
            stroke={stroke}
            strokeWidth={sw + 2}
            strokeLinecap="round"
            strokeDasharray={diag}
            strokeDashoffset={diag * (1 - p2)}
          />
        </svg>
      );
    }
    case 'highlighter-sweep': {
      return (
        <div
          style={{
            position: 'absolute',
            left: -10,
            right: -10,
            top: '20%',
            height: '58%',
            width: `${p * 100}%`,
            backgroundColor: mark.color ?? 'rgba(253, 224, 71, 0.36)',
            borderRadius: 8,
            pointerEvents: 'none',
            zIndex: 35,
            mixBlendMode: 'multiply',
          }}
        />
      );
    }
    case 'bracket': {
      const len = h + 60;
      return (
        <svg
          width={32}
          height={h + 16}
          viewBox={`0 0 32 ${h + 16}`}
          style={{ position: 'absolute', left: -38, top: -8, pointerEvents: 'none', overflow: 'visible', zIndex: 40 }}
        >
          <path
            d={`M 28 4 L 8 4 L 8 ${h + 12} L 28 ${h + 12}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={len}
            strokeDashoffset={len * (1 - p)}
          />
        </svg>
      );
    }
    default:
      // Graceful fallback for unknown mark types
      return null;
  }
};
