import React, { useState } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type {
  CompositionObject,
  MotionSequence,
  ObjectTransform,
} from '../../../types/project';
import { PAPER_VOX_TOKENS } from '../config';
import { TapeStrip } from '../components/PaperPrimitives';
import {
  evaluateCamera,
  evaluateEnter,
  evaluateExit,
  evaluateKeyframes,
  evaluateTransformProgress,
  HandDrawnMarkOverlay,
} from './primitives';

function resolveAssetUrl(src: string | undefined, project?: string): string | null {
  if (!src) return null;
  if (src.startsWith('asset:')) {
    const rel = src.slice('asset:'.length).replace(/^\/+/, '');
    return staticFile(project ? `projects/${project}/assets/${rel}` : `assets/${rel}`);
  }
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }
  return staticFile(project ? `projects/${project}/${src.replace(/^\/+/, '')}` : src.replace(/^\/+/, ''));
}

const SafePaperImage: React.FC<{
  src: string | null;
  alt: string;
  isDark: boolean;
}> = ({ src, alt, isDark }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    // Graceful fallback when an asset is missing or fails to load
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: isDark ? '#292524' : PAPER_VOX_TOKENS.kraftCard,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          textAlign: 'center',
          color: isDark ? '#fafaf9' : PAPER_VOX_TOKENS.ink,
          fontSize: 28,
          fontWeight: 800,
        }}
      >
        {alt}
      </div>
    );
  }

  return (
    <Img
      src={src}
      onError={() => setFailed(true)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
  );
};

function findObjectById(list: CompositionObject[], id: string): CompositionObject | undefined {
  for (const obj of list) {
    if (obj.id === id) return obj;
    if (obj.children) {
      const nested = findObjectById(obj.children, id);
      if (nested) return nested;
    }
  }
  return undefined;
}

