import type { AyahRef } from '../../domain/quran/types';
import { ayahUrl } from './sources';

/** Di web, penyimpanan luring diserahkan pada cache peramban. */
export const canDownload = false;

export const resolveAyahUri = (reciterId: string, ref: AyahRef): string => ayahUrl(reciterId, ref);

export const isSurahDownloaded = (): boolean => false;

export const downloadSurah = async (): Promise<void> => undefined;

export const deleteSurah = (): void => undefined;
