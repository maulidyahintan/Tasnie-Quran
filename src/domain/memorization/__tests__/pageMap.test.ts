import { MAP_CELLS, MAP_COLUMNS, MAP_ROWS, pageAt, pageStrengths } from '../pageMap';

describe('peta hafalan', () => {
  it('604 halaman menempati kotak yang berbeda pada 30 kolom juz', () => {
    expect(MAP_CELLS).toHaveLength(604);
    expect(new Set(MAP_CELLS.map((c) => `${c.column}-${c.row}`)).size).toBe(604);
    expect(new Set(MAP_CELLS.map((c) => c.column)).size).toBe(MAP_COLUMNS);
    expect(MAP_ROWS).toBeLessThanOrEqual(23);
  });

  it('posisi kotak kembali ke halaman yang benar', () => {
    for (const cell of MAP_CELLS) expect(pageAt(cell.column, cell.row)).toBe(cell.page);
    expect(pageAt(1, 22)).toBeNull();
  });

  it('halaman yang ayatnya dihafal ikut berwarna', () => {
    const strengths = pageStrengths({ 6235: { level: 6, due: 0, lastDay: 0, lapses: 0 } });
    expect(strengths[603]).toBeGreaterThan(0);
    expect(strengths.filter((s) => s > 0)).toHaveLength(1);
  });
});
