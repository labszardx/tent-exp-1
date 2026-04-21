import React from 'react';
import Svg, { Path, Circle, Line, Polyline, Rect, G } from 'react-native-svg';

export interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const base = (s: number) => ({ width: s, height: s, viewBox: '0 0 24 24', fill: 'none' });

export const TentIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M12 3L3 20h18L12 3z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
    <Path d="M12 3v17" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Path d="M9 20l3-4 3 4" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" />
  </Svg>
);

export const CampfireIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M12 3c2 3-1 4 0 7 1 2 4 2 4 5a4 4 0 01-8 0c0-3 4-4 4-12z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Line x1="4" y1="21" x2="20" y2="21" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="6" y1="19" x2="18" y2="19" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
  </Svg>
);

export const TrailIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M4 20c3 0 3-4 6-4s3 4 6 4 4-4 4-4" stroke={color} strokeWidth={strokeWidth} strokeDasharray="2 3" strokeLinecap="round" fill="none" />
    <Path d="M3 20l6-14 4 6 8-8" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" fill="none" opacity={0.5} />
  </Svg>
);

export const BackpackIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M7 8h10a2 2 0 012 2v9a2 2 0 01-2 2H7a2 2 0 01-2-2v-9a2 2 0 012-2z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Path d="M9 8V6a3 3 0 016 0v2" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Line x1="8" y1="13" x2="16" y2="13" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const CompassIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M15 9l-2 5-5 2 2-5 5-2z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </Svg>
);

export const PlusStakeIcon = ({ size = 24, color = '#ffffff', strokeWidth = 2 }: IconProps) => (
  <Svg {...base(size)}>
    <Line x1="12" y1="4" x2="12" y2="20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const HandshakeIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M3 13l3-3 4 3 2-2 5 4-3 3-3-2-2 2-3-2-3-3z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Path d="M11 11l3-3 5 3" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const ReceiptScrollIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M6 4h10a2 2 0 012 2v13l-3-2-3 2-3-2-3 2V6a2 2 0 012-2z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Line x1="9" y1="9" x2="15" y2="9" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="9" y1="13" x2="13" y2="13" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const MembersIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Circle cx="8" cy="9" r="3" stroke={color} strokeWidth={strokeWidth} />
    <Circle cx="16" cy="9" r="3" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M3 19c0-3 2-5 5-5s5 2 5 5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Path d="M11 19c0-3 2-5 5-5s5 2 5 5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const LeafIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M4 20c8 0 16-6 16-16-8 0-16 6-16 16z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Line x1="4" y1="20" x2="16" y2="8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </Svg>
);

export const SunriseIcon = ({ size = 24, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M6 17a6 6 0 0112 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="2" y1="20" x2="22" y2="20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="12" y1="4" x2="12" y2="7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="4" y1="9" x2="6" y2="11" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="20" y1="9" x2="18" y2="11" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const CampCreditsIcon = ({ size = 24, color = '#10b981', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M8 12l4-4 4 4-4 4-4-4z" stroke={color} strokeWidth={strokeWidth} fill="none" />
  </Svg>
);

// Category icons
export const MessTentIcon = ({ size = 20, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Circle cx="9" cy="12" r="5" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="14" y1="12" x2="20" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);
export const TrailCatIcon = TrailIcon;
export const BaseCampIcon = ({ size = 20, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M12 5L4 20h16L12 5z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Line x1="17" y1="5" x2="17" y2="11" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Path d="M17 5l4 2-4 2" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" fill="none" />
  </Svg>
);
export const LanternIcon = ({ size = 20, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Rect x="8" y="7" width="8" height="11" rx="1" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="12" y1="4" x2="12" y2="7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="8" y1="18" x2="16" y2="18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="6" y1="21" x2="18" y2="21" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);
export const HomeTentIcon = ({ size = 20, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M3 11l9-8 9 8v9a2 2 0 01-2 2H5a2 2 0 01-2-2v-9z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Path d="M9 21v-6h6v6" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </Svg>
);
export const FuelIcon = ({ size = 20, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Rect x="5" y="5" width="10" height="15" rx="1" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M15 10h2a2 2 0 012 2v4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="7" y1="5" x2="13" y2="5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);
export const SettledFlagIcon = ({ size = 20, color = '#10b981', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M5 4v16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Path d="M5 4h13l-3 4 3 4H5" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </Svg>
);
export const MiscIcon = ({ size = 20, color = '#e7e5e4', strokeWidth = 1.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Circle cx="6" cy="12" r="1.5" fill={color} />
    <Circle cx="12" cy="12" r="1.5" fill={color} />
    <Circle cx="18" cy="12" r="1.5" fill={color} />
  </Svg>
);

// Arrow / chevron
export const ChevronRight = ({ size = 20, color = '#a8a29e', strokeWidth = 2 }: IconProps) => (
  <Svg {...base(size)}>
    <Polyline points="9 6 15 12 9 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);
export const ChevronLeft = ({ size = 20, color = '#a8a29e', strokeWidth = 2 }: IconProps) => (
  <Svg {...base(size)}>
    <Polyline points="15 6 9 12 15 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);
export const CheckIcon = ({ size = 20, color = '#10b981', strokeWidth = 2.5 }: IconProps) => (
  <Svg {...base(size)}>
    <Polyline points="4 12 10 18 20 6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);
export const XIcon = ({ size = 20, color = '#e7e5e4', strokeWidth = 2 }: IconProps) => (
  <Svg {...base(size)}>
    <Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

// Category → icon map
import type { CategoryKey } from '../../../utils/vocabulary';
export const CATEGORY_ICON: Record<CategoryKey | 'SETTLEMENT', React.FC<IconProps>> = {
  FOOD: MessTentIcon,
  TRAVEL: TrailCatIcon,
  ACCOMMODATION: BaseCampIcon,
  UTILITY: LanternIcon,
  HOUSEHOLD: HomeTentIcon,
  PETROL: FuelIcon,
  OTHER: MiscIcon,
  SETTLEMENT: SettledFlagIcon,
};
