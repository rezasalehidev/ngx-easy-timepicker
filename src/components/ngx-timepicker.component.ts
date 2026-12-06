import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  type AbstractControl,
  type ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  type ValidationErrors,
  type Validator,
} from '@angular/forms';
import { DEFAULT_TIMEPICKER_CONFIG, NGX_TIMEPICKER_CONFIG } from '../config/timepicker-config';
import {
  buildClockDialTicks,
  buildDefaultTimePresets,
  buildHourOptions,
  buildMinuteOrSecondOptions,
  buildTimeSlotsGrid,
  coerceToTimeValue,
  compareTimes,
  formatTime,
  isTimeDisabled,
  parseTimeInput,
  toPersianDigits,
} from '../core/time-utils';
import type {
  DialSegment,
  TextDirection,
  TimeDisabledFn,
  TimeInput,
  TimeNumberOption,
  TimePickerAppearance,
  TimePickerMode,
  TimePickerSize,
  TimePickerTheme,
  TimePickerVariant,
  TimePreset,
  TimeRangeValue,
  TimeSlotCell,
  TimeValidationErrors,
  TimeValue,
  TimeValueType,
  TimepickerValue,
} from '../core/types';
import { normalizeTimepickerValue, serializeTimepickerValue } from '../core/value-codec';
import { NGX_TIMEPICKER_STYLES } from './ngx-timepicker.styles';
import { NGX_TIMEPICKER_TEMPLATE } from './ngx-timepicker.template';

let nextTimepickerId = 0;

const DEFAULT_ACTIVE_TIME: TimeValue = { hours: 9, minutes: 0, seconds: 0 };

@Component({
  selector: 'ngx-timepicker',
  exportAs: 'ngxTimepicker',
  standalone: true,
  template: NGX_TIMEPICKER_TEMPLATE,
  styles: [NGX_TIMEPICKER_STYLES],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgxTimepickerComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NgxTimepickerComponent),
      multi: true,
    },
  ],
  host: {
    class: 'ntp-host',
    '[attr.data-theme]': 'resolvedTheme()',
    '[attr.data-size]': 'resolvedSize()',
    '[attr.data-appearance]': 'resolvedAppearance()',
    '[attr.dir]': 'resolvedDir()',
    '[style.--ntp-accent]': 'resolvedAccentColor()',
    '[class.ntp-inline]': 'inline()',
    '[class.ntp-disabled]': 'isDisabled()',
  },
})
export class NgxTimepickerComponent implements ControlValueAccessor, Validator {
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly injectedConfig = inject(NGX_TIMEPICKER_CONFIG, { optional: true });
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('timeInput');

  readonly value = model<TimepickerValue>(null);
  readonly mode = input<TimePickerMode>('single');
  readonly variant = input<TimePickerVariant | undefined>(undefined);
  readonly locale = input<string | undefined>(undefined);
  readonly valueType = input<TimeValueType | undefined>(undefined);
  readonly use24Hour = input<boolean | undefined>(undefined);
  readonly showSeconds = input<boolean | undefined>(undefined);
  readonly hourStep = input<number | undefined>(undefined);
  readonly minuteStep = input<number | undefined>(undefined);
  readonly secondStep = input<number | undefined>(undefined);
  readonly minTime = input<TimeInput>(null);
  readonly maxTime = input<TimeInput>(null);
  readonly disabledTimes = input<ReadonlyArray<TimeInput> | TimeDisabledFn | null>(null);
  readonly presets = input<boolean | ReadonlyArray<TimePreset>>(false);
  readonly inline = input<boolean>(false);
  readonly showNowButton = input<boolean | undefined>(undefined);
  readonly clearable = input<boolean | undefined>(undefined);
  readonly persianDigits = input<boolean | undefined>(undefined);
  readonly theme = input<TimePickerTheme | undefined>(undefined);
  readonly size = input<TimePickerSize | undefined>(undefined);
  readonly appearance = input<TimePickerAppearance | undefined>(undefined);
  readonly accentColor = input<string | null | undefined>(undefined);
  readonly panelClass = input<string>('');
  readonly dir = input<TextDirection | undefined>(undefined);
  readonly placeholder = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly closeOnSelect = input<boolean | undefined>(undefined);
  readonly label = input<string>('');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly inputId = input<string>(`ntp-input-${++nextTimepickerId}`);