const CompositionObjectView: React.FC<{
  obj: CompositionObject;
  allObjects: CompositionObject[];
  sequence: MotionSequence;
  project?: string;
  defaultDark: boolean;
  frame: number;
  fps: number;
}> = ({ obj, allObjects, sequence, project, defaultDark, frame, fps }) => {
  const isDark = obj.dark ?? defaultDark;
  const height = obj.height ?? Math.round(obj.width * 0.68);

  // Layer 2: Enter (object-level overrides sequence-level default)
  const enterSpec = obj.enter ?? (sequence.enter?.target === obj.id || !sequence.enter?.target ? sequence.enter : undefined);
  const enterDelta = evaluateEnter(enterSpec, frame, fps);

  // Layer 6: Exit
  const exitSpec = obj.exit ?? (sequence.exit?.target === obj.id || !sequence.exit?.target ? sequence.exit : undefined);
  const exitDelta = evaluateExit(exitSpec, frame, fps);

  // Keyframe continuous motion
  const kf = evaluateKeyframes(obj.keyframes, frame, {
    x: obj.x ?? 0,
    y: obj.y ?? 0,
    scale: obj.scale ?? 1,
    rotate: obj.rotate ?? 0,
    opacity: obj.opacity ?? 1,
  });

  // Layer 5: Object-to-object transformations affecting this object
  let x = kf.x + enterDelta.translateX + exitDelta.translateX;
  let y = kf.y + enterDelta.translateY + exitDelta.translateY;
  let scale = kf.scale * enterDelta.scale * exitDelta.scale;
  let rotate = kf.rotate + enterDelta.rotate + exitDelta.rotate;
  let opacity = kf.opacity * enterDelta.opacity * exitDelta.opacity;
  let clipPath = exitDelta.clipPath ?? enterDelta.clipPath;
  let zIndex = obj.zIndex ?? 10;

  const transforms: ObjectTransform[] = sequence.transforms ?? [];
  for (const tr of transforms) {
    const isFrom = tr.fromTarget === obj.id;
    const isTo = tr.toTarget === obj.id;
    if (!isFrom && !isTo) continue;

    const p = evaluateTransformProgress(tr, frame, fps);
    if (p <= 0 && isTo) {
      opacity = 0;
      continue;
    }

    const fromObj = findObjectById(allObjects, tr.fromTarget);
    const toObj = findObjectById(allObjects, tr.toTarget);

    if (tr.alignMode === 'match-center' && fromObj && toObj && isTo) {
      x = fromObj.x ?? 0;
      y = fromObj.y ?? 0;
    }

    if (tr.type === 'tear-reveal') {
      if (isFrom) {
        if (tr.layering === 'from-on-top-peel') {
          zIndex = Math.max(zIndex, 25);
          clipPath = `inset(0% 0% 0% ${p * 100}%)`;
        } else {
          opacity *= 1 - p * 0.9;
          clipPath = `inset(0% ${p * 100}% 0% 0%)`;
        }
      }
      if (isTo) {
        zIndex = tr.layering === 'to-on-top' ? Math.max(zIndex, 26) : Math.min(zIndex, 18);
        opacity *= Math.min(1, p * 1.4);
        scale *= 0.94 + p * 0.06;
      }
    } else if (tr.type === 'peel-swap') {
      if (isFrom) {
        zIndex = Math.max(zIndex, 25);
        rotate += p * 10;
        x += p * 120;
        opacity *= 1 - p;
      }
      if (isTo) {
        opacity *= Math.min(1, p * 1.3);
        scale *= 0.92 + p * 0.08;
      }
    } else if (tr.type === 'unfold-into') {
      if (isFrom) {
        opacity *= 1 - p;
        clipPath = `inset(${p * 50}% 0% ${p * 50}% 0%)`;
      }
      if (isTo) {
        opacity *= Math.min(1, p * 1.4);
        clipPath = `inset(${(1 - p) * 50}% 0% ${(1 - p) * 50}% 0%)`;
      }
    } else if (tr.type === 'zoom-morph') {
      if (isFrom) {
        opacity *= 1 - p;
        scale *= 1 + p * 0.35;
      }
      if (isTo) {
        opacity *= Math.min(1, p * 1.4);
        scale *= 0.72 + p * 0.28;
      }
    } else {
      // cross-dissolve fallback
      if (isFrom) opacity *= 1 - p;
      if (isTo) opacity *= p;
    }
  }

  // Layer 4: Target-based hand-drawn marks bound to this object
  const targetMarks = (sequence.marks ?? []).filter((m) => m.target === obj.id);

  const wrapperStyle: React.CSSProperties = {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: obj.width,
    height,
    marginLeft: -obj.width / 2,
    marginTop: -height / 2,
    opacity: Math.max(0, Math.min(1, opacity)),
    zIndex,
    transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
    clipPath,
    willChange: 'transform, opacity',
  };

  const renderInner = () => {
    switch (obj.kind) {
      case 'group':
        return (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {(obj.children ?? []).map((child) => (
              <CompositionObjectView
                key={child.id}
                obj={child}
                allObjects={allObjects}
                sequence={sequence}
                project={project}
                defaultDark={isDark}
                frame={frame}
                fps={fps}
              />
            ))}
          </div>
        );
      case 'image':
      case 'photo': {
        const url = resolveAssetUrl(obj.src, project);
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              padding: obj.kind === 'photo' ? '18px 18px 42px' : 14,
              backgroundColor: obj.bgColor ?? '#fbf6ea',
              border: '1.5px solid rgba(92, 74, 52, 0.28)',
              boxShadow: '0 14px 32px rgba(45, 34, 20, 0.24), 0 3px 8px rgba(28, 25, 23, 0.14)',
              borderRadius: 3,
              position: 'relative',
              boxSizing: 'border-box',
            }}
          >
            {obj.tape ? (
              <>
                <TapeStrip width={120} rotate={-36} style={{ position: 'absolute', top: -10, left: -32, zIndex: 5 }} />
                <TapeStrip width={120} rotate={34} style={{ position: 'absolute', bottom: -10, right: -30, zIndex: 5 }} />
              </>
            ) : null}
            <div style={{ width: '100%', height: '100%', overflow: 'hidden', borderRadius: 2 }}>
              <SafePaperImage src={url} alt={obj.text ?? obj.id} isDark={false} />
            </div>
          </div>
        );
      }
      case 'newspaper':
      case 'clipping':
      case 'document': {
        const url = resolveAssetUrl(obj.src, project);
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              padding: 28,
              backgroundColor: obj.bgColor ?? '#f2e8d2',
              border: '1.5px solid rgba(92, 74, 52, 0.34)',
              boxShadow: '0 12px 26px rgba(45, 34, 20, 0.22), 0 2px 6px rgba(28, 25, 23, 0.12)',
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              boxSizing: 'border-box',
              backgroundImage:
                obj.kind === 'document'
                  ? 'repeating-linear-gradient(to bottom, transparent 0px, transparent 40px, rgba(37,99,235,0.12) 41px)'
                  : undefined,
            }}
          >
            {obj.tape ? (
              <>
                <TapeStrip width={115} rotate={-30} style={{ position: 'absolute', top: -12, left: -24, zIndex: 5 }} />
                <TapeStrip width={115} rotate={28} style={{ position: 'absolute', top: -10, right: -22, zIndex: 5 }} />
              </>
            ) : null}
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2, textTransform: 'uppercase', color: PAPER_VOX_TOKENS.mutedInk, borderBottom: `2px solid ${PAPER_VOX_TOKENS.ink}`, paddingBottom: 8 }}>
              {obj.kind === 'newspaper' ? 'ARCHIVE EDITION' : obj.kind === 'document' ? 'FIELD DOCUMENT' : 'PRESS CLIPPING'}
            </div>
            {obj.text ? (
              <div style={{ fontSize: 38, fontWeight: 900, color: PAPER_VOX_TOKENS.ink, lineHeight: 1.25 }}>
                {obj.text}
              </div>
            ) : null}
            {url ? (
              <div style={{ flex: 1, overflow: 'hidden', borderRadius: 4, border: `2px solid ${PAPER_VOX_TOKENS.ink}` }}>
                <SafePaperImage src={url} alt={obj.text ?? obj.id} isDark={false} />
              </div>
            ) : obj.subtext ? (
              <div style={{ fontSize: 26, fontWeight: 700, color: PAPER_VOX_TOKENS.mutedInk, lineHeight: 1.35 }}>
                {obj.subtext}
              </div>
            ) : null}
          </div>
        );
      }
      case 'map': {
        const url = resolveAssetUrl(obj.src, project);
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#ede4cf',
              border: `3px solid ${PAPER_VOX_TOKENS.ink}`,
              boxShadow: `10px 10px 0 ${PAPER_VOX_TOKENS.ink}`,
              borderRadius: 8,
              backgroundImage:
                'linear-gradient(to right, rgba(28,25,23,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,25,23,0.12) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {url ? (
              <SafePaperImage src={url} alt={obj.text ?? 'Map'} isDark={false} />
            ) : (
              <div style={{ fontSize: 34, fontWeight: 900, color: PAPER_VOX_TOKENS.ink }}>{obj.text ?? 'Location Map'}</div>
            )}
          </div>
        );
      }
      case 'chart': {
        const rows = obj.chartData ?? [];
        const maxVal = Math.max(1, ...rows.map((r) => r.value));
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              padding: 28,
              backgroundColor: PAPER_VOX_TOKENS.whiteCard,
              border: `3px solid ${PAPER_VOX_TOKENS.ink}`,
              boxShadow: `10px 10px 0 ${PAPER_VOX_TOKENS.ink}`,
              borderRadius: 10,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              boxSizing: 'border-box',
            }}
          >
            {obj.text ? <div style={{ fontSize: 30, fontWeight: 900, color: PAPER_VOX_TOKENS.ink }}>{obj.text}</div> : null}
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: 18 }}>
              {rows.map((r, rIdx) => (
                <div key={rIdx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end' }}>
                  <div
                    style={{
                      width: '100%',
                      height: `${Math.max(10, (r.value / maxVal) * 85)}%`,
                      backgroundColor: r.color ?? (rIdx % 2 === 0 ? PAPER_VOX_TOKENS.yellowMarker : PAPER_VOX_TOKENS.redInk),
                      border: `2.5px solid ${PAPER_VOX_TOKENS.ink}`,
                      borderRadius: 6,
                    }}
                  />
                  <div style={{ fontSize: 20, fontWeight: 900, color: PAPER_VOX_TOKENS.ink, textAlign: 'center' }}>{r.label}</div>
                </div>
              ))}
            </div>
          </div>
        );
      }
      case 'svg':
        return (
          <div
            style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            dangerouslySetInnerHTML={{ __html: obj.svg ?? '' }}
          />
        );
      case 'shape':
        if (obj.shape === 'tape') return <TapeStrip width={obj.width} rotate={obj.rotate ?? -3} />;
        if (obj.shape === 'pin') {
          return (
            <div
              style={{
                width: obj.width,
                height: obj.width,
                borderRadius: '50%',
                backgroundColor: obj.accentColor ?? PAPER_VOX_TOKENS.redInk,
                border: `3px solid ${PAPER_VOX_TOKENS.ink}`,
                boxShadow: '3px 5px 0 rgba(28,25,23,0.45)',
              }}
            />
          );
        }
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: obj.bgColor ?? PAPER_VOX_TOKENS.yellowMarker,
              border: `2.5px solid ${PAPER_VOX_TOKENS.ink}`,
              borderRadius: obj.shape === 'circle' ? '50%' : obj.shape === 'pill' ? 999 : 8,
            }}
          />
        );
      case 'stamp': {
        const ink = obj.accentColor ?? '#991b1b';
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `6px solid ${ink}`,
              borderRadius: 6,
              padding: 8,
              backgroundColor: 'rgba(153, 27, 27, 0.06)',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                border: `2px dashed ${ink}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                fontSize: 42,
                fontWeight: 900,
                letterSpacing: 4,
                textTransform: 'uppercase',
                color: ink,
                opacity: 0.88,
                padding: '0 16px',
              }}
            >
              {obj.text ?? 'ARCHIVE'}
            </div>
          </div>
        );
      }
      case 'string-network': {
        const pins = obj.pins ?? [];
        const edges = obj.edges ?? [];
        const cx = obj.width / 2;
        const cy = height / 2;
        const start = obj.enter?.startFrame ?? 0;
        const drawDur = Math.max(18, obj.enter?.duration ?? 36);
        const localF = Math.max(0, frame - start);
        const p = Math.min(1, localF / drawDur);
        return (
          <svg
            width={obj.width}
            height={height}
            viewBox={`0 0 ${obj.width} ${height}`}
            style={{ position: 'relative', overflow: 'visible', pointerEvents: 'none' }}
          >
            {edges.map(([aIdx, bIdx], eIdx) => {
              const a = pins[aIdx];
              const b = pins[bIdx];
              if (!a || !b) return null;
              const edgeDelay = (eIdx / Math.max(1, edges.length)) * 0.55;
              const ep = Math.max(0, Math.min(1, (p - edgeDelay) / 0.45));
              const len = Math.hypot(b.x - a.x, b.y - a.y);
              return (
                <line
                  key={`edge-${eIdx}`}
                  x1={cx + a.x}
                  y1={cy + a.y}
                  x2={cx + b.x}
                  y2={cy + b.y}
                  stroke={obj.accentColor ?? '#991b1b'}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - ep)}
                  style={{ filter: 'drop-shadow(1px 3px 2px rgba(45,34,20,0.28))' }}
                />
              );
            })}
            {pins.map((pin, pIdx) => {
              const pinDelay = (pIdx / Math.max(1, pins.length)) * 0.35;
              const pp = Math.max(0, Math.min(1, (p - pinDelay) / 0.25));
              return (
                <g key={`pin-${pIdx}`} opacity={pp}>
                  <circle cx={cx + pin.x + 2} cy={cy + pin.y + 4} r={14 * pp} fill="rgba(28,25,23,0.28)" />
                  <circle
                    cx={cx + pin.x}
                    cy={cy + pin.y}
                    r={14 * pp}
                    fill={pin.color ?? '#b91c1c'}
                    stroke="#292524"
                    strokeWidth={2.5}
                  />
                  <circle cx={cx + pin.x - 4} cy={cy + pin.y - 4} r={4 * pp} fill="rgba(255,255,255,0.45)" />
                </g>
              );
            })}
          </svg>
        );
      }
      case 'route': {
        const pts = obj.points ?? [];
        if (pts.length < 2) return null;
        const cx = obj.width / 2;
        const cy = height / 2;
        const d = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${cx + pt.x} ${cy + pt.y}`).join(' ');
        const totalLen = pts.reduce((acc, pt, i) => {
          if (i === 0) return 0;
          return acc + Math.hypot(pt.x - pts[i - 1].x, pt.y - pts[i - 1].y);
        }, 0);
        const start = obj.enter?.startFrame ?? 0;
        const dur = Math.max(18, obj.enter?.duration ?? 40);
        const p = Math.max(0, Math.min(1, (frame - start) / dur));
        const end = pts[pts.length - 1];
        return (
          <svg width={obj.width} height={height} viewBox={`0 0 ${obj.width} ${height}`} style={{ overflow: 'visible', pointerEvents: 'none' }}>
            <path d={d} fill="none" stroke="rgba(153,27,27,0.22)" strokeWidth={8} strokeDasharray="10 10" strokeLinecap="round" />
            <path
              d={d}
              fill="none"
              stroke={obj.accentColor ?? '#991b1b'}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={totalLen}
              strokeDashoffset={totalLen * (1 - p)}
            />
            {p > 0.85 ? (
              <circle cx={cx + end.x} cy={cy + end.y} r={14} fill="#b91c1c" stroke="#292524" strokeWidth={2.5} />
            ) : null}
          </svg>
        );
      }
      case 'unit-grid': {
        const total = Math.max(1, Math.min(80, obj.totalUnits ?? 40));
        const active = Math.max(0, Math.min(total, obj.activeUnits ?? Math.round(total * 0.3)));
        const cols = obj.gridCols ?? 8;
        const start = obj.enter?.startFrame ?? 0;
        const dur = Math.max(16, obj.enter?.duration ?? 40);
        const p = Math.max(0, Math.min(1, (frame - start) / dur));
        const visibleCount = Math.ceil(total * p);
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              padding: 24,
              backgroundColor: obj.bgColor ?? '#f6eedb',
              border: '1.5px solid rgba(92,74,52,0.32)',
              boxShadow: '0 10px 24px rgba(45,34,20,0.2)',
              borderRadius: 4,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              boxSizing: 'border-box',
            }}
          >
            {obj.text ? (
              <div style={{ fontSize: 28, fontWeight: 900, color: '#292524', textAlign: 'center', letterSpacing: 1 }}>
                {obj.text}
              </div>
            ) : null}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 10, justifyItems: 'center', alignItems: 'center', flex: 1 }}>
              {Array.from({ length: total }).map((_, i) => {
                const show = i < visibleCount;
                const isAct = i < active;
                return (
                  <div
                    key={i}
                    style={{
                      width: 28,
                      height: 36,
                      borderRadius: '14px 14px 4px 4px',
                      backgroundColor: isAct ? obj.accentColor ?? '#991b1b' : '#57534e',
                      opacity: show ? (isAct ? 0.96 : 0.45) : 0.08,
                      transform: show ? 'scale(1)' : 'scale(0.6)',
                      boxShadow: show ? '1px 2px 3px rgba(28,25,23,0.22)' : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>
        );
      }
      case 'note':
      default:
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              padding: 34,
              backgroundColor: obj.bgColor ?? '#fbf5e6',
              border: '1.5px solid rgba(92, 74, 52, 0.34)',
              boxShadow: '0 10px 24px rgba(45, 34, 20, 0.2), 0 2px 6px rgba(28, 25, 23, 0.1)',
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              fontSize: 42,
              fontWeight: 900,
              color: isDark ? '#fafaf9' : '#1c1917',
              lineHeight: 1.32,
              boxSizing: 'border-box',
              whiteSpace: 'pre-line',
            }}
          >
            {obj.tape ? (
              <TapeStrip width={115} rotate={-2} style={{ position: 'absolute', top: -14, left: '50%', marginLeft: -57, zIndex: 5 }} />
            ) : null}
            {obj.text ?? ''}
          </div>
        );
    }
  };

  return (
    <div style={wrapperStyle}>
      {renderInner()}
      {targetMarks.map((mark, mIdx) => (
        <HandDrawnMarkOverlay
          key={`${obj.id}-mark-${mIdx}`}
          mark={mark}
          width={obj.width}
          height={height}
          frame={frame}
          fps={fps}
        />
      ))}
    </div>
  );
};

