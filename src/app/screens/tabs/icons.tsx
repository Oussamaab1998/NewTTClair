/**
 * Line icons of the bottom tabs (react-native-svg, 24-unit grid, the stroke
 * of the home and chapter icons). Decorative: the label under each carries
 * the meaning, and the selected tab also has its highlighter mark.
 */
import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { theme } from '../../../theme';

const VIEW = '0 0 24 24';

const line = (color: string) => ({
  fill: 'none',
  stroke: color,
  strokeWidth: theme.border.thick,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

function Frame({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox={VIEW}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {children}
    </Svg>
  );
}

export type TabIconName = 'home' | 'bac' | 'formulas' | 'errors';

export function TabIcon({
  name,
  size,
  color,
}: {
  name: TabIconName;
  size: number;
  color: string;
}) {
  switch (name) {
    case 'home':
      // A house.
      return (
        <Frame size={size}>
          <Path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" {...line(color)} />
        </Frame>
      );
    case 'bac':
      // An exam paper: a sheet with its folded corner and a tick.
      return (
        <Frame size={size}>
          <Path d="M6 3h8l4 4v14H6z" {...line(color)} />
          <Path d="M14 3v4h4M9 14l2 2 4-4" {...line(color)} />
        </Frame>
      );
    case 'formulas':
      // The rules notebook: a page with lines.
      return (
        <Frame size={size}>
          <Rect x="5" y="3" width="14" height="18" rx="2" {...line(color)} />
          <Path d="M9 8h6M9 12h6M9 16h3" {...line(color)} />
        </Frame>
      );
    case 'errors':
      // A red-pencil cross in a circle (drawn in the tab's colour, never red alone).
      return (
        <Frame size={size}>
          <Circle cx="12" cy="12" r="8" {...line(color)} />
          <Path d="M9.5 9.5l5 5M14.5 9.5l-5 5" {...line(color)} />
        </Frame>
      );
  }
}