  readonly opened = output<void>();
  readonly closed = output<void>();

  readonly isOpen = signal<boolean>(false);
  readonly dropUp = signal<boolean>(false);
  readonly activeRangePart = signal<'start' | 'end'>('start');
  readonly activeDialSegment = signal<DialSegment>('hours');
  readonly typedInput = signal<string | null>(null);
  readonly parseError = signal<string | null>(null);

  private readonly cvaDisabled = signal<boolean>(false);
  private onChangeFn: (val: TimepickerValue) => void = () => {};
  private onTouchedFn: () => void = () => {};
  private onValidatorChangeFn: () => void = () => {};

  readonly resolvedVariant = computed<TimePickerVariant>(
    () => this.variant() ?? this.injectedConfig?.variant ?? DEFAULT_TIMEPICKER_CONFIG.variant,
  );

  readonly resolvedLocale = computed<string>(
    () => this.locale() ?? this.injectedConfig?.locale ?? DEFAULT_TIMEPICKER_CONFIG.locale,
  );

  readonly resolvedValueType = computed<TimeValueType>(
    () => this.valueType() ?? this.injectedConfig?.valueType ?? DEFAULT_TIMEPICKER_CONFIG.valueType,
  );

  readonly resolvedUse24Hour = computed<boolean>(
    () => this.use24Hour() ?? this.injectedConfig?.use24Hour ?? DEFAULT_TIMEPICKER_CONFIG.use24Hour,
  );

  readonly resolvedShowSeconds = computed<boolean>(
    () =>
      this.showSeconds() ??
      this.injectedConfig?.showSeconds ??
      DEFAULT_TIMEPICKER_CONFIG.showSeconds,
  );

  readonly resolvedHourStep = computed<number>(
    () => this.hourStep() ?? this.injectedConfig?.hourStep ?? DEFAULT_TIMEPICKER_CONFIG.hourStep,
  );

  readonly resolvedMinuteStep = computed<number>(
    () =>
      this.minuteStep() ??
      this.injectedConfig?.minuteStep ??
      DEFAULT_TIMEPICKER_CONFIG.minuteStep,
  );

  readonly resolvedSecondStep = computed<number>(
    () =>
      this.secondStep() ??
      this.injectedConfig?.secondStep ??
      DEFAULT_TIMEPICKER_CONFIG.secondStep,
  );

  readonly resolvedTheme = computed<TimePickerTheme>(
    () => this.theme() ?? this.injectedConfig?.theme ?? DEFAULT_TIMEPICKER_CONFIG.theme,
  );

  readonly resolvedSize = computed<TimePickerSize>(
    () => this.size() ?? this.injectedConfig?.size ?? DEFAULT_TIMEPICKER_CONFIG.size,
  );

  readonly resolvedAppearance = computed<TimePickerAppearance>(
    () =>
      this.appearance() ?? this.injectedConfig?.appearance ?? DEFAULT_TIMEPICKER_CONFIG.appearance,
  );

  readonly resolvedAccentColor = computed<string | null>(
    () =>
      this.accentColor() ?? this.injectedConfig?.accentColor ?? DEFAULT_TIMEPICKER_CONFIG.accentColor,
  );

  readonly resolvedDir = computed<'ltr' | 'rtl'>(() => {
    const configured = this.dir() ?? this.injectedConfig?.dir ?? DEFAULT_TIMEPICKER_CONFIG.dir;
    if (configured === 'ltr' || configured === 'rtl') return configured;
    const loc = this.resolvedLocale().toLowerCase();
    return loc.startsWith('fa') || loc.startsWith('ar') || loc.startsWith('he') ? 'rtl' : 'ltr';
  });

  readonly isPersianUi = computed<boolean>(() =>
    this.resolvedLocale().toLowerCase().startsWith('fa'),
  );

  readonly resolvedPersianDigits = computed<boolean>(
    () =>
      this.persianDigits() ??
      this.injectedConfig?.persianDigits ??
      this.isPersianUi(),
  );

  readonly resolvedShowNow = computed<boolean>(
    () =>
      this.showNowButton() ??
      this.injectedConfig?.showNowButton ??
      DEFAULT_TIMEPICKER_CONFIG.showNowButton,
  );

  readonly resolvedClearable = computed<boolean>(
    () => this.clearable() ?? this.injectedConfig?.clearable ?? DEFAULT_TIMEPICKER_CONFIG.clearable,
  );

