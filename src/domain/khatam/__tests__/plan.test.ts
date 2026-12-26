import { khatamToday, pagesPerDay } from '../plan';

describe('rencana khatam', () => {
  it('membagi 604 halaman ke jumlah hari', () => {
    expect(pagesPerDay(30)).toBe(21);
    expect(khatamToday({ startDay: 100, days: 30, page: 0 }, 100)).toMatchObject({
      from: 1,
      to: 21,
      ahead: 0,
    });
  });

  it('yang tertinggal disebar ke sisa hari', () => {
    const today = khatamToday({ startDay: 100, days: 30, page: 0 }, 115);
    expect(today).toMatchObject({ from: 1, to: 41, daysLeft: 15, ahead: -302 });
  });

  it('selesai tepat waktu bila porsi harian selalu dibaca', () => {
    let page = 0;
    for (let day = 0; day < 30; day++) page = khatamToday({ startDay: 0, days: 30, page }, day).to;
    expect(page).toBe(604);
    expect(khatamToday({ startDay: 0, days: 30, page }, 30).done).toBe(true);
  });

  it('lewat tenggat tetap memberi porsi', () => {
    expect(khatamToday({ startDay: 0, days: 7, page: 600 }, 50)).toMatchObject({
      from: 601,
      to: 604,
      daysLeft: 1,
    });
  });
});
