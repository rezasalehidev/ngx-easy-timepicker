import { describe, expect, it } from 'vitest';
import { normalizeTimepickerValue, serializeTimepickerValue } from '../src/core/value-codec';

describe('Timepicker value codec (string, object, date, minutes)', () => {
  it('normalizes and serializes single time values across all valueTypes', () => {
    const state = normalizeTimepickerValue('14:30:15', 'single');
    expect(state.single).toEqual({ hours: 14, minutes: 30, seconds: 15 });

    expect(serializeTimepickerValue(state, 'single', 'string', false)).toBe('14:30');
    expect(serializeTimepickerValue(state, 'single', 'string', true)).toBe('14:30:15');
    expect(serializeTimepickerValue(state, 'single', 'object', false)).toEqual({
      hours: 14,
      minutes: 30,
      seconds: 0,
    });
    expect(serializeTimepickerValue(state, 'single', 'minutes', false)).toBe(870);

    const asDate = serializeTimepickerValue(state, 'single', 'date', true);
    expect(asDate).toBeInstanceOf(Date);
    if (asDate instanceof Date) {
      expect(asDate.getHours()).toBe(14);
      expect(asDate.getMinutes()).toBe(30);
      expect(asDate.getSeconds()).toBe(15);
    }
  });

  it('normalizes and serializes range mode', () => {
    const state = normalizeTimepickerValue({ start: '09:00', end: '17:30' }, 'range');
    expect(serializeTimepickerValue(state, 'range', 'string', false)).toEqual({
      start: '09:00',
      end: '17:30',
    });
  });
});
