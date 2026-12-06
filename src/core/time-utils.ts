import type {
  ClockDialTick,
  DialSegment,
  TimeDisabledFn,
  TimeInput,
  TimeNumberOption,
  TimePreset,
  TimeSlotCell,
  TimeValue,
} from './types';

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const SECONDS_PER_MINUTE = 60;
const DIAL_SIZE = 220;
const DIAL_CENTER = DIAL_SIZE / 2;
const DIAL_OUTER_RADIUS = 84;
const DIAL_INNER_RADIUS = 54;

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const PERSIAN_DIGIT_OFFSET = 0x06f0;
const ARABIC_INDIC_OFFSET = 0x0660;

const TIME_STRING_REGEX =
  /^(\d{1,2})[:.](\d{1,2})(?:[:.](\d{1,2}))?(?:\s*(am|pm|a\.m\.|p\.m\.|ق\.ظ|ب\.ظ))?$/i;
const COMPACT_FOUR_DIGITS_REGEX = /^(\d{2})(\d{2})$/;

export interface FormatTimeOptions {
  readonly use24Hour?: boolean;
  readonly showSeconds?: boolean;
  readonly locale?: string;
  readonly persianDigits?: boolean;
}

export interface TimeConstraintOptions {
  readonly minTime?: TimeValue | null;
  readonly maxTime?: TimeValue | null;
  readonly disabledTimes?: ReadonlyArray<TimeValue> | TimeDisabledFn | null;
}

function padTwo(n: number): string {
  return String(n).padStart(2, '0');
}

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= PERSIAN_DIGIT_OFFSET && code <= PERSIAN_DIGIT_OFFSET + 9) {
      return String(code - PERSIAN_DIGIT_OFFSET);
    }
    return String(code - ARABIC_INDIC_OFFSET);
  });
}

export function toTotalSeconds(time: TimeValue): number {
  return time.hours * 3600 + time.minutes * 60 + time.seconds;
}

export function compareTimes(a: TimeValue, b: TimeValue): number {
  const diff = toTotalSeconds(a) - toTotalSeconds(b);
  if (diff === 0) return 0;
  return diff < 0 ? -1 : 1;
}

export function isSameTime(a: TimeValue | null | undefined, b: TimeValue | null | undefined): boolean {
  if (!a || !b) return false;
  return a.hours === b.hours && a.minutes === b.minutes && a.seconds === b.seconds;
}

export function isValidTimeParts(hours: number, minutes: number, seconds = 0): boolean {
  return (
    Number.isInteger(hours) &&
    Number.isInteger(minutes) &&
    Number.isInteger(seconds) &&
    hours >= 0 &&
    hours < HOURS_PER_DAY &&
    minutes >= 0 &&
    minutes < MINUTES_PER_HOUR &&
    seconds >= 0 &&
    seconds < SECONDS_PER_MINUTE
  );
}

/**
 * Parses user-typed strings like "14:30", "2:30 PM", "1430", or "۱۴:۳۰" into a TimeValue.
 */
export function parseTimeInput(raw: string): TimeValue | null {
  const normalized = toLatinDigits(raw).trim();
  if (!normalized) return null;

  const compactMatch = COMPACT_FOUR_DIGITS_REGEX.exec(normalized);
  if (compactMatch) {
    const h = Number(compactMatch[1]);
    const m = Number(compactMatch[2]);
    return isValidTimeParts(h, m, 0) ? { hours: h, minutes: m, seconds: 0 } : null;
  }

  const match = TIME_STRING_REGEX.exec(normalized);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] !== undefined ? Number(match[3]) : 0;
  const meridiem = match[4]?.toLowerCase();

  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    const isPm = meridiem.startsWith('p') || meridiem === 'ب.ظ';
    if (isPm && hours < 12) hours += 12;
    if (!isPm && hours === 12) hours = 0;
  }

  return isValidTimeParts(hours, minutes, seconds) ? { hours, minutes, seconds } : null;
}

/**
 * Coerces string, Date, minutes-since-midnight, or TimeValue object into a normalized TimeValue.
 */
