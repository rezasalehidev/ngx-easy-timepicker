import { describe, expect, it } from 'vitest';
import {
  buildClockDialTicks,
  buildDefaultTimePresets,
  buildHourOptions,
  buildTimeSlotsGrid,
  coerceToTimeValue,
  compareTimes,
  formatTime,
  isTimeDisabled,
  parseTimeInput,
} from '../src/core/time-utils';

describe('Time utilities, parser, dial geometry, and slots', () => {
  it('parses 24h, 12h AM/PM, compact 4-digit, and Persian inputs', () => {
    expect(parseTimeInput('14:30')).toEqual({ hours: 14, minutes: 30, seconds: 0 });
    expect(parseTimeInput('2:30 PM')).toEqual({ hours: 14, minutes: 30, seconds: 0 });
    expect(parseTimeInput('12:15 am')).toEqual({ hours: 0, minutes: 15, seconds: 0 });
    expect(parseTimeInput('1430')).toEqual({ hours: 14, minutes: 30, seconds: 0 });
    expect(parseTimeInput('۱۴:۴۵:۱۰')).toEqual({ hours: 14, minutes: 45, seconds: 10 });
    expect(parseTimeInput('25:99')).toBeNull();
  });

  it('coerces Date, minutes-since-midnight, string, and TimeValue objects', () => {
    expect(coerceToTimeValue(870)).toEqual({ hours: 14, minutes: 30, seconds: 0 });
    const d = new Date(2026, 11, 6, 9, 15, 20);
    expect(coerceToTimeValue(d)).toEqual({ hours: 9, minutes: 15, seconds: 20 });
    expect(coerceToTimeValue({ hours: 18, minutes: 5, seconds: 0 })).toEqual({
      hours: 18,
      minutes: 5,
      seconds: 0,
    });
  });

  it('formats 24h, 12h AM/PM, seconds, and Persian numerals', () => {
    const t = { hours: 14, minutes: 5, seconds: 9 };
    expect(formatTime(t, { use24Hour: true })).toBe('14:05');
    expect(formatTime(t, { use24Hour: false, showSeconds: true })).toBe('02:05:09 PM');
    expect(formatTime(t, { use24Hour: false, locale: 'fa-IR', persianDigits: true })).toBe(
      '۰۲:۰۵ ب.ظ',
    );
  });

  it('validates minTime, maxTime, and disabledTimes predicates', () => {
    const min = { hours: 9, minutes: 0, seconds: 0 };
    const max = { hours: 18, minutes: 0, seconds: 0 };
    const lunchBlock = (time: { hours: number }) => time.hours === 12;

    expect(isTimeDisabled({ hours: 8, minutes: 30, seconds: 0 }, { minTime: min })).toBe(true);
    expect(isTimeDisabled({ hours: 19, minutes: 0, seconds: 0 }, { maxTime: max })).toBe(true);
    expect(
      isTimeDisabled({ hours: 12, minutes: 30, seconds: 0 }, { disabledTimes: lunchBlock }),
    ).toBe(true);
    expect(
      isTimeDisabled(
        { hours: 10, minutes: 30, seconds: 0 },
        { minTime: min, maxTime: max, disabledTimes: lunchBlock },
      ),
    ).toBe(false);
  });

  it('builds 24h clock dial outer & inner rings and 12h single ring', () => {
    const dial24 = buildClockDialTicks({
      segment: 'hours',
      selectedTime: { hours: 15, minutes: 30, seconds: 0 },
      use24Hour: true,
      persianDigits: false,
      minTime: null,
      maxTime: null,
    });
    expect(dial24.ticks).toHaveLength(24);
    expect(dial24.ticks.find((t) => t.value === 15)?.isInner).toBe(true);
    expect(dial24.ticks.find((t) => t.value === 15)?.isSelected).toBe(true);

    const dial12 = buildClockDialTicks({
      segment: 'hours',
      selectedTime: { hours: 15, minutes: 30, seconds: 0 },
      use24Hour: false,
      persianDigits: false,
      minTime: null,
      maxTime: null,
    });
    expect(dial12.ticks).toHaveLength(12);
  });

  it('builds hour options, slot grid, and localized presets', () => {
    const hours = buildHourOptions({
      selectedHour24: 14,
      use24Hour: true,
      hourStep: 1,
      persianDigits: false,
      minTime: null,
      maxTime: null,
    });
    expect(hours).toHaveLength(24);
    expect(hours.find((h) => h.value === 14)?.isSelected).toBe(true);

    const grid = buildTimeSlotsGrid({
      slotStep: 30,
      use24Hour: true,
      locale: 'en-US',
      persianDigits: false,
      selectedSingle: { hours: 10, minutes: 0, seconds: 0 },
      rangeStart: null,
      rangeEnd: null,
      minTime: { hours: 9, minutes: 0, seconds: 0 },
      maxTime: { hours: 12, minutes: 0, seconds: 0 },
      disabledTimes: null,
    });
    expect(grid.map((g) => g.key)).toEqual([
      '09:00',
      '09:30',
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
    ]);

    const rangePresets = buildDefaultTimePresets('range', 'fa-IR');
    expect(rangePresets.length).toBeGreaterThanOrEqual(4);
    const workday = buildDefaultTimePresets('range', 'en-US').find((p) => p.id === 'workday')?.getValue();
    expect(workday && 'start' in workday && workday.start && workday.end).toBeTruthy();
    if (workday && 'start' in workday && workday.start && workday.end) {
      expect(compareTimes(workday.start, workday.end)).toBeLessThan(0);
    }
  });
});
