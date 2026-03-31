import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleProp, ViewStyle } from 'react-native';

import Colors from '@/ui/styles/Colors';

type Preset = 'header' | 'accent';
type Direction = 'vertical' | 'horizontal';

interface GradientViewProps {
  preset?: Preset;
  colors?: string[];
  direction?: Direction;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

const PRESETS: Record<Preset, [string, string, ...string[]]> = {
  header: [Colors.base.bgPrimary, Colors.base.bgGradientEnd],
  accent: [Colors.base.accentGradientStart, Colors.base.accentGradientEnd],
};

const DIRECTIONS: Record<Direction, { start: { x: number; y: number }; end: { x: number; y: number } }> = {
  vertical: { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } },
  horizontal: { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } },
};

/**
 * LinearGradient wrapper with design-system presets.
 * Never use <LinearGradient> directly — always use <GradientView>.
 */
const GradientView = ({
  preset,
  colors,
  direction = 'vertical',
  style,
  children,
}: GradientViewProps) => {
  const resolvedColors: [string, string, ...string[]] = preset
    ? PRESETS[preset]
    : (colors as [string, string, ...string[]]) ?? PRESETS.header;

  const { start, end } = DIRECTIONS[direction];

  return (
    <LinearGradient colors={resolvedColors} start={start} end={end} style={style}>
      {children}
    </LinearGradient>
  );
};

export default GradientView;
