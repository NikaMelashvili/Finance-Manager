import { currentMonth, formatMonth, fromMonthInput, nextMonth, toMonthInput } from './months';

describe('month helpers', () => {
  it('converts between ISO dates and month inputs', () => {
    expect(toMonthInput('2025-03-01')).toBe('2025-03');
    expect(fromMonthInput('2025-03')).toBe('2025-03-01');
  });

  it('rolls over the year', () => {
    expect(nextMonth('2025-11')).toBe('2025-12');
    expect(nextMonth('2025-12')).toBe('2026-01');
  });

  it('formats the current month and labels', () => {
    expect(currentMonth(new Date(2026, 0, 31))).toBe('2026-01');
    expect(formatMonth('2025-03-01')).toBe('Mar 2025');
    expect(formatMonth('2025-03-01', 'long')).toBe('March 2025');
  });
});