  readonly resolvedCloseOnSelect = computed<boolean>(
    () =>
      this.closeOnSelect() ??
      this.injectedConfig?.closeOnSelect ??
      DEFAULT_TIMEPICKER_CONFIG.closeOnSelect,
  );

  readonly isDisabled = computed<boolean>(() => this.disabled() || this.cvaDisabled());
  readonly panelOpen = computed<boolean>(() => this.inline() || this.isOpen());
  readonly normalizedState = computed(() => normalizeTimepickerValue(this.value(), this.mode()));

  readonly coercedMinTime = computed<TimeValue | null>(() => coerceToTimeValue(this.minTime()));
  readonly coercedMaxTime = computed<TimeValue | null>(() => coerceToTimeValue(this.maxTime()));

  readonly coercedDisabledTimes = computed<ReadonlyArray<TimeValue> | TimeDisabledFn | null>(() => {
    const raw = this.disabledTimes();
    if (!raw) return null;
    if (typeof raw === 'function') return raw;
    return raw
      .map((item) => coerceToTimeValue(item))
      .filter((item): item is TimeValue => item !== null);
  });

  readonly activeEditableTime = computed<TimeValue>(() => {
    const state = this.normalizedState();
    if (this.mode() === 'single') {
      return state.single ?? DEFAULT_ACTIVE_TIME;
    }
    return this.activeRangePart() === 'start'
      ? (state.range.start ?? DEFAULT_ACTIVE_TIME)
      : (state.range.end ?? state.range.start ?? DEFAULT_ACTIVE_TIME);
  });

  readonly isPm = computed<boolean>(() => this.activeEditableTime().hours >= 12);

  readonly formattedActiveHour = computed<string>(() => {
    const h24 = this.activeEditableTime().hours;
    const h = this.resolvedUse24Hour() ? h24 : h24 % 12 === 0 ? 12 : h24 % 12;
    const padded = String(h).padStart(2, '0');
    return this.resolvedPersianDigits() ? toPersianDigits(padded) : padded;
  });

  readonly formattedActiveMinute = computed<string>(() => {
    const padded = String(this.activeEditableTime().minutes).padStart(2, '0');
    return this.resolvedPersianDigits() ? toPersianDigits(padded) : padded;
  });

  readonly formattedActiveSecond = computed<string>(() => {
    const padded = String(this.activeEditableTime().seconds).padStart(2, '0');
    return this.resolvedPersianDigits() ? toPersianDigits(padded) : padded;
  });

  readonly formattedRangeStart = computed<string>(() => {
    const start = this.normalizedState().range.start;
    if (!start) return '--:--';
    return formatTime(start, {
      use24Hour: this.resolvedUse24Hour(),
      showSeconds: this.resolvedShowSeconds(),
      locale: this.resolvedLocale(),
      persianDigits: this.resolvedPersianDigits(),
    });
  });

  readonly formattedRangeEnd = computed<string>(() => {
    const end = this.normalizedState().range.end;
    if (!end) return '--:--';
    return formatTime(end, {
      use24Hour: this.resolvedUse24Hour(),
      showSeconds: this.resolvedShowSeconds(),
      locale: this.resolvedLocale(),
      persianDigits: this.resolvedPersianDigits(),
    });
  });

  readonly hourOptions = computed<readonly TimeNumberOption[]>(() =>
    buildHourOptions({
      selectedHour24: this.activeEditableTime().hours,
      use24Hour: this.resolvedUse24Hour(),
      hourStep: this.resolvedHourStep(),
      persianDigits: this.resolvedPersianDigits(),
      minTime: this.coercedMinTime(),
      maxTime: this.coercedMaxTime(),
    }),
  );

  readonly minuteOptions = computed<readonly TimeNumberOption[]>(() =>
    buildMinuteOrSecondOptions({
      selectedValue: this.activeEditableTime().minutes,
      step: this.resolvedMinuteStep(),
      persianDigits: this.resolvedPersianDigits(),
    }),
  );

  readonly secondOptions = computed<readonly TimeNumberOption[]>(() =>
    buildMinuteOrSecondOptions({
      selectedValue: this.activeEditableTime().seconds,
      step: this.resolvedSecondStep(),
      persianDigits: this.resolvedPersianDigits(),
    }),
  );

