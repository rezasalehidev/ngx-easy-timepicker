# Getting Started

`ngx-easy-timepicker` is a standalone, Signal-first Angular component library built for Angular `17.2+`, `18`, `19`, and `20+`. It ships with zero external runtime dependencies and works in both Zone-based and Zoneless apps as well as Angular SSR.

## 1. Install

```bash
npm install ngx-easy-timepicker
```

## 2. Add to Your Component

Because `NgxTimepickerComponent` is `standalone: true`, import it directly in your component's `imports` array:

```typescript
import { Component, signal } from '@angular/core';
import { NgxTimepickerComponent } from 'ngx-easy-timepicker';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [NgxTimepickerComponent],
  template: `
    <ngx-timepicker
      [(value)]="appointmentTime"
      label="Appointment Time"
      hint="Type 14:30, 2:30 PM, or pick from the clock"
    />
  `,
})
export class ScheduleComponent {
  readonly appointmentTime = signal<string | null>('10:00');
}
```

## 3. Global Configuration (`provideEasyTimepicker`)

Set your app-wide variant, theme, accent color, and step sizes once in `app.config.ts`:

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideEasyTimepicker } from 'ngx-easy-timepicker';

export const appConfig: ApplicationConfig = {
  providers: [
    provideEasyTimepicker({
      variant: 'dial',
      theme: 'auto',
      appearance: 'filled',
      accentColor: '#10b981',
      minuteStep: 15,
      use24Hour: true,
    }),
  ],
};
```

Any input passed directly to `<ngx-timepicker ... />` overrides the global default for that specific instance.

## 4. Typing & Keyboard Shortcuts

Users do not have to use the mouse:
- **Smart Input Parsing:** Typing `"14:30"`, `"2:30 pm"`, `"1430"`, `"9.5"`, or `"۱۴:۳۰"` works out of the box.
- **`ArrowUp` / `ArrowDown` inside input:** Increments or decrements minutes by `minuteStep`.
- **`Escape`:** Closes the popover and returns focus cleanly to the input box.
