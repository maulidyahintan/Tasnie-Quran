import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { usePalette } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Icon({ name, size = 22, color }: { name: IconName; size?: number; color?: string }) {
  const palette = usePalette();
  return <Ionicons name={name} size={size} color={color ?? palette.ink} />;
}