export function coerceToTimeValue(input: TimeInput): TimeValue | null {
  if (input === null || input === undefined || input === '') return null;

  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return null;
    return { hours: input.getHours(), minutes: input.getMinutes(), seconds: input.getSeconds() };
  }

  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return null;
    const totalMinutes = ((Math.round(input) % 1440) + 1440) % 1440;
    return {
      hours: Math.floor(totalMinutes / 60),
      minutes: totalMinutes % 60,
      seconds: 0,
    };
  }

  if (typeof input === 'string') {
    return parseTimeInput(input);
  }

  if (typeof input === 'object' && 'hours' in input && 'minutes' in input) {
    const secs = input.seconds ?? 0;
    return isValidTimeParts(input.hours, input.minutes, secs)
      ? { hours: input.hours, minutes: input.minutes, seconds: secs }
      : null;
  }

  return null;
}

/**
 * Formats a TimeValue into a localized 12h or 24h display string.
 */
export function formatTime(
  time: TimeValue | null | undefined,
  options: FormatTimeOptions = {},
): string {
  if (!time) return '';
  const use24Hour = options.use24Hour ?? true;
  const showSeconds = options.showSeconds ?? false;
  const isPersian = (options.locale ?? 'en-US').toLowerCase().startsWith('fa');

  const displayHour = use24Hour ? time.hours : time.hours % 12 === 0 ? 12 : time.hours % 12;
  const base = showSeconds
    ? `${padTwo(displayHour)}:${padTwo(time.minutes)}:${padTwo(time.seconds)}`
    : `${padTwo(displayHour)}:${padTwo(time.minutes)}`;

  const suffix = use24Hour
    ? ''
    : time.hours < 12
      ? isPersian
        ? ' ق.ظ'
        : ' AM'
      : isPersian
        ? ' ب.ظ'
        : ' PM';

  const result = `${base}${suffix}`;
  return options.persianDigits ? toPersianDigits(result) : result;
}

export function isTimeDisabled(time: TimeValue, constraints: TimeConstraintOptions): boolean {
  if (constraints.minTime && compareTimes(time, constraints.minTime) < 0) {
    return true;
  }
  if (constraints.maxTime && compareTimes(time, constraints.maxTime) > 0) {
    return true;
  }
  if (typeof constraints.disabledTimes === 'function') {
    return constraints.disabledTimes(time);
  }
  if (Array.isArray(constraints.disabledTimes)) {
    return constraints.disabledTimes.some((item) => item.hours === time.hours && item.minutes === time.minutes);
  }
  return false;
}

export function buildHourOptions(options: {
  readonly selectedHour24: number;
  readonly use24Hour: boolean;
  readonly hourStep: number;
  readonly persianDigits: boolean;
  readonly minTime: TimeValue | null;
  readonly maxTime: TimeValue | null;
}): readonly TimeNumberOption[] {
  const step = Math.max(1, options.hourStep);
  const results: TimeNumberOption[] = [];

  if (options.use24Hour) {
    for (let h = 0; h < HOURS_PER_DAY; h += step) {
      const label = options.persianDigits ? toPersianDigits(padTwo(h)) : padTwo(h);
      const minBlocked = options.minTime ? h < options.minTime.hours : false;
      const maxBlocked = options.maxTime ? h > options.maxTime.hours : false;
      results.push({
        value: h,
        label,
        isSelected: options.selectedHour24 === h,
        isDisabled: minBlocked || maxBlocked,
      });
    }
    return results;
  }

  const isPm = options.selectedHour24 >= 12;
  const selected12 = options.selectedHour24 % 12 === 0 ? 12 : options.selectedHour24 % 12;
  for (let h12 = 1; h12 <= 12; h12 += step) {
    const h24 = isPm ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
    const minBlocked = options.minTime ? h24 < options.minTime.hours : false;
    const maxBlocked = options.maxTime ? h24 > options.maxTime.hours : false;
    const label = options.persianDigits ? toPersianDigits(padTwo(h12)) : padTwo(h12);
    results.push({
      value: h24,
      label,
      isSelected: selected12 === h12,
      isDisabled: minBlocked || maxBlocked,
    });
  }
  return results;
}

export function buildMinuteOrSecondOptions(options: {
  readonly selectedValue: number;
  readonly step: number;
  readonly persianDigits: boolean;
}): readonly TimeNumberOption[] {
  const step = Math.max(1, options.step);
  const results: TimeNumberOption[] = [];
  for (let i = 0; i < MINUTES_PER_HOUR; i += step) {
    const label = options.persianDigits ? toPersianDigits(padTwo(i)) : padTwo(i);
    results.push({
      value: i,
      label,
      isSelected: options.selectedValue === i,
      isDisabled: false,
    });
  }
  return results;
}

