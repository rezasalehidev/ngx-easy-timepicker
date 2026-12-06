# Variants, Time Range & Presets

![Wheel, Analog Clock Dial, and Quick Slot Grid Timepickers](./screenshots/variants-overview.png)

## Choosing a `variant`

### 1. `variant="wheel"` (Default)
Clean scrollable columns for Hours, Minutes, optional Seconds, and AM/PM. Great for forms where users need exact 1-minute or 5-minute precision.

```html
<ngx-timepicker [(value)]="time" variant="wheel" [showSeconds]="true" [use24Hour]="false" />
```

### 2. `variant="dial"` (Analog Clock)
An interactive SVG clock face:
- Click the **Hour** tick -> automatically advances to **Minutes**!
- Supports both **24-hour** (outer `12, 1..11` ring + inner `00, 13..23` ring) and **12-hour** (`12, 1..11` + AM/PM toggle).
- Click the large digital header (`15 : 30`) anytime to jump back to Hours or Minutes.

```html
<ngx-timepicker [(value)]="alarm" variant="dial" [use24Hour]="true" />
```

### 3. `variant="grid"` (Quick Slot Grid)
Displays clickable time buttons spaced by `[minuteStep]`. Ideal for doctor bookings, consultations, or delivery windows.

```html
<ngx-timepicker
  [(value)]="slot"
  variant="grid"
  [minuteStep]="30"
  minTime="09:00"
  maxTime="17:00"
  [disabledTimes]="['12:30', '13:00']"
/>
```

---

## Time Range Selection (`mode="range"`)

Pick a `{ start, end }` window using any variant (`wheel`, `dial`, or `grid`):

```typescript
readonly shift = signal<TimeRangeValue<string> | null>({
  start: '09:00',
  end: '17:00',
});
```

```html
<ngx-timepicker
  [(value)]="shift"
  mode="range"
  variant="grid"
  [minuteStep]="60"
  [presets]="true"
  label="Shift Hours"
/>
```

- In `wheel` and `dial` modes, use the **Start / End** tabs at the top of the panel to edit each side independently.
- In `grid` mode, click start slot then end slot — if you click an earlier slot second, it swaps them automatically.

---

## Quick Presets (`[presets]`)

Set `[presets]="true"` for built-in localized presets, or pass your own `TimePreset[]`:

```typescript
import type { TimePreset } from 'ngx-easy-timepicker';

readonly customPresets: TimePreset[] = [
  {
    id: 'standup',
    label: 'Daily Standup (09:30)',
    getValue: () => ({ hours: 9, minutes: 30, seconds: 0 }),
  },
  {
    id: 'eod',
    label: 'End of Day (17:30)',
    getValue: () => ({ hours: 17, minutes: 30, seconds: 0 }),
  },
];
```

---

## Inline Mode (`[inline]="true"`)

Embed the picker permanently inside dashboards or booking pages without a trigger input:

```html
<ngx-timepicker [(value)]="time" variant="dial" [inline]="true" />
```
