import { InjectionToken, type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import type { EasyTimepickerConfig } from '../core/types';

export const DEFAULT_TIMEPICKER_CONFIG: Required<EasyTimepickerConfig> = {
  variant: 'wheel',
  locale: 'en-US',
  valueType: 'string',
  use24Hour: true,
  showSeconds: false,
  hourStep: 1,
  minuteStep: 5,
  secondStep: 5,
  theme: 'light',
  size: 'md',
  appearance: 'default',
  dir: 'auto',
  accentColor: null,
  persianDigits: false,
  showNowButton: true,
  clearable: true,
  closeOnSelect: false,
};

export const NGX_TIMEPICKER_CONFIG = new InjectionToken<EasyTimepickerConfig>(
  'NGX_TIMEPICKER_CONFIG',
);

/**
 * Registers global defaults and custom styling for all `<ngx-timepicker>` instances.
 */
export function provideEasyTimepicker(config: EasyTimepickerConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: NGX_TIMEPICKER_CONFIG,
      useValue: config,
    },
  ]);
}