function dialPoint(angleDeg: number, radius: number): { readonly x: number; readonly y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((DIAL_CENTER + radius * Math.cos(rad)).toFixed(2)),
    y: Number((DIAL_CENTER + radius * Math.sin(rad)).toFixed(2)),
  };
}

/**
 * Generates positioned numbers and hand geometry for the interactive SVG clock dial.
 */
export function buildClockDialTicks(options: {
  readonly segment: DialSegment;
  readonly selectedTime: TimeValue;
  readonly use24Hour: boolean;
  readonly persianDigits: boolean;
  readonly minTime: TimeValue | null;
  readonly maxTime: TimeValue | null;
}): {
  readonly ticks: readonly ClockDialTick[];
  readonly handX: number;
  readonly handY: number;
} {
  if (options.segment === 'hours') {
    const ticks: ClockDialTick[] = [];
    // Outer ring: 12, 1..11
    for (let i = 0; i < 12; i += 1) {
      const displayNum = i === 0 ? 12 : i;
      const value24 = options.use24Hour
        ? displayNum
        : options.selectedTime.hours >= 12
          ? displayNum === 12
            ? 12
            : displayNum + 12
          : displayNum === 12
            ? 0
            : displayNum;
      const pos = dialPoint(i * 30, DIAL_OUTER_RADIUS);
      const isSelected = options.use24Hour
        ? options.selectedTime.hours === value24
        : (options.selectedTime.hours % 12 || 12) === displayNum;

      ticks.push({
        value: value24,
        label: options.persianDigits ? toPersianDigits(displayNum) : String(displayNum),
        x: pos.x,
        y: pos.y,
        isInner: false,
        isSelected,
        isDisabled:
          (options.minTime !== null && value24 < options.minTime.hours) ||
          (options.maxTime !== null && value24 > options.maxTime.hours),
      });
    }

    // Inner ring for 24h mode: 00, 13..23
    if (options.use24Hour) {
      for (let i = 0; i < 12; i += 1) {
        const value24 = i === 0 ? 0 : i + 12;
        const rawLabel = value24 === 0 ? '00' : String(value24);
        const pos = dialPoint(i * 30, DIAL_INNER_RADIUS);
        ticks.push({
          value: value24,
          label: options.persianDigits ? toPersianDigits(rawLabel) : rawLabel,
          x: pos.x,
          y: pos.y,
          isInner: true,
          isSelected: options.selectedTime.hours === value24,
          isDisabled:
            (options.minTime !== null && value24 < options.minTime.hours) ||
            (options.maxTime !== null && value24 > options.maxTime.hours),
        });
      }
    }

    const hourMod = options.selectedTime.hours % 12;
    const isInnerSelected =
      options.use24Hour && (options.selectedTime.hours === 0 || options.selectedTime.hours >= 13);
    const handPos = dialPoint(
      hourMod * 30,
      isInnerSelected ? DIAL_INNER_RADIUS : DIAL_OUTER_RADIUS,
    );
    return { ticks, handX: handPos.x, handY: handPos.y };
  }

  const currentValue =
    options.segment === 'minutes' ? options.selectedTime.minutes : options.selectedTime.seconds;
  const ticks: ClockDialTick[] = [];
  for (let i = 0; i < 12; i += 1) {
    const val = i * 5;
    const pos = dialPoint(i * 30, DIAL_OUTER_RADIUS);
    const labelStr = padTwo(val);
    ticks.push({
      value: val,
      label: options.persianDigits ? toPersianDigits(labelStr) : labelStr,
      x: pos.x,
      y: pos.y,
      isInner: false,
      isSelected: currentValue === val,
      isDisabled: false,
    });
  }
  const handPos = dialPoint(currentValue * 6, DIAL_OUTER_RADIUS);
  return { ticks, handX: handPos.x, handY: handPos.y };
}

/**
 * Generates clickable time slot pills for the quick-slot grid variant.
 */
