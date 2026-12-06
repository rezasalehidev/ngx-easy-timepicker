export type TimePickerMode = 'single' | 'range';

export type TimePickerVariant = 'wheel' | 'dial' | 'grid';

export type TimePickerTheme = 'light' | 'dark' | 'auto';

export type TimePickerSize = 'sm' | 'md' | 'lg';

export type TimePickerAppearance = 'default' | 'outline' | 'filled' | 'minimal';

export type TimeValueType = 'string' | 'object' | 'date' | 'minutes';

export type TextDirection = 'auto' | 'ltr' | 'rtl';

export type DialSegment = 'hours' | 'minutes' | 'seconds';

export interface TimeValue {
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
}

export type PrimitiveTimeValue = string | TimeValue | Date | number;

export type TimeInput = PrimitiveTimeValue | null | undefined;

export interface TimeRangeValue<T = PrimitiveTimeValue> {
  readonly start: T | null;
  readonly end: T | null;
}

export type TimepickerValue = PrimitiveTimeValue | TimeRangeValue<PrimitiveTimeValue> | null;

export type TimeDisabledFn = (time: TimeValue) => boolean;

export interface TimePreset {
  readonly id: string;
  readonly label: string;
  readonly getValue: () => TimeValue | TimeRangeValue<TimeValue>;
}

export interface TimeNumberOption {
  readonly value: number;
  readonly label: string;
  readonly isSelected: boolean;
  readonly isDisabled: boolean;
}

export interface ClockDialTick {
  readonly value: number;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly isInner: boolean;
  readonly isSelected: boolean;
  readonly isDisabled: boolean;
}

export interface TimeSlotCell {
  readonly key: string;
  readonly time: TimeValue;
  readonly label: string;
  readonly isSelected: boolean;
  readonly isRangeStart: boolean;
  readonly isRangeEnd: boolean;
  readonly isInRange: boolean;
  readonly isDisabled: boolean;
}

export interface EasyTimepickerConfig {
  readonly variant?: TimePickerVariant;
  readonly locale?: string;
  readonly valueType?: TimeValueType;
  readonly use24Hour?: boolean;
  readonly showSeconds?: boolean;
  readonly hourStep?: number;
  readonly minuteStep?: number;
  readonly secondStep?: number;
  readonly theme?: TimePickerTheme;
  readonly size?: TimePickerSize;
  readonly appearance?: TimePickerAppearance;
  readonly dir?: TextDirection;
  readonly accentColor?: string | null;
  readonly persianDigits?: boolean;
  readonly showNowButton?: boolean;
  readonly clearable?: boolean;
  readonly closeOnSelect?: boolean;
}

export interface TimeValidationErrors {
  readonly invalidTime?: { readonly raw: string };
  readonly minTime?: { readonly min: TimeValue; readonly actual: TimeValue };
  readonly maxTime?: { readonly max: TimeValue; readonly actual: TimeValue };
  readonly disabledTime?: { readonly actual: TimeValue };
  readonly invalidRange?: { readonly start: TimeValue; readonly end: TimeValue };
}
