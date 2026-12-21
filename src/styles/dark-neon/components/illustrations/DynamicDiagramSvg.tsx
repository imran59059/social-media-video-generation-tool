import React from 'react';
import { Icon } from '@iconify/react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { DynamicDiagramData } from '../../../../types/project';

export const DynamicDiagramSvg: React.FC<{
  data: DynamicDiagramData;
  accentColor: string;
}> = ({ data, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const layout = data.layout ?? (data.nodes.length <= 3 ? 'row' : 'stack');
  const isRow = layout === 'row';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: isRow ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: isRow ? 22 : 20,
        flexWrap: isRow ? 'wrap' : 'nowrap',
      }}
    >
      {data.nodes.map((node, idx) => {
        const nodeAnim = spring({
          frame: Math.max(0, frame - idx * 6),
          fps,
          config: { damping: 14, stiffness: 165 },
        });
        const color = node.color ?? accentColor;

        return (
          <React.Fragment key={idx}>
            <div
              style={{
                display: 'flex',
                flexDirection: isRow ? 'column' : 'row',
                alignItems: 'center',
                gap: 16,
                padding: isRow ? '26px 24px' : '20px 28px',
                minWidth: isRow ? 200 : 560,
                borderRadius: 28,
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                border: `2px solid ${color}66`,
                boxShadow: `0 16px 40px ${color}20`,
                opacity: nodeAnim,
                transform: `scale(${0.86 + nodeAnim * 0.14}) translateY(${interpolate(nodeAnim, [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  backgroundColor: `${color}22`,
                  border: `1.5px solid ${color}55`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon icon={node.icon ?? 'lucide:sparkles'} width={36} height={36} color={color} />
              </div>

              <div style={{ textAlign: isRow ? 'center' : 'left' }}>
                <div style={{ fontSize: 30, fontWeight: 800, color: '#ffffff', lineHeight: 1.15 }}>
                  {node.label}
                </div>
                {node.sublabel ? (
                  <div style={{ fontSize: 22, color: 'rgba(203, 213, 225, 0.85)', marginTop: 4 }}>
                    {node.sublabel}
                  </div>
                ) : null}
              </div>
            </div>

            {idx < data.nodes.length - 1 ? (
              <div
                style={{
                  opacity: nodeAnim,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: isRow ? 'none' : 'rotate(90deg)',
                }}
              >
                <Icon icon="lucide:arrow-right" width={34} height={34} color={accentColor} />
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};
