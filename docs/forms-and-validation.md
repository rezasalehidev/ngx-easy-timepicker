# Forms, Signals & Validation

`ngx-easy-timepicker` implements both `ControlValueAccessor` and `Validator` (`NG_VALIDATORS`).

## 1. Signal Two-Way Binding

```html
<ngx-timepicker [(value)]="meetingTime" />
```

## 2. Reactive Forms

```typescript
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxTimepickerComponent } from 'ngx-easy-timepicker';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, NgxTimepickerComponent],
  template: `
    <form [formGroup]="form">
      <ngx-timepicker
        formControlName="openTime"
        minTime="08:00"
        maxTime="20:00"
        [error]="errorText()"
      />
    </form>
  `,
})
export class StoreHoursComponent {
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.group({
    openTime: ['09:00', Validators.required],
  });

  errorText(): string {
    const c = this.form.controls.openTime;
    if (!c.touched || !c.errors) return '';
    if (c.errors['required']) return 'Time is required';
    if (c.errors['minTime']) return 'Must be 08:00 or later';
    if (c.errors['maxTime']) return 'Must be 20:00 or earlier';
    if (c.errors['disabledTime']) return 'This time slot is unavailable';
    if (c.errors['invalidTime']) return 'Invalid time format';
    return 'Invalid time';
  }
}
```

## 3. Template-Driven Forms (`[(ngModel)]`)

```html
<ngx-timepicker [(ngModel)]="reminderTime" name="reminderTime" required />
```

## 4. Choosing Output Format (`valueType`)

- `'string'` (default): `'14:30'` (or `'14:30:15'` when `[showSeconds]="true"`)
- `'object'`: `{ hours: 14, minutes: 30, seconds: 0 }`
- `'minutes'`: `870` (integer minutes from midnight `0..1439`)
- `'date'`: `Date` object with the selected hours/minutes/seconds applied

## 5. Built-in Validator Error Keys

| Error Key | Payload | When Triggered |
| :--- | :--- | :--- |
| `invalidTime` | `{ raw: string }` | User typed an unparseable time |
| `minTime` | `{ min: TimeValue, actual: TimeValue }` | Time is earlier than `minTime` |
| `maxTime` | `{ max: TimeValue, actual: TimeValue }` | Time is later than `maxTime` |
| `disabledTime` | `{ actual: TimeValue }` | Time matches `disabledTimes` |
| `invalidRange` | `{ start: TimeValue, end: TimeValue }` | Range `start` is after `end` |
