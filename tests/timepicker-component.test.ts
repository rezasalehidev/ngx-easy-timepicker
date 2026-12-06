import { DestroyRef, ElementRef, PLATFORM_ID, provideExperimentalZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NgxTimepickerComponent } from '../src/components/ngx-timepicker.component';
import { provideEasyTimepicker } from '../src/config/timepicker-config';

function createMockElementRef(): ElementRef<HTMLElement> {
  return new ElementRef({
    contains: () => false,
    getBoundingClientRect: () => ({ top: 100, bottom: 140, left: 0, right: 300 }),
    querySelector: () => null,
  } as unknown as HTMLElement);
}

describe('NgxTimepickerComponent (Signals, CVA, Validation, Dial, Grid, Styles)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function createComponent(providers: unknown[] = []): NgxTimepickerComponent {
    TestBed.configureTestingModule({
      providers: [
        provideExperimentalZonelessChangeDetection(),
        { provide: ElementRef, useValue: createMockElementRef() },
        { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
        ...(providers as never[]),
      ],
    });
    return TestBed.runInInjectionContext(() => new NgxTimepickerComponent());
  }

  it('respects global defaults and custom styling via provideEasyTimepicker()', () => {
    const picker = createComponent([
      provideEasyTimepicker({
        variant: 'dial',
        theme: 'dark',
        appearance: 'filled',
        accentColor: '#10b981',
        locale: 'fa-IR',
      }),
    ]);

    expect(picker.resolvedVariant()).toBe('dial');
    expect(picker.resolvedTheme()).toBe('dark');
    expect(picker.resolvedAppearance()).toBe('filled');
    expect(picker.resolvedAccentColor()).toBe('#10b981');
    expect(picker.resolvedDir()).toBe('rtl');
    expect(picker.resolvedPersianDigits()).toBe(true);
  });

  it('supports ControlValueAccessor writeValue, registerOnChange, and setDisabledState', () => {
    const picker = createComponent();
    const onChangeSpy = vi.fn();
    picker.registerOnChange(onChangeSpy);

    picker.writeValue('14:30');
    expect(picker.displayText()).toBe('14:30');

    picker.setDisabledState(true);
    expect(picker.isDisabled()).toBe(true);

    picker.setDisabledState(false);
    picker.clearValue();
    expect(onChangeSpy).toHaveBeenCalledWith(null);
    expect(picker.value()).toBeNull();
  });

  it('validates typed input and returns invalidTime error via Validator', () => {
    const picker = createComponent();
    const ctrl = new FormControl();

    picker.writeValue('10:15');
    expect(picker.validate(ctrl)).toBeNull();

    picker.onInputChange({ target: { value: '99:99' } } as unknown as Event);
    expect(picker.validate(ctrl)).toHaveProperty('invalidTime');
  });

  it('selects hours/minutes in wheel & dial modes and switches dial segment automatically', () => {
    const picker = createComponent();
    expect(picker.activeDialSegment()).toBe('hours');

    picker.onDialTickClick(16);
    expect(picker.value()).toBe('16:00');
    expect(picker.activeDialSegment()).toBe('minutes');

    picker.onDialTickClick(45);
    expect(picker.value()).toBe('16:45');

    picker.selectMinute(30);
    expect(picker.value()).toBe('16:30');
  });

  it('adjusts minutes with ArrowUp / ArrowDown keyboard shortcuts', () => {
    const picker = createComponent();
    picker.writeValue('09:00');

    picker.onInputKeyDown({
      key: 'ArrowUp',
      preventDefault: () => {},
    } as unknown as KeyboardEvent);
    expect(picker.value()).toBe('09:05');

    picker.onInputKeyDown({
      key: 'ArrowDown',
      preventDefault: () => {},
    } as unknown as KeyboardEvent);
    expect(picker.value()).toBe('09:00');
  });

  it('supports presets and SSR (PLATFORM_ID = server) safely', () => {
    const picker = createComponent([{ provide: PLATFORM_ID, useValue: 'server' }]);
    picker.openPopover();
    expect(picker.isOpen()).toBe(true);

    picker.onPresetClick({
      id: 'noon',
      label: 'Noon',
      getValue: () => ({ hours: 12, minutes: 0, seconds: 0 }),
    });
    expect(picker.value()).toBe('12:00');
  });

  it('compiles Angular component template cleanly without errors', async () => {
    const { parseTemplate } = await import('@angular/compiler');
    const { NGX_TIMEPICKER_TEMPLATE } = await import('../src/components/ngx-timepicker.template');
    const parsed = parseTemplate(NGX_TIMEPICKER_TEMPLATE, 'ngx-timepicker.component.html');
    expect(parsed.errors ?? []).toEqual([]);
    expect(parsed.nodes.length).toBeGreaterThan(0);
  });
});
