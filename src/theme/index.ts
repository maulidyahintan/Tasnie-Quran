import { createContext, createElement, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useSettings } from '../stores/settings';
import { black, dark, light, type Palette } from './palette';

/** Palet menurut pengaturan tema. Hanya dipakai sekali, di akar aplikasi. */
export function useThemePalette(): Palette {
  const system = useColorScheme();
  const mode = useSettings((s) => s.theme);
  if (mode === 'black') return black;
  return (mode === 'system' ? system : mode) === 'dark' ? dark : light;
}

const PaletteContext = createContext<Palette>(light);

/** Satu sumber palet, supaya ratusan teks di layar tidak masing-masing memantau pengaturan. */
export function PaletteProvider({ palette, children }: { palette: Palette; children: ReactNode }) {
  return createElement(PaletteContext.Provider, { value: palette }, children);
}

export const usePalette = (): Palette => useContext(PaletteContext);

/** Membuat gaya sekali per palet; dipakai bersama oleh semua instans komponen. */
export function makeStyles<T extends object>(factory: (palette: Palette) => T): () => T {
  const cache = new Map<Palette, T>();
  return function useStyles() {
    const palette = usePalette();
    let styles = cache.get(palette);
    if (!styles) {
      styles = factory(palette);
      cache.set(palette, styles);
    }
    return styles;
  };
}

export { MAX_CONTENT, radius, space, TOUCH } from './layout';
export { arabicLineHeight, fonts, type, type TypeVariant } from './typography';
export { onSky, SKIES, type Palette } from './palette';
