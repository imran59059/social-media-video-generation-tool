import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AlertTriangle,
  Check,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { ScenePayload } from '../../../types/project';
import { HOLO_3D_TOKENS } from '../config';
import {
  HoloEnergyBeams,
  HoloGlassCard,
  HoloHeadline,
  HoloRadarChart,
  HoloRingGauge,
} from '../components/HoloPrimitives';

function slugifyAutoQuery(query: string): string {
  return query.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'icon';
}

function resolveHoloAsset(ref?: string, project?: string): { src: string; isVector: boolean } | null {
  if (!ref) return null;
  if (ref.startsWith('asset:')) {
    const rel = ref.slice('asset:'.length).replace(/^\/+/, '');
    return {
      src: staticFile(project ? `projects/${project}/assets/${rel}` : `assets/${rel}`),
      isVector: rel.toLowerCase().endsWith('.svg'),
    };
  }
  if (ref.startsWith('auto:')) {
    const filename = `auto-${slugifyAutoQuery(ref.slice('auto:'.length))}.svg`;
    return {
      src: staticFile(project ? `projects/${project}/assets/${filename}` : `assets/${filename}`),
      isVector: true,
    };
  }
  return null;
}

const HoloAssetNode: React.FC<{
  asset: { src: string; isVector: boolean };
  label?: string;
  accent: string;
  idx: number;
}> = ({ asset, label, accent, idx }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isFast = durationInFrames < fps * 1.6;
  const pop = spring({
    frame,
    fps,
    config: isFast ? { damping: 14, stiffness: 300, mass: 0.7 } : { damping: 16, stiffness: 150 },
  });
  const zoom = interpolate(frame, [0, Math.max(1, durationInFrames)], [0.95, 1.07], {
    extrapolateRight: 'clamp',
  });
  const rotY = idx % 2 === 0 ? -7 : 7;

  return (
    <HoloGlassCard
      accent={accent}
      rotateX={6}
      rotateY={rotY}
      floatPhase={idx * 1.3}
      style={{
        padding: asset.isVector ? '42px 46px' : '20px 20px 28px',
        opacity: Math.min(1, pop * 1.35),
        transform: `perspective(1200px) rotateX(6deg) rotateY(${rotY}deg) scale(${interpolate(pop, [0, 1], [0.84, 1])})`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
        {asset.isVector ? (
          <div
            style={{
              width: 280,
              height: 280,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${accent}33 0%, transparent 72%)`,
              border: `2px solid ${accent}aa`,
              boxShadow: `0 0 38px ${accent}55, inset 0 0 28px ${accent}22`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 46,
            }}
          >
            <Img
              src={asset.src}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transform: `scale(${zoom})`,
                filter: `brightness(0) invert(1) drop-shadow(0 0 12px ${accent})`,
              }}
            />
          </div>
        ) : (
          <div
            style={{
              width: 760,
              height: 450,
              borderRadius: 12,
              border: `1.5px solid ${accent}bb`,
              overflow: 'hidden',
              boxShadow: `0 0 26px ${accent}44`,
            }}
          >
            <Img
              src={asset.src}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${zoom})`,
              }}
            />
          </div>
        )}
        {label ? (
          <div
            style={{
              fontSize: asset.isVector ? 38 : 32,
              fontWeight: 900,
              color: '#ffffff',
              textAlign: 'center',
              textShadow: `0 0 16px ${accent}99`,
              maxWidth: 740,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </HoloGlassCard>
  );
};

export const HoloSceneRenderer: React.FC<{
  scene: ScenePayload;
  isProblem: boolean;
  project?: string;
}> = ({ scene, isProblem, project }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const accent = isProblem ? HOLO_3D_TOKENS.coral : HOLO_3D_TOKENS.cyan;

  switch (scene.type) {
    case 'hook': {
      const asset = resolveHoloAsset(scene.illustration, project);
      return (
        <AbsoluteFill style={{ padding: '200px 60px 260px', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
          <HoloEnergyBeams
            accent={accent}
            targets={[
              { x: 240, y: 780 },
              { x: 540, y: 680 },
              { x: 840, y: 780 },
            ]}
          />
          {scene.badge ? (
            <div
              style={{
                padding: '8px 26px',
                borderRadius: 99,
                border: `1.5px solid ${HOLO_3D_TOKENS.gold}`,
                backgroundColor: 'rgba(251, 191, 36, 0.14)',
                color: HOLO_3D_TOKENS.gold,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 2,
                boxShadow: `0 0 18px ${HOLO_3D_TOKENS.gold}55`,
                zIndex: 5,
              }}
            >
              {scene.badge}
            </div>
          ) : null}
          <HoloHeadline text={scene.headline} accent={accent} fontSize={58} />
          {asset ? (
            <HoloAssetNode asset={asset} label={scene.subtext} accent={accent} idx={0} />
          ) : (
            <HoloRingGauge value={92} label={scene.subtext ?? 'System Ready'} accent={accent} size={280} />
          )}
        </AbsoluteFill>
      );
    }

    case 'spotlight': {
      const hasBeats = Boolean(scene.beats && scene.beats.length > 0);
      const sceneAsset = resolveHoloAsset(scene.illustration, project);
      const totalBeats = hasBeats ? scene.beats!.length : 0;

      return (
        <AbsoluteFill style={{ padding: '190px 60px 260px', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <HoloEnergyBeams
            accent={accent}
            targets={[
              { x: 200, y: 860 },
              { x: 540, y: 720 },
              { x: 880, y: 860 },
            ]}
          />
          {scene.title ? <HoloHeadline text={scene.title} accent={accent} fontSize={52} /> : null}
          <div style={{ position: 'relative', width: 880, minHeight: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 5 }}>
            {hasBeats ? (
              scene.beats!.map((beat, idx) => {
                const from = Math.max(0, Math.round(beat.offsetSec * fps));
                const dur = Math.max(1, Math.round(beat.durationSec * fps));
                const beatAsset = resolveHoloAsset(beat.illustration, project);
                return (
                  <Sequence key={idx} from={from} durationInFrames={dur} layout="none">
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
                      {beatAsset ? (
                        <HoloAssetNode asset={beatAsset} label={beat.label} accent={idx % 2 === 1 ? HOLO_3D_TOKENS.gold : accent} idx={idx} />
                      ) : (
                        <HoloGlassCard accent={accent} rotateX={5} style={{ width: 820, padding: 44, textAlign: 'center' }}>
                          <div style={{ fontSize: 38, fontWeight: 900, color: '#ffffff' }}>
                            {beat.label ?? scene.subtitle ?? scene.title}
                          </div>
                        </HoloGlassCard>
                      )}
                      {totalBeats > 1 ? (
                        <div style={{ display: 'flex', gap: 10 }}>
                          {Array.from({ length: Math.min(totalBeats, 10) }).map((_, d) => {
                            const active = idx % 10 === d;
                            return (
                              <div
                                key={d}
                                style={{
                                  width: active ? 34 : 10,
                                  height: 10,
                                  borderRadius: 99,
                                  backgroundColor: active ? accent : 'rgba(255,255,255,0.22)',
                                  boxShadow: active ? `0 0 14px ${accent}` : 'none',
                                }}
                              />
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  </Sequence>
                );
              })
            ) : sceneAsset ? (
              <HoloAssetNode asset={sceneAsset} label={scene.subtitle ?? scene.title} accent={accent} idx={0} />
            ) : (
              <HoloRadarChart accent={accent} />
            )}
          </div>
        </AbsoluteFill>
      );
    }

    case 'comparison': {
      return (
        <AbsoluteFill style={{ padding: '195px 60px 260px', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <HoloEnergyBeams
            accent={accent}
            targets={[
              { x: 320, y: 760 },
              { x: 760, y: 1080 },
            ]}
          />
          <HoloHeadline text={scene.title} accent={accent} fontSize={50} />
          <div style={{ width: 900, display: 'flex', flexDirection: 'column', gap: 26, zIndex: 5 }}>
            {[
              { item: scene.left, color: scene.left.accent === 'red' ? HOLO_3D_TOKENS.coral : HOLO_3D_TOKENS.cyan, rotY: -6, phase: 0 },
              { item: scene.right, color: scene.right.accent === 'red' ? HOLO_3D_TOKENS.coral : HOLO_3D_TOKENS.emerald, rotY: 6, phase: 1.8 },
            ].map(({ item, color, rotY, phase }, idx) => (
              <HoloGlassCard key={idx} accent={color} rotateX={5} rotateY={rotY} floatPhase={phase} style={{ padding: '28px 34px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {item.accent === 'red' ? <X size={30} color={color} strokeWidth={3} /> : <Check size={30} color={color} strokeWidth={3} />}
                    <span style={{ fontSize: 32, fontWeight: 900, color: '#ffffff' }}>{item.title}</span>
                  </div>
                  {item.badge ? (
                    <span
                      style={{
                        padding: '4px 16px',
                        borderRadius: 99,
                        border: `1.5px solid ${color}`,
                        color,
                        fontSize: 20,
                        fontWeight: 900,
                      }}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                {item.points.map((pt, pIdx) => (
                  <div key={pIdx} style={{ fontSize: 26, fontWeight: 700, color: HOLO_3D_TOKENS.textMain, marginTop: 8 }}>
                    ▸ {pt}
                  </div>
                ))}
              </HoloGlassCard>
            ))}
          </div>
        </AbsoluteFill>
      );
    }

    case 'flow': {
      return (
        <AbsoluteFill style={{ padding: '195px 60px 260px', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <HoloHeadline text={scene.title} accent={accent} fontSize={52} />
          <div style={{ width: 880, display: 'flex', flexDirection: 'column', gap: 20, zIndex: 5 }}>
            {scene.steps.map((step, idx) => {
              const anim = spring({ frame: Math.max(0, frame - idx * 12), fps, config: { damping: 15, stiffness: 160 } });
              const stepColor = idx % 2 === 1 ? HOLO_3D_TOKENS.gold : accent;
              return (
                <HoloGlassCard
                  key={idx}
                  accent={stepColor}
                  rotateX={4}
                  floatPhase={idx}
                  style={{
                    padding: '22px 30px',
                    opacity: anim,
                    transform: `perspective(1200px) translateX(${interpolate(anim, [0, 1], [-40, 0])}px)`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2, color: stepColor }}>NODE 0{idx + 1}</div>
                      <div style={{ fontSize: 30, fontWeight: 900, color: '#ffffff' }}>{step.label}</div>
                      {step.description ? (
                        <div style={{ fontSize: 22, fontWeight: 600, color: HOLO_3D_TOKENS.textMuted }}>{step.description}</div>
                      ) : null}
                    </div>
                    <ShieldCheck size={34} color={stepColor} />
                  </div>
                </HoloGlassCard>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    }

    case 'stats': {
      return (
        <AbsoluteFill style={{ padding: '195px 60px 260px', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
          <HoloHeadline text={scene.title} accent={accent} fontSize={52} />
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 28, zIndex: 5 }}>
            {scene.stats.map((st, idx) => {
              const numeric = parseFloat(st.value.replace(/[^0-9.]/g, ''));
              const pct = Number.isFinite(numeric) ? Math.min(98, Math.max(25, numeric)) : 84;
              return (
                <HoloGlassCard key={idx} accent={idx % 2 === 1 ? HOLO_3D_TOKENS.gold : accent} rotateX={6} floatPhase={idx} style={{ padding: 26 }}>
                  <HoloRingGauge value={pct} label={`${st.value} • ${st.label}`} size={250} accent={idx % 2 === 1 ? HOLO_3D_TOKENS.gold : accent} />
                </HoloGlassCard>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    }

    case 'ui': {
      const half = frame >= durationInFrames * 0.45;
      return (
        <AbsoluteFill style={{ padding: '195px 60px 260px', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <HoloHeadline text={scene.header ?? scene.title ?? 'System HUD'} accent={accent} fontSize={50} />
          <HoloGlassCard accent={accent} rotateX={5} style={{ width: 900, padding: '30px 32px', zIndex: 5 }}>
            {scene.uiType === 'crm' && scene.rows ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {scene.rows.map((row, idx) => {
                  const done = half && Boolean(row.nextStatus);
                  const rowColor = done ? HOLO_3D_TOKENS.emerald : accent;
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '18px 22px',
                        borderRadius: 12,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        border: `1.5px solid ${rowColor}66`,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 28, fontWeight: 900, color: '#ffffff' }}>{row.name}</div>
                        <div style={{ fontSize: 20, fontWeight: 600, color: HOLO_3D_TOKENS.textMuted }}>{row.detail}</div>
                      </div>
                      <span style={{ fontSize: 22, fontWeight: 900, color: rowColor }}>
                        {done ? row.nextStatus : row.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : scene.uiType === 'dashboard' && scene.metrics ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                {scene.metrics.map((m, idx) => (
                  <div key={idx} style={{ padding: 22, borderRadius: 12, border: `1.5px solid ${accent}66`, backgroundColor: 'rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: HOLO_3D_TOKENS.textMuted }}>{m.label}</div>
                    <div style={{ fontSize: 44, fontWeight: 900, color: '#ffffff', textShadow: `0 0 14px ${accent}` }}>{m.value}</div>
                  </div>
                ))}
              </div>
            ) : scene.uiType === 'chat' && scene.messages ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {scene.messages.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      alignSelf: m.sender === 'bot' ? 'flex-end' : 'flex-start',
                      maxWidth: '84%',
                      padding: '16px 22px',
                      borderRadius: 14,
                      border: `1.5px solid ${accent}88`,
                      backgroundColor: m.sender === 'bot' ? `${accent}26` : 'rgba(255,255,255,0.08)',
                      fontSize: 26,
                      fontWeight: 700,
                      color: '#ffffff',
                    }}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
            ) : (
              <HoloRadarChart accent={accent} />
            )}
          </HoloGlassCard>
        </AbsoluteFill>
      );
    }

    case 'cta': {
      return (
        <AbsoluteFill style={{ padding: '200px 60px 260px', alignItems: 'center', justifyContent: 'center', gap: 38 }}>
          <HoloEnergyBeams
            accent={HOLO_3D_TOKENS.gold}
            targets={[
              { x: 260, y: 740 },
              { x: 820, y: 740 },
            ]}
          />
          <HoloHeadline text={scene.headline} accent={HOLO_3D_TOKENS.gold} fontSize={56} />
          <HoloGlassCard accent={HOLO_3D_TOKENS.gold} rotateX={6} style={{ width: 840, padding: '40px 36px', textAlign: 'center', zIndex: 5 }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: HOLO_3D_TOKENS.textMuted, marginBottom: 28 }}>
              {scene.subtext}
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '18px 46px',
                borderRadius: 99,
                border: `2px solid ${HOLO_3D_TOKENS.gold}`,
                background: `linear-gradient(90deg, ${HOLO_3D_TOKENS.cyan}44, ${HOLO_3D_TOKENS.gold}44)`,
                boxShadow: `0 0 32px ${HOLO_3D_TOKENS.gold}66`,
                fontSize: 34,
                fontWeight: 900,
                color: '#ffffff',
              }}
            >
              <Sparkles size={30} color={HOLO_3D_TOKENS.gold} />
              <span>{scene.buttonText}</span>
            </div>
          </HoloGlassCard>
        </AbsoluteFill>
      );
    }

    default:
      return (
        <AbsoluteFill style={{ padding: '200px 60px 260px', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <AlertTriangle size={48} color={accent} />
          <HoloHeadline text={'title' in scene && scene.title ? scene.title : 'Holographic Data'} accent={accent} fontSize={50} />
          <HoloRadarChart accent={accent} />
        </AbsoluteFill>
      );
  }
};