/**
 * Deterministic 6-layer composable motion orchestrator for paper-vox.
 * Executes pure JSON instructions without guessing topic meaning or choosing random animations.
 */
export const MotionSequenceStage: React.FC<{
  sequence: MotionSequence;
  isDark: boolean;
  project?: string;
}> = ({ sequence, isDark, project }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const objects = sequence.composition ?? [];
  const cam = evaluateCamera(sequence.camera, frame, fps);
  const stageMarks = (sequence.marks ?? []).filter((m) => !m.target);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transform: `translate(${cam.x}px, ${cam.y}px) rotate(${cam.rotate}deg) scale(${cam.scale})`,
          willChange: 'transform',
        }}
      >
        {objects.map((obj) => (
          <CompositionObjectView
            key={obj.id}
            obj={obj}
            allObjects={objects}
            sequence={sequence}
            project={project}
            defaultDark={isDark}
            frame={frame}
            fps={fps}
          />
        ))}
        {stageMarks.map((mark, mIdx) => (
          <div
            key={`stage-mark-${mIdx}`}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 720,
              height: 460,
              marginLeft: -360,
              marginTop: -230,
              pointerEvents: 'none',
            }}
          >
            <HandDrawnMarkOverlay mark={mark} width={720} height={460} frame={frame} fps={fps} />
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
