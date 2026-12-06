# ngx-easy-timepicker

[![npm version](https://img.shields.io/npm/v/ngx-easy-timepicker.svg)](https://www.npmjs.com/package/ngx-easy-timepicker)
[![license](https://img.shields.io/npm/l/ngx-easy-timepicker.svg)](./LICENSE)
[![Angular](https://img.shields.io/badge/Angular-17.2%2B%20%7C%20Signals%20%7C%20Zoneless%20%7C%20SSR-dd0031.svg)](https://angular.dev/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-10b981.svg)](#why-ngx-easy-timepicker)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg)](https://www.typescriptlang.org/)

**The simplest, most customizable Angular Timepicker.**  
One `<ngx-timepicker>` component with **3 built-in UIs** (Scroll Wheel, Interactive Analog Clock Dial, and Quick Slot Grid), **Time Range** selection, **Custom Styles & Skins** (`accentColor`, `appearance`, `--ntp-*` CSS variables), **Reactive Forms & Signals**, and **zero third-party runtime dependencies**.

---

## Screenshots

### 1. Three Built-in Picker UIs (`wheel`, `dial`, `grid`)
![Wheel, Analog Clock Dial, and Quick Slot Grid Timepickers](https://raw.githubusercontent.com/rezasalehidev/ngx-easy-timepicker/main/docs/screenshots/variants-overview.png)

### 2. Time Range, Shift Presets, Dark Mode & Custom Styles
![Time Range, Dark Mode, Persian RTL, and Custom Styles](https://raw.githubusercontent.com/rezasalehidev/ngx-easy-timepicker/main/docs/screenshots/range-and-custom-styles.png)

---

## Table of Contents

- [Why ngx-easy-timepicker?](#why-ngx-easy-timepicker)
- [Installation](#installation)
- [Quick Start (30 Seconds)](#quick-start-30-seconds)
- [Pick Your Style (`variant`)](#pick-your-style-variant)
- [Easy Custom Styling](#easy-custom-styling)
- [Common Examples](#common-examples)
  - [1. Time Range + Presets](#1-time-range--presets)
  - [2. Reactive Forms + Validation](#2-reactive-forms--validation)
  - [3. Output Types (`valueType`)](#3-output-types-valuetype)
  - [4. Persian (`fa-IR`) & RTL](#4-persian-fa-ir--rtl)
  - [5. Global Defaults (`provideEasyTimepicker`)](#5-global-defaults-provideeasytimepicker)
- [Documentation Guides](#documentation-guides)
- [API Reference](#api-reference)
- [Development & Testing](#development--testing)
- [License](#license)

---

## Why ngx-easy-timepicker?

| Common Angular Headache | How `ngx-easy-timepicker` Solves It |
| :--- | :--- |
| Native `<input type="time">` looks completely different across Chrome, Safari, and Firefox | Consistent, modern UI across every browser with **3 built-in styles** (`wheel`, `dial`, `grid`) |
| Heavy libraries pull in Material, CDK, Moment, or jQuery | **Zero runtime dependencies** (~63 KB) — pure Standalone Angular |
| Hard to style or override colors without `::ng-deep` | Change accent color in 1 attribute (`accentColor="#10b981"`), pick `appearance`, or tweak `--ntp-*` CSS variables |
| Users struggle typing `"2:30 PM"` vs `"14:30"` vs `"1430"` | Smart parser accepts `"14:30"`, `"2:30 pm"`, `"1430"`, and `"۱۴:۳۰"` seamlessly |
| Need shift/booking time ranges (`09:00 → 17:00`) or appointment slots | Built-in `mode="range"`, `[disabledTimes]`, `[minuteStep]`, and `[presets]="true"` |

---

## Installation

```bash
npm install ngx-easy-timepicker
# or
pnpm add ngx-easy-timepicker
```

Requires Angular `>=17.2.0` (`@angular/core`, `@angular/common`, `@angular/forms`).

---

## Quick Start (30 Seconds)

Import `NgxTimepickerComponent` in any standalone component and bind `[(value)]`:

```typescript
import { Component, signal } from '@angular/core';
import { NgxTimepickerComponent } from 'ngx-easy-timepicker';

@Component({
  selector: 'app-alarm',
  standalone: true,
  imports: [NgxTimepickerComponent],
  template: `
    <ngx-timepicker [(value)]="meetingTime" label="Meeting Time" />
    <p>Selected: {{ meetingTime() }}</p>
  `,
})
export class AlarmComponent {
  readonly meetingTime = signal<string | null>('09:30');
}
```

That's it! Clicking the input opens the picker, typing `"2:30 pm"` or `"1430"` parses automatically, and `ArrowUp` / `ArrowDown` steps minutes right inside the input.

---

## Pick Your Style (`variant`)

Switch between three distinct UIs with one attribute:

```html
<!-- 1. Clean scrollable columns (default) -->
<ngx-timepicker [(value)]="time" variant="wheel" [showSeconds]="true" [use24Hour]="false" />

<!-- 2. Interactive SVG analog clock dial (12h or 24h inner/outer ring) -->
<ngx-timepicker [(value)]="time" variant="dial" [use24Hour]="true" />

<!-- 3. Clickable booking slot grid (great for clinics, salons, calendars) -->
<ngx-timepicker [(value)]="time" variant="grid" [minuteStep]="30" minTime="09:00" maxTime="17:00" />
```

---

## Easy Custom Styling

Customize the look in **3 simple ways** — zero `::ng-deep` required:

### Option A: One-Attribute Color & Skin
```html
<ngx-timepicker
  [(value)]="time"
  theme="dark"
  appearance="filled"
  accentColor="#10b981"
  size="lg"
/>
```
Available `appearance` skins: `'default'` | `'outline'` | `'filled'` | `'minimal'` (underline style).

### Option B: Custom CSS Theme Class
```html
<ngx-timepicker [(value)]="time" class="rose-glass" panelClass="shadow-xl" />
```
```css
ngx-timepicker.rose-glass {
  --ntp-accent: #f43f5e;
  --ntp-accent-hover: #e11d48;
  --ntp-bg: #18181b;
  --ntp-surface: #27272a;
  --ntp-border: #3f3f46;
  --ntp-text: #fafafa;
  --ntp-radius: 20px;
}
```

See [Custom Styles & Theming Guide](./docs/custom-styles-and-theming.md) for copy-paste themes (Emerald, Rose, Sunset, Minimal).

---

## Common Examples

### 1. Time Range + Presets

```html
<ngx-timepicker
  [(value)]="shift"
  mode="range"
  variant="grid"
  [minuteStep]="60"
  [presets]="true"
  label="Office Shift Hours"
/>
```

### 2. Reactive Forms + Validation

```typescript
form = this.fb.group({
  startTime: ['09:00', Validators.required],
});
```
```html
<form [formGroup]="form">
  <ngx-timepicker
    formControlName="startTime"
    minTime="08:00"
    maxTime="18:00"
    [disabledTimes]="['12:30', '13:00']"
    label="Check-in Time"
  />
</form>
```

### 3. Output Types (`valueType`)

Choose the exact format emitted to your Signal or FormControl:

| `valueType` | Example Value | Best For |
| :--- | :--- | :--- |
| `'string'` (default) | `'14:30'` or `'14:30:15'` | REST APIs, forms, human-readable DB strings |
| `'object'` | `{ hours: 14, minutes: 30, seconds: 0 }` | Typed math & duration calculations |
| `'minutes'` | `870` (minutes since `00:00`) | Scheduling math, sorting, charts |
| `'date'` | `Date` object | Combining with date pickers |

### 4. Persian (`fa-IR`) & RTL

```html
<ngx-timepicker
  [(value)]="sessionTime"
  locale="fa-IR"
  variant="dial"
  [persianDigits]="true"
  label="ساعت جلسه"
/>
```

### 5. Global Defaults (`provideEasyTimepicker`)

Configure app-wide style & defaults once in `app.config.ts`:

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideEasyTimepicker } from 'ngx-easy-timepicker';

export const appConfig: ApplicationConfig = {
  providers: [
    provideEasyTimepicker({
      variant: 'dial',
      theme: 'auto',
      appearance: 'outline',
      accentColor: '#6366f1',
      minuteStep: 15,
    }),
  ],
};
```

---

## Documentation Guides

Read the step-by-step guides in [`docs/`](./docs):

- [**Getting Started**](./docs/getting-started.md) — 30-second setup, Standalone/NgModule, Zoneless, SSR & `provideEasyTimepicker`
- [**Variants, Range & Presets**](./docs/variants-and-presets.md) — Wheel vs Dial vs Grid, Time Range, Inline mode, Custom Presets
- [**Forms, Signals & Validation**](./docs/forms-and-validation.md) — `[(value)]`, Reactive Forms, `ngModel`, `valueType`, and Error Keys
- [**Custom Styles & Theming**](./docs/custom-styles-and-theming.md) — `appearance` skins, `accentColor`, `--ntp-*` variables, and copy-paste CSS themes

---

## API Reference

### Inputs (`NgxTimepickerComponent`)

| Input | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` (model) | `TimepickerValue` | `null` | Two-way Signal model (`[(value)]`) |
| `mode` | `'single' \| 'range'` | `'single'` | Single time or `{ start, end }` range |
| `variant` | `'wheel' \| 'dial' \| 'grid'` | `'wheel'` | Visual picker UI |
| `valueType` | `'string' \| 'object' \| 'date' \| 'minutes'` | `'string'` | Output value format |
| `use24Hour` | `boolean` | `true` | 24-hour vs 12-hour AM/PM clock |
| `showSeconds` | `boolean` | `false` | Show seconds column / dial segment |
| `hourStep` | `number` | `1` | Hour step interval |
| `minuteStep` | `number` | `5` | Minute step interval (also slot interval in `grid`) |
| `secondStep` | `number` | `5` | Second step interval |
| `minTime` | `string \| TimeValue \| Date \| number \| null` | `null` | Minimum allowed time |
| `maxTime` | `string \| TimeValue \| Date \| number \| null` | `null` | Maximum allowed time |
| `disabledTimes` | `TimeInput[] \| ((t: TimeValue) => boolean) \| null` | `null` | Disabled slots or predicate |
| `presets` | `boolean \| TimePreset[]` | `false` | Enable default or custom presets sidebar |
| `inline` | `boolean` | `false` | Render panel permanently without input trigger |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'light'` | Color scheme |
| `appearance` | `'default' \| 'outline' \| 'filled' \| 'minimal'` | `'default'` | Input box visual style |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Input sizing |
| `accentColor` | `string \| null` | `null` | Quick brand accent hex/CSS color |
| `panelClass` | `string` | `''` | Custom CSS class added to the popover panel |
| `locale` | `string` | `'en-US'` | Locale tag (`'en-US'`, `'fa-IR'`, etc.) |
| `persianDigits` | `boolean` | Auto for `fa-*` | Render numerals using Persian digits (`۰–۹`) |
| `dir` | `'auto' \| 'ltr' \| 'rtl'` | `'auto'` | Layout direction |
| `showNowButton` | `boolean` | `true` | Show `Now` button in footer |
| `clearable` | `boolean` | `true` | Show clear (`×`) button |
| `closeOnSelect` | `boolean` | `false` | Auto-close after picking in grid/dial/preset |
| `disabled` | `boolean` | `false` | Disable interaction |
| `readonly` | `boolean` | `false` | Prevent manual typing |
| `label` / `hint` / `error` | `string` | `''` | Optional field label, helper hint, and error text |

### Outputs

| Output | Payload | Description |
| :--- | :--- | :--- |
| `valueChange` | `TimepickerValue` | Emits whenever selected time changes |
| `opened` | `void` | Emits when popover opens |
| `closed` | `void` | Emits when popover closes |

---

## Development & Testing

```bash
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
```

---

## License

MIT © [Reza Salehi](./LICENSE)
