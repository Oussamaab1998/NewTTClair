/**
 * The MathClair mark (D101): the curved M, a function graph with two maxima,
 * a minimum and two roots, on blue axes over the yellow highlighter band.
 * Drawn here at small sizes (the home's wordmark, the lesson's teacher
 * button); the app icon itself is the PNG set. Decorative: the wordmark or
 * the button's label says what it is.
 */
import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { theme } from '../../theme';

const POINTS = [
  ['7.6', '25.5'],
  ['11.6', '7'],
  ['15', '14.5'],
  ['18.4', '7'],
  ['22.5', '25.5'],
] as const;

export function BrandMark({ size = theme.size.brandMark }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 30 30"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Rect
        x="0.5"
        y="0.5"
        width="29"
        height="29"
        rx="9"
        fill={theme.color.card}
        stroke={theme.color.border}
      />
      <Path d="M6.5 19.5L25 16.8V21L6.5 23.4z" fill={theme.color.highlighter} />
      <Path
        d="M5 26V4.5M5 26h21.5"
        fill="none"
        stroke={theme.color.pen}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Path
        d="M7.6 25.5C8.6 14 9.6 7 11.6 7S13.6 14.5 15 14.5S16.4 7 18.4 7S21.5 14 22.5 25.5"
        fill="none"
        stroke={theme.color.ink}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <G fill={theme.color.pen}>
        {POINTS.map(([cx, cy]) => (
          <Circle key={cx} cx={cx} cy={cy} r="1.7" />
        ))}
      </G>
    </Svg>
  );
}
