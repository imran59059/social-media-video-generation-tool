import React from 'react';
import {
  Rocket,
  Search,
  Code2,
  TrendingUp,
  Globe,
  Smartphone,
  Zap,
  ShieldCheck,
  Users,
  Check,
  X,
  DollarSign,
  Clock,
  Sparkles,
  BarChart3,
  MessageSquare,
} from 'lucide-react';
import type { IconName } from '../../../types/project';

const ICON_MAP: Record<IconName, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  rocket: Rocket,
  search: Search,
  code: Code2,
  trendingUp: TrendingUp,
  globe: Globe,
  smartphone: Smartphone,
  zap: Zap,
  shield: ShieldCheck,
  users: Users,
  check: Check,
  x: X,
  dollar: DollarSign,
  clock: Clock,
  sparkles: Sparkles,
  barChart: BarChart3,
  message: MessageSquare,
};

export const IconBadge: React.FC<{
  name?: IconName;
  size?: number;
  color?: string;
  bgColor?: string;
  boxSize?: number;
}> = ({
  name = 'sparkles',
  size = 36,
  color = '#38bdf8',
  bgColor = 'rgba(56, 189, 248, 0.14)',
  boxSize = 72,
}) => {
  const Icon = ICON_MAP[name] ?? Sparkles;
  return (
    <div
      style={{
        width: boxSize,
        height: boxSize,
        borderRadius: 20,
        backgroundColor: bgColor,
        border: `1.5px solid ${color}44`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon size={size} color={color} strokeWidth={2.2} />
    </div>
  );
};
