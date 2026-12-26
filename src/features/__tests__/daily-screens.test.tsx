import { fireEvent, render, screen } from '@testing-library/react-native';
import DoaScreen from '../../app/doa/[id]';
import PrayerReadingScreen from '../../app/ibadah/bacaan';
import TasbihScreen from '../../app/ibadah/tasbih';
import GuideScreen from '../../app/panduan';
import { CITIES } from '../../domain/prayer/cities';
import { getAyah } from '../../domain/quran/repository';
import { usePrayerReading } from '../../stores/prayerReading';
import { useReading } from '../../stores/reading';
import { useSettings } from '../../stores/settings';
import { useWorship } from '../../stores/worship';
import { AyahSheet } from '../ayah/AyahSheet';
import { SkyHeader } from '../home/SkyHeader';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ id: 'pagi' }),
  Redirect: () => null,
}));

const { router } = jest.requireMock('expo-router');

it('dzikir pagi menghitung bacaan sampai selesai', async () => {
  useWorship.setState({ dzikir: {}, dzikirDay: 0 });
  await render(<DoaScreen />);
  expect(screen.getByText('0 dari 11 selesai hari ini')).toBeTruthy();
  for (let i = 0; i < 3; i++) {
    await fireEvent.press(screen.getByLabelText(`Hitung Al-Ikhlas, Al-Falaq, An-Nas, ${i} dari 3`));
  }
  expect(screen.getByText('1 dari 11 selesai hari ini')).toBeTruthy();
});

it('tasbih menunjukkan 33 lalu mulai putaran baru', async () => {
  useWorship.setState({ tasbih: 32, tasbihTarget: 33 });
  await render(<TasbihScreen />);
  await fireEvent.press(screen.getByLabelText('Hitung. Sekarang 32'));
  await fireEvent.press(screen.getByLabelText('Hitung. Sekarang 33'));
  expect(screen.getByText('1 putaran, jumlah 34')).toBeTruthy();
});

it('lembar ayat: tandai, simpan, tafsir, dan tautan pelajaran tajwid', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  useReading.setState({ mark: null, bookmarks: [], notes: {} });
  const ayah = getAyah({ surah: 112, ayah: 1 });
  await render(<AyahSheet ayah={ayah} onClose={jest.fn()} onPlay={jest.fn()} />);
  expect(await screen.findByText(/Arti per kata belum terunduh/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Terakhir dibaca'));
  await fireEvent.press(screen.getByText('Simpan'));
  expect(useReading.getState()).toMatchObject({ mark: ayah, bookmarks: [6221] });
  await fireEvent.press(screen.getByText('Tafsir'));
  expect(screen.getByText('Tafsir Ringkas Kementerian Agama RI')).toBeTruthy();
  await fireEvent.press(screen.getByText('Tajwid'));
  await fireEvent.press(screen.getByText('Qalqalah'));
  expect(router.push).toHaveBeenCalledWith({ pathname: '/belajar/tajwid/[id]', params: { id: 'qalqalah' } });
});

it('menulis hafalan, lalu mendapat bacaan lima waktu yang bisa diganti', async () => {
  usePrayerReading.setState({ spans: [], swaps: {}, swapDay: 0 });
  useSettings.setState({ place: null });
  await render(<PrayerReadingScreen />);
  expect(screen.queryByText('Subuh')).toBeNull();
  await fireEvent.press(screen.getByText('Simpan 22 surah'));
  expect(usePrayerReading.getState().spans).toEqual([{ from: 93, to: 114 }]);
  for (const name of ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya']) {
    expect(screen.getByText(name)).toBeTruthy();
  }
  const rows = () => screen.getAllByLabelText(/^Rakaat/).map((row) => row.props.accessibilityLabel);
  const before = rows();
  expect(before).toHaveLength(10);
  await fireEvent.press(screen.getAllByText('Ganti bacaan')[0]);
  expect(rows().slice(0, 2)).not.toEqual(before.slice(0, 2));
  expect(rows().slice(2)).toEqual(before.slice(2));
  await fireEvent.press(screen.getByLabelText('Hapus Ad-Duha sampai An-Nas'));
  expect(usePrayerReading.getState().spans).toEqual([]);
});

it('panduan membuka satu topik dan layar tujuannya', async () => {
  await render(<GuideScreen />);
  await fireEvent.press(screen.getByText('Tasbih'));
  await fireEvent.press(screen.getByText('Buka'));
  expect(router.push).toHaveBeenLastCalledWith('/ibadah/tasbih');
});

it('kepala beranda mengajak memilih kota, lalu menampilkan lima waktu', async () => {
  useSettings.setState({ place: null });
  await render(<SkyHeader />);
  expect(screen.getByText('Pilih kota')).toBeTruthy();
  await screen.unmount();
  useSettings.setState({ place: CITIES.find((city) => city.name === 'Kota Bekasi')! });
  await render(<SkyHeader />);
  for (const name of ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya']) {
    expect(screen.getAllByText(name).length).toBeGreaterThan(0);
  }
});