  readonly dialGeometry = computed(() =>
    buildClockDialTicks({
      segment: this.activeDialSegment(),
      selectedTime: this.activeEditableTime(),
      use24Hour: this.resolvedUse24Hour(),
      persianDigits: this.resolvedPersianDigits(),
      minTime: this.coercedMinTime(),
      maxTime: this.coercedMaxTime(),
    }),
  );

  readonly timeSlotCells = computed<readonly TimeSlotCell[]>(() => {
    const state = this.normalizedState();
    return buildTimeSlotsGrid({
      slotStep: Math.max(5, this.resolvedMinuteStep()),
      use24Hour: this.resolvedUse24Hour(),
      locale: this.resolvedLocale(),
      persianDigits: this.resolvedPersianDigits(),
      selectedSingle: this.mode() === 'single' ? state.single : null,
      rangeStart: this.mode() === 'range' ? state.range.start : null,
      rangeEnd: this.mode() === 'range' ? state.range.end : null,
      minTime: this.coercedMinTime(),
      maxTime: this.coercedMaxTime(),
      disabledTimes: this.coercedDisabledTimes(),
    });
  });

  readonly activePresets = computed<readonly TimePreset[]>(() => {
    const raw = this.presets();
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    return buildDefaultTimePresets(this.mode(), this.resolvedLocale());
  });

  readonly displayText = computed<string>(() => {
    const typed = this.typedInput();
    if (typed !== null) return typed;

    const state = this.normalizedState();
    const fmt = {
      use24Hour: this.resolvedUse24Hour(),
      showSeconds: this.resolvedShowSeconds(),
      locale: this.resolvedLocale(),
      persianDigits: this.resolvedPersianDigits(),
    };

    if (this.mode() === 'single') {
      return formatTime(state.single, fmt);
    }

    if (!state.range.start && !state.range.end) return '';
    const sep = this.isPersianUi() ? ' تا ' : ' → ';
    const startStr = state.range.start ? formatTime(state.range.start, fmt) : '--:--';
    const endStr = state.range.end ? formatTime(state.range.end, fmt) : '--:--';
    return `${startStr}${sep}${endStr}`;
  });

  readonly resolvedPlaceholder = computed<string>(() => {
    if (this.placeholder()) return this.placeholder();
    if (this.mode() === 'range') {
      return this.isPersianUi() ? 'انتخاب بازه ساعت...' : 'Select time range...';
    }
    return this.isPersianUi() ? 'انتخاب ساعت...' : 'Select time...';
  });

  readonly hasValue = computed<boolean>(() => {
    const state = this.normalizedState();
    return this.mode() === 'single'
      ? state.single !== null
      : state.range.start !== null || state.range.end !== null;
  });

  readonly validationErrorText = computed<string>(() => {
    if (this.error()) return this.error();
    return this.parseError() ?? '';
  });

  readonly nowButtonLabel = computed<string>(() => (this.isPersianUi() ? 'اکنون' : 'Now'));
  readonly clearButtonLabel = computed<string>(() => (this.isPersianUi() ? 'پاک کردن' : 'Clear'));
  readonly applyButtonLabel = computed<string>(() => (this.isPersianUi() ? 'تایید' : 'Apply'));

