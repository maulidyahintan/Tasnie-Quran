/** Angka Arab untuk nomor ayat: 12 menjadi "١٢". */
export const toArabicDigits = (value: number): string =>
  String(value).replace(/\d/g, (digit) => String.fromCharCode(0x0660 + Number(digit)));
