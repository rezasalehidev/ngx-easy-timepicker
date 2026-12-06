import { coerceToTimeValue } from './time-utils';
import type {
  PrimitiveTimeValue,
  TimePickerMode,
  TimeRangeValue,
  TimeValue,
  TimeValueType,
  TimepickerValue,
} from './types';

export interface NormalizedTimeState {
  readonly single: TimeValue | null;
  readonly range: TimeRangeValue<TimeValue>;
}

function isRangeObject(value: unknown): value is TimeRangeValue<PrimitiveTimeValue> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !('hours' in value) &&
    !(value instanceof Date) &&
    ('start' in value || 'end' in value)
  );
}

function padTwo(n: number): string {
  return String(n).padStart(2, '0');
}

function serializePrimitiveTime(
  time: TimeValue,
  valueType: TimeValueType,
  showSeconds: boolean,
): PrimitiveTimeValue {
  if (valueType === 'object') {
    return {
      hours: time.hours,
      minutes: time.minutes,
      seconds: showSeconds ? time.seconds : 0,
    };
  }

  if (valueType === 'minutes') {
    return time.hours * 60 + time.minutes;
  }

  if (valueType === 'date') {
    const d = new Date();
    d.setHours(time.hours, time.minutes, showSeconds ? time.seconds : 0, 0);
    return d;
  }

  return showSeconds
    ? `${padTwo(time.hours)}:${padTwo(time.minutes)}:${padTwo(time.seconds)}`
    : `${padTwo(time.hours)}:${padTwo(time.minutes)}`;
}

/**
 * Normalizes any supported external TimepickerValue into internal TimeValue structures.
 */
export function normalizeTimepickerValue(
  value: TimepickerValue,
  mode: TimePickerMode,
): NormalizedTimeState {
  if (value === null || value === undefined || value === '') {
    return {
      single: null,
      range: { start: null, end: null },
    };
  }

  if (mode === 'range' && isRangeObject(value)) {
    return {
      single: null,
      range: {
        start: coerceToTimeValue(value.start),
        end: coerceToTimeValue(value.end),
      },
    };
  }

  if (!isRangeObject(value)) {
    const single = coerceToTimeValue(value);
    return {
      single,
      range: { start: single, end: null },
    };
  }

  return {
    single: null,
    range: { start: null, end: null },
  };
}

/**
 * Serializes internal TimeValue state back into the configured output valueType.
 */
export function serializeTimepickerValue(
  state: NormalizedTimeState,
  mode: TimePickerMode,
  valueType: TimeValueType,
  showSeconds: boolean,
): TimepickerValue {
  if (mode === 'single') {
    return state.single ? serializePrimitiveTime(state.single, valueType, showSeconds) : null;
  }

  if (!state.range.start && !state.range.end) {
    return null;
  }

  return {
    start: state.range.start ? serializePrimitiveTime(state.range.start, valueType, showSeconds) : null,
    end: state.range.end ? serializePrimitiveTime(state.range.end, valueType, showSeconds) : null,
  };
}