  constructor() {
    if (this.isBrowser) {
      const handlePointerDown = (event: Event) => {
        if (!this.isOpen() || this.inline()) return;
        const target = event.target as Node | null;
        if (target && !this.hostEl.nativeElement.contains(target)) {
          this.closePopover(false);
        }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && this.isOpen() && !this.inline()) {
          event.preventDefault();
          this.closePopover(true);
        }
      };

      this.doc.addEventListener('pointerdown', handlePointerDown);
      this.doc.addEventListener('keydown', handleKeyDown);

      this.destroyRef.onDestroy(() => {
        this.doc.removeEventListener('pointerdown', handlePointerDown);
        this.doc.removeEventListener('keydown', handleKeyDown);
      });
    }
  }

  writeValue(value: TimepickerValue): void {
    this.typedInput.set(null);
    this.parseError.set(null);
    this.value.set(value);
  }

  registerOnChange(fn: (value: TimepickerValue) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChangeFn = fn;
  }

  validate(_control: AbstractControl): ValidationErrors | null {
    if (this.parseError()) {
      return { invalidTime: { raw: this.typedInput() ?? '' } } satisfies TimeValidationErrors;
    }

    const state = this.normalizedState();
    const candidates: TimeValue[] = [];

    if (this.mode() === 'single' && state.single) {
      candidates.push(state.single);
    } else if (this.mode() === 'range') {
      if (state.range.start && state.range.end && compareTimes(state.range.start, state.range.end) > 0) {
        return {
          invalidRange: { start: state.range.start, end: state.range.end },
        } satisfies TimeValidationErrors;
      }
      if (state.range.start) candidates.push(state.range.start);
      if (state.range.end) candidates.push(state.range.end);
    }

    const min = this.coercedMinTime();
    const max = this.coercedMaxTime();

    for (const candidate of candidates) {
      if (min && compareTimes(candidate, min) < 0) {
        return { minTime: { min, actual: candidate } } satisfies TimeValidationErrors;
      }
      if (max && compareTimes(candidate, max) > 0) {
        return { maxTime: { max, actual: candidate } } satisfies TimeValidationErrors;
      }
      if (
        isTimeDisabled(candidate, {
          minTime: min,
          maxTime: max,
          disabledTimes: this.coercedDisabledTimes(),
        })
      ) {
        return { disabledTime: { actual: candidate } } satisfies TimeValidationErrors;
      }
    }

    return null;
  }

  togglePopover(): void {
    if (this.isDisabled() || this.inline()) return;
    if (this.isOpen()) {
      this.closePopover(false);
    } else {
      this.openPopover();
    }
  }

  openPopover(): void {
    if (this.isDisabled() || this.inline() || this.isOpen()) return;
    this.activeDialSegment.set('hours');
    this.updatePopoverPlacement();
    this.isOpen.set(true);
    this.opened.emit();
  }

  closePopover(restoreFocus: boolean): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.onTouchedFn();
    this.closed.emit();
    if (restoreFocus && this.isBrowser) {
      this.inputElement()?.nativeElement.focus();
    }
  }

  onInputFocus(): void {
    if (this.readonly() && !this.isOpen()) {
      this.openPopover();
    }
  }

  onInputChange(event: Event): void {
    if (this.mode() !== 'single' || this.readonly() || this.isDisabled()) return;
    const raw = (event.target as HTMLInputElement).value;
    this.typedInput.set(raw);

    if (!raw.trim()) {
      this.parseError.set(null);
      this.commitSingle(null, false);
      return;
    }

    const parsed = parseTimeInput(raw);
    if (parsed) {
      this.parseError.set(null);
      this.commitSingle(parsed, false);
    } else {
      this.parseError.set(this.isPersianUi() ? 'فرمت ساعت معتبر نیست' : 'Invalid time format');
      this.onValidatorChangeFn();
    }
  }

  onInputBlur(): void {
    this.typedInput.set(null);
    this.onTouchedFn();
  }

  onInputKeyDown(event: KeyboardEvent): void {
    if (this.mode() !== 'single' || this.readonly() || this.isDisabled()) return;
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;

    event.preventDefault();
    const step = Math.max(1, this.resolvedMinuteStep());
    const delta = event.key === 'ArrowUp' ? step : -step;
    const base = this.normalizedState().single ?? DEFAULT_ACTIVE_TIME;
    const total = ((base.hours * 60 + base.minutes + delta) % 1440 + 1440) % 1440;
    this.commitSingle(
      { hours: Math.floor(total / 60), minutes: total % 60, seconds: base.seconds },
      false,
    );
  }

  setActiveRangePart(part: 'start' | 'end'): void {
    this.activeRangePart.set(part);
  }

  setDialSegment(segment: DialSegment): void {
    this.activeDialSegment.set(segment);
  }

  selectHour(hour24: number): void {
    const base = this.activeEditableTime();
    this.applyActivePart({ ...base, hours: hour24 }, false);
  }

  selectMinute(minute: number): void {
    const base = this.activeEditableTime();
    this.applyActivePart({ ...base, minutes: minute }, false);
  }

  selectSecond(second: number): void {
    const base = this.activeEditableTime();
    this.applyActivePart({ ...base, seconds: second }, false);
  }

  setMeridiem(meridiem: 'am' | 'pm'): void {
    const base = this.activeEditableTime();
    const nextHours =
      meridiem === 'pm'
        ? base.hours < 12
          ? base.hours + 12
          : base.hours
        : base.hours >= 12
          ? base.hours - 12
          : base.hours;
    this.applyActivePart({ ...base, hours: nextHours }, false);
  }

  onDialTickClick(value: number): void {
    const seg = this.activeDialSegment();
    if (seg === 'hours') {
      this.selectHour(value);
      this.activeDialSegment.set('minutes');
      return;
    }
    if (seg === 'minutes') {
      this.selectMinute(value);
      if (this.resolvedShowSeconds()) {
        this.activeDialSegment.set('seconds');
      } else if (this.resolvedCloseOnSelect() && this.mode() === 'single') {
        this.closePopover(true);
      }
      return;
    }
    this.selectSecond(value);
  }

  onSlotClick(slot: TimeSlotCell): void {
    if (slot.isDisabled || this.isDisabled()) return;
    if (this.mode() === 'single') {
      this.commitSingle(slot.time, this.resolvedCloseOnSelect());
      return;
    }

    const current = this.normalizedState().range;
    if (!current.start || (current.start && current.end)) {
      this.commitRange({ start: slot.time, end: null }, false);
      this.activeRangePart.set('end');
      return;
    }

    const ordered: TimeRangeValue<TimeValue> =
      compareTimes(slot.time, current.start) < 0
        ? { start: slot.time, end: current.start }
        : { start: current.start, end: slot.time };
    this.commitRange(ordered, this.resolvedCloseOnSelect());
  }

  onPresetClick(preset: TimePreset): void {
    if (this.isDisabled()) return;
    const raw = preset.getValue();
    this.typedInput.set(null);
    this.parseError.set(null);

    if (this.mode() === 'range' && 'start' in raw) {
      this.commitRange({ start: raw.start, end: raw.end }, this.resolvedCloseOnSelect());
      return;
    }

    if ('hours' in raw) {
      this.commitSingle(raw, this.resolvedCloseOnSelect());
    }
  }

  onNowClick(): void {
    if (this.isDisabled()) return;
    const now = new Date();
    const nowTime: TimeValue = {
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: this.resolvedShowSeconds() ? now.getSeconds() : 0,
    };

    if (
      isTimeDisabled(nowTime, {
        minTime: this.coercedMinTime(),
        maxTime: this.coercedMaxTime(),
        disabledTimes: this.coercedDisabledTimes(),
      })
    ) {
      return;
    }

    this.applyActivePart(nowTime, false);
  }

  clearValue(event?: Event): void {
    event?.stopPropagation();
    if (this.isDisabled()) return;
    this.typedInput.set(null);
    this.parseError.set(null);
    this.commitState({ single: null, range: { start: null, end: null } }, false);
  }

  private applyActivePart(nextTime: TimeValue, shouldClose: boolean): void {
    this.typedInput.set(null);
    this.parseError.set(null);

    if (this.mode() === 'single') {
      this.commitSingle(nextTime, shouldClose);
      return;
    }

    const current = this.normalizedState().range;
    const updated: TimeRangeValue<TimeValue> =
      this.activeRangePart() === 'start'
        ? { start: nextTime, end: current.end }
        : { start: current.start, end: nextTime };
    this.commitRange(updated, shouldClose);
  }

  private commitSingle(time: TimeValue | null, shouldClose: boolean): void {
    this.commitState({ single: time, range: { start: null, end: null } }, shouldClose);
  }

  private commitRange(range: TimeRangeValue<TimeValue>, shouldClose: boolean): void {
    this.commitState({ single: null, range }, shouldClose);
  }

  private commitState(
    nextState: { readonly single: TimeValue | null; readonly range: TimeRangeValue<TimeValue> },
    shouldClose: boolean,
  ): void {
    const serialized = serializeTimepickerValue(
      nextState,
      this.mode(),
      this.resolvedValueType(),
      this.resolvedShowSeconds(),
    );
    this.value.set(serialized);
    this.onChangeFn(serialized);
    this.onValidatorChangeFn();

    if (shouldClose && !this.inline()) {
      this.closePopover(false);
    }
  }

  private updatePopoverPlacement(): void {
    if (!this.isBrowser) return;
    const rect = this.hostEl.nativeElement.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const estimatedHeight = 360;
    this.dropUp.set(spaceBelow < estimatedHeight && rect.top > spaceBelow);
  }
}