export function buildTimeSlotsGrid(options: {
  readonly slotStep: number;
  readonly use24Hour: boolean;
  readonly locale: string;
  readonly persianDigits: boolean;
  readonly selectedSingle: TimeValue | null;
  readonly rangeStart: TimeValue | null;
  readonly rangeEnd: TimeValue | null;
  readonly minTime: TimeValue | null;
  readonly maxTime: TimeValue | null;
  readonly disabledTimes: ReadonlyArray<TimeValue> | TimeDisabledFn | null;
}): readonly TimeSlotCell[] {
  const step = Math.max(5, options.slotStep);
  const startMin = options.minTime ? options.minTime.hours * 60 + options.minTime.minutes : 0;
  const endMin = options.maxTime ? options.maxTime.hours * 60 + options.maxTime.minutes : 23 * 60 + 59;
  const slots: TimeSlotCell[] = [];

  for (let total = 0; total < 1440; total += step) {
    if (total < startMin || total > endMin) continue;
    const time: TimeValue = {
      hours: Math.floor(total / 60),
      minutes: total % 60,
      seconds: 0,
    };
    const isRangeStart = isSameTime(time, options.rangeStart);
    const isRangeEnd = isSameTime(time, options.rangeEnd);
    const isInRange = Boolean(
      options.rangeStart &&
        options.rangeEnd &&
        compareTimes(time, options.rangeStart) > 0 &&
        compareTimes(time, options.rangeEnd) < 0,
    );
    const isSelected = isSameTime(time, options.selectedSingle) || isRangeStart || isRangeEnd;
    const isDisabled = isTimeDisabled(time, {
      minTime: options.minTime,
      maxTime: options.maxTime,
      disabledTimes: options.disabledTimes,
    });

    slots.push({
      key: `${padTwo(time.hours)}:${padTwo(time.minutes)}`,
      time,
      label: formatTime(time, {
        use24Hour: options.use24Hour,
        showSeconds: false,
        locale: options.locale,
        persianDigits: options.persianDigits,
      }),
      isSelected,
      isRangeStart,
      isRangeEnd,
      isInRange,
      isDisabled,
    });
  }

  return slots;
}

/**
 * Returns default quick-select presets for single or range time selection.
 */
export function buildDefaultTimePresets(
  mode: 'single' | 'range',
  locale = 'en-US',
): readonly TimePreset[] {
  const isPersian = locale.toLowerCase().startsWith('fa');

  if (mode === 'range') {
    return [
      {
        id: 'morning-shift',
        label: isPersian ? 'نوبت صبح (۹ تا ۱۳)' : 'Morning (09:00 – 13:00)',
        getValue: () => ({
          start: { hours: 9, minutes: 0, seconds: 0 },
          end: { hours: 13, minutes: 0, seconds: 0 },
        }),
      },
      {
        id: 'workday',
        label: isPersian ? 'روز کاری (۹ تا ۱۷)' : 'Workday (09:00 – 17:00)',
        getValue: () => ({
          start: { hours: 9, minutes: 0, seconds: 0 },
          end: { hours: 17, minutes: 0, seconds: 0 },
        }),
      },
      {
        id: 'afternoon',
        label: isPersian ? 'عصر (۱۳ تا ۱۸)' : 'Afternoon (13:00 – 18:00)',
        getValue: () => ({
          start: { hours: 13, minutes: 0, seconds: 0 },
          end: { hours: 18, minutes: 0, seconds: 0 },
        }),
      },
      {
        id: 'evening',
        label: isPersian ? 'شب (۱۸ تا ۲۲)' : 'Evening (18:00 – 22:00)',
        getValue: () => ({
          start: { hours: 18, minutes: 0, seconds: 0 },
          end: { hours: 22, minutes: 0, seconds: 0 },
        }),
      },
    ];
  }

  return [
    {
      id: 'now',
      label: isPersian ? 'اکنون' : 'Now',
      getValue: () => {
        const d = new Date();
        return { hours: d.getHours(), minutes: d.getMinutes(), seconds: d.getSeconds() };
      },
    },
    {
      id: 'morning',
      label: isPersian ? 'صبح (۰۹:۰۰)' : 'Morning (09:00)',
      getValue: () => ({ hours: 9, minutes: 0, seconds: 0 }),
    },
    {
      id: 'noon',
      label: isPersian ? 'ظهر (۱۲:۰۰)' : 'Noon (12:00)',
      getValue: () => ({ hours: 12, minutes: 0, seconds: 0 }),
    },
    {
      id: 'afternoon',
      label: isPersian ? 'بعدازظهر (۱۵:۰۰)' : 'Afternoon (15:00)',
      getValue: () => ({ hours: 15, minutes: 0, seconds: 0 }),
    },
    {
      id: 'evening',
      label: isPersian ? 'غروب (۱۸:۰۰)' : 'Evening (18:00)',
      getValue: () => ({ hours: 18, minutes: 0, seconds: 0 }),
    },
  ];
}
