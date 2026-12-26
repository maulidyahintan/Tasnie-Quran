import type { TextStyle } from 'react-native';

export const fonts = {
  arabic: 'AmiriQuran',
  regular: 'Jakarta-Regular',
  medium: 'Jakarta-Medium',
  semibold: 'Jakarta-SemiBold',
  bold: 'Jakarta-Bold',
  serif: 'Lora-SemiBold',
  serifBold: 'Lora-Bold',
} as const;

export const type = {
  /** Judul memakai Lora, sama seperti Tasnie Journey. */
  hero: { fontFamily: fonts.serifBold, fontSize: 36, lineHeight: 44 },
  display: { fontFamily: fonts.serifBold, fontSize: 28, lineHeight: 36 },
  title: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 28 },
  heading: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 23 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23 },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
} as const satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

/**
 * Amiri Quran memiliki tanda baca bertumpuk di atas dan bawah huruf, sehingga
 * butuh jarak baris yang jauh lebih longgar daripada huruf Latin.
 */
export const arabicLineHeight = (fontSize: number): number => Math.round(fontSize * 2.15);
