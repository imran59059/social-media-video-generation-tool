import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Img,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Lottie, type LottieAnimationData } from '@remotion/lottie';
import type { AssetLayer, DynamicDiagramData, IllustrationRef } from '../../../../types/project';
import { useProjectPaths } from '../../../../shared/audio/ProjectPathsContext';
import { WebLayoutSvg, type IllustrationProps } from './WebLayoutSvg';
import { SecretCrowdSvg } from './SecretCrowdSvg';
import { SeoRadarSvg } from './SeoRadarSvg';
import { GrowthChartSvg } from './GrowthChartSvg';
import { FunnelFlowSvg } from './FunnelFlowSvg';
import { MobileAppSvg } from './MobileAppSvg';
import { AdsBurnSvg } from './AdsBurnSvg';
import { AiAutomationSvg } from './AiAutomationSvg';
import { PaintToWebSvg } from './PaintToWebSvg';
import { SearchToProfileSvg } from './SearchToProfileSvg';
import { WhatsappQuoteSvg } from './WhatsappQuoteSvg';
import { DynamicDiagramSvg } from './DynamicDiagramSvg';

const BUILTIN_REGISTRY: Record<string, React.FC<IllustrationProps>> = {
  'web-layout': WebLayoutSvg,
  'secret-crowd': SecretCrowdSvg,
  'seo-radar': SeoRadarSvg,
  'growth-chart': GrowthChartSvg,
  'funnel-flow': FunnelFlowSvg,
  'mobile-app': MobileAppSvg,
  'ads-burn': AdsBurnSvg,
  'ai-automation': AiAutomationSvg,
  'paint-to-web': PaintToWebSvg,
  'search-to-profile': SearchToProfileSvg,
  'whatsapp-quote': WhatsappQuoteSvg,
};

const LottieIllustration: React.FC<{ file: string; size: number }> = ({ file, size }) => {
  const [data, setData] = useState<LottieAnimationData | null>(null);
  const [handle] = useState(() => delayRender(`Loading Lottie ${file}`));

  useEffect(() => {
    fetch(staticFile(`lottie/${file}`))
      .then((res) => (res.ok ? res.json() : null))
      .then((json: LottieAnimationData | null) => {
        setData(json);
        continueRender(handle);
      })
      .catch(() => {
        continueRender(handle);
      });
  }, [file, handle]);

  if (!data) {
    return null;
  }

  return <Lottie animationData={data} style={{ width: size, height: size }} />;
};

const AnimatedAssetImage: React.FC<{ file: string; size: number }> = ({ file, size }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { assetBase } = useProjectPaths();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const zoom = interpolate(frame, [0, Math.max(1, durationInFrames)], [1, 1.07], {
    extrapolateRight: 'clamp',
  });

  return (
    <Img
      src={staticFile(`${assetBase}/${file}`)}
      style={{
        width: size,
        maxHeight: size * 0.85,
        objectFit: 'contain',
        borderRadius: 24,
        opacity: enter,
        transform: `scale(${(0.92 + enter * 0.08) * zoom})`,
      }}
    />
  );
};

const DynamicIconStage: React.FC<{ iconName: string; accentColor: string; size: number }> = ({
  iconName,
  accentColor,
  size,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 160 } });
  const pulse = 1 + Math.sin(frame / 6) * 0.06;

  return (
    <div
      style={{
        position: 'relative',
        width: size * 0.72,
        height: size * 0.72,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${0.8 + pop * 0.2})`,
        opacity: pop,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: `2.5px dashed ${accentColor}66`,
          transform: `scale(${pulse}) rotate(${frame * 0.9}deg)`,
        }}
      />
      <div
        style={{
          width: size * 0.52,
          height: size * 0.52,
          borderRadius: '50%',
          backgroundColor: `${accentColor}20`,
          border: `2px solid ${accentColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 0 45px ${accentColor}44`,
        }}
      >
        <Icon icon={iconName} width={size * 0.28} height={size * 0.28} color={accentColor} />
      </div>
    </div>
  );
};

const SingleLayerItem: React.FC<{
  layer: AssetLayer;
  accentColor: string;
  size: number;
}> = ({ layer, accentColor, size }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const delayFrames = Math.round((layer.delaySec ?? 0) * fps);
  const localFrame = Math.max(0, frame - delayFrames);
  const activeDuration = Math.max(1, durationInFrames - delayFrames);

  const enter = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 155 } });
  const progress = Math.min(1, localFrame / activeDuration);

  let dx = layer.x ?? 0;
  let dy = layer.y ?? 0;
  let scale = layer.scale ?? 1;

  switch (layer.motion ?? 'float') {
    case 'zoom-in':
      scale *= interpolate(progress, [0, 1], [1, 1.1]);
      break;
    case 'pan-left':
      dx += interpolate(progress, [0, 1], [40, -40]);
      break;
    case 'pan-right':
      dx += interpolate(progress, [0, 1], [-40, 40]);
      break;
    case 'slide-up':
      dy += interpolate(enter, [0, 1], [50, 0]);
      break;
    case 'walk-across':
      dx += interpolate(progress, [0, 1], [-120, 120]);
      dy += Math.abs(Math.sin(localFrame / 4)) * -8;
      break;
    case 'float':
      dy += Math.sin(localFrame / 18) * 8;
      break;
    case 'static':
    default:
      break;
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: enter,
        transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
        pointerEvents: 'none',
      }}
    >
      <IllustrationRenderer name={layer.src} accentColor={accentColor} size={size * 0.85} />
    </div>
  );
};

export const LayeredSceneStage: React.FC<{
  layers: AssetLayer[];
  accentColor: string;
  size: number;
}> = ({ layers, accentColor, size }) => {
  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size * 0.8,
        overflow: 'hidden',
        borderRadius: 28,
      }}
    >
      {layers.map((layer, idx) => (
        <SingleLayerItem key={idx} layer={layer} accentColor={accentColor} size={size} />
      ))}
    </div>
  );
};

export const IllustrationRenderer: React.FC<{
  name?: IllustrationRef;
  diagram?: DynamicDiagramData;
  layers?: AssetLayer[];
  svg?: string;
  accentColor: string;
  size?: number;
}> = ({ name, diagram, layers, svg, accentColor, size = 340 }) => {
  if (layers && layers.length > 0) {
    return <LayeredSceneStage layers={layers} accentColor={accentColor} size={size} />;
  }

  if (diagram && diagram.nodes.length > 0) {
    return <DynamicDiagramSvg data={diagram} accentColor={accentColor} />;
  }

  if (svg) {
    return (
      <div
        style={{
          width: size,
          height: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }

  if (!name) {
    return <WebLayoutSvg accentColor={accentColor} size={size} />;
  }

  if (name.startsWith('icon:')) {
    const iconName = name.slice('icon:'.length);
    return <DynamicIconStage iconName={iconName} accentColor={accentColor} size={size} />;
  }

  if (name.startsWith('lottie:')) {
    const file = name.slice('lottie:'.length);
    return <LottieIllustration file={file} size={size} />;
  }

  if (name.startsWith('auto:')) {
    const query = name.slice('auto:'.length).trim().toLowerCase();
    const slug = query.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'icon';
    return <AnimatedAssetImage file={`auto-${slug}.svg`} size={size} />;
  }

  if (name.startsWith('asset:')) {
    const file = name.slice('asset:'.length);
    return <AnimatedAssetImage file={file} size={size} />;
  }

  const Component = BUILTIN_REGISTRY[name] ?? WebLayoutSvg;
  return <Component accentColor={accentColor} size={size} />;
};
