export const NGX_TIMEPICKER_TEMPLATE = `
<div class="ntp-wrapper">
  @if (label()) {
    <label class="ntp-label" [attr.for]="inputId()">{{ label() }}</label>
  }

  @if (!inline()) {
    <div
      class="ntp-input-box"
      [class.ntp-input-box--open]="panelOpen()"
      [class.ntp-input-box--invalid]="!!validationErrorText()"
      (click)="togglePopover()"
    >
      <span class="ntp-icon-leading" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.2 2" />
        </svg>
      </span>

      <input
        #timeInput
        [id]="inputId()"
        type="text"
        class="ntp-input"
        [value]="displayText()"
        [placeholder]="resolvedPlaceholder()"
        [disabled]="isDisabled()"
        [readOnly]="readonly() || mode() !== 'single'"
        [attr.aria-expanded]="panelOpen()"
        [attr.aria-haspopup]="'dialog'"
        [attr.aria-invalid]="!!validationErrorText()"
        autocomplete="off"
        (focus)="onInputFocus()"
        (input)="onInputChange($event)"
        (blur)="onInputBlur()"
        (keydown)="onInputKeyDown($event)"
        (click)="$event.stopPropagation(); openPopover()"
      />

      @if (resolvedClearable() && hasValue() && !isDisabled()) {
        <button
          type="button"
          class="ntp-clear-btn"
          [attr.aria-label]="clearButtonLabel()"
          (click)="clearValue($event)"
        >
          <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
      }
    </div>
  }

  @if (panelOpen()) {
    <div
      class="ntp-panel"
      [class]="panelClass()"
      [class.ntp-panel--popover]="!inline()"
      [class.ntp-panel--drop-up]="dropUp()"
      role="dialog"
      [attr.aria-label]="label() || resolvedPlaceholder()"
    >
      <div class="ntp-panel-body">
        @if (activePresets().length > 0) {
          <aside class="ntp-presets" aria-label="Quick time presets">
            @for (preset of activePresets(); track preset.id) {
              <button
                type="button"
                class="ntp-preset-btn"
                (click)="onPresetClick(preset)"
              >
                {{ preset.label }}
              </button>
            }
          </aside>
        }

        <div class="ntp-main">
          @if (mode() === 'range') {
            <div class="ntp-range-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                class="ntp-range-tab"
                [class.ntp-range-tab--active]="activeRangePart() === 'start'"
                [attr.aria-selected]="activeRangePart() === 'start'"
                (click)="setActiveRangePart('start')"
              >
                <span class="ntp-range-tab-label">{{ isPersianUi() ? 'شروع' : 'Start' }}</span>
                <span class="ntp-range-tab-val">{{ formattedRangeStart() }}</span>
              </button>
              <button
                type="button"
                role="tab"
                class="ntp-range-tab"
                [class.ntp-range-tab--active]="activeRangePart() === 'end'"
                [attr.aria-selected]="activeRangePart() === 'end'"
                (click)="setActiveRangePart('end')"
              >
                <span class="ntp-range-tab-label">{{ isPersianUi() ? 'پایان' : 'End' }}</span>
                <span class="ntp-range-tab-val">{{ formattedRangeEnd() }}</span>
              </button>
            </div>
          }

          @if (resolvedVariant() === 'dial') {
            <div class="ntp-dial-header">
              <div class="ntp-dial-digital">
                <button
                  type="button"
                  class="ntp-dial-seg"
                  [class.ntp-dial-seg--active]="activeDialSegment() === 'hours'"
                  (click)="setDialSegment('hours')"
                >
                  {{ formattedActiveHour() }}
                </button>
                <span class="ntp-dial-colon">:</span>
                <button
                  type="button"
                  class="ntp-dial-seg"
                  [class.ntp-dial-seg--active]="activeDialSegment() === 'minutes'"
                  (click)="setDialSegment('minutes')"
                >
                  {{ formattedActiveMinute() }}
                </button>
                @if (resolvedShowSeconds()) {
                  <span class="ntp-dial-colon">:</span>
                  <button
                    type="button"
                    class="ntp-dial-seg"
                    [class.ntp-dial-seg--active]="activeDialSegment() === 'seconds'"
                    (click)="setDialSegment('seconds')"
                  >
                    {{ formattedActiveSecond() }}
                  </button>
                }
              </div>

              @if (!resolvedUse24Hour()) {
                <div class="ntp-ampm-pill">
                  <button
                    type="button"
                    class="ntp-ampm-opt"
                    [class.ntp-ampm-opt--active]="!isPm()"
                    (click)="setMeridiem('am')"
                  >
                    {{ isPersianUi() ? 'ق.ظ' : 'AM' }}
                  </button>
                  <button
                    type="button"
                    class="ntp-ampm-opt"
                    [class.ntp-ampm-opt--active]="isPm()"
                    (click)="setMeridiem('pm')"
                  >
                    {{ isPersianUi() ? 'ب.ظ' : 'PM' }}
                  </button>
                </div>
              }
            </div>

            <div class="ntp-dial-wrap">
              <svg class="ntp-dial-svg" viewBox="0 0 220 220" width="220" height="220" aria-hidden="true">
                <circle cx="110" cy="110" r="104" class="ntp-dial-face" />
                <line
                  x1="110"
                  y1="110"
                  [attr.x2]="dialGeometry().handX"
                  [attr.y2]="dialGeometry().handY"
                  class="ntp-dial-hand"
                />
                <circle cx="110" cy="110" r="4" class="ntp-dial-center" />
                <circle
                  [attr.cx]="dialGeometry().handX"
                  [attr.cy]="dialGeometry().handY"
                  r="17"
                  class="ntp-dial-knob"
                />
              </svg>

              @for (tick of dialGeometry().ticks; track tick.value + '-' + tick.isInner) {
                <button
                  type="button"
                  class="ntp-dial-tick"
                  [style.left.px]="tick.x"
                  [style.top.px]="tick.y"
                  [class.ntp-dial-tick--inner]="tick.isInner"
                  [class.ntp-dial-tick--selected]="tick.isSelected"
                  [disabled]="tick.isDisabled"
                  (click)="onDialTickClick(tick.value)"
                >
                  {{ tick.label }}
                </button>
              }
            </div>
          } @else if (resolvedVariant() === 'grid') {
            <div class="ntp-slots-grid" role="listbox">
              @for (slot of timeSlotCells(); track slot.key) {
                <button
                  type="button"
                  role="option"
                  class="ntp-slot-btn"
                  [attr.aria-selected]="slot.isSelected"
                  [disabled]="slot.isDisabled"
                  [class.ntp-slot-btn--selected]="slot.isSelected"
                  [class.ntp-slot-btn--in-range]="slot.isInRange"
                  (click)="onSlotClick(slot)"
                >
                  {{ slot.label }}
                </button>
              }
            </div>
          } @else {
            <div class="ntp-wheel-columns">
              <div class="ntp-col">
                <span class="ntp-col-head">{{ isPersianUi() ? 'ساعت' : 'Hr' }}</span>
                <div class="ntp-col-list" role="listbox" aria-label="Hours">
                  @for (opt of hourOptions(); track opt.value) {
                    <button
                      type="button"
                      role="option"
                      class="ntp-col-item"
                      [attr.aria-selected]="opt.isSelected"
                      [disabled]="opt.isDisabled"
                      [class.ntp-col-item--selected]="opt.isSelected"
                      (click)="selectHour(opt.value)"
                    >
                      {{ opt.label }}
                    </button>
                  }
                </div>
              </div>

              <div class="ntp-col">
                <span class="ntp-col-head">{{ isPersianUi() ? 'دقیقه' : 'Min' }}</span>
                <div class="ntp-col-list" role="listbox" aria-label="Minutes">
                  @for (opt of minuteOptions(); track opt.value) {
                    <button
                      type="button"
                      role="option"
                      class="ntp-col-item"
                      [attr.aria-selected]="opt.isSelected"
                      [disabled]="opt.isDisabled"
                      [class.ntp-col-item--selected]="opt.isSelected"
                      (click)="selectMinute(opt.value)"
                    >
                      {{ opt.label }}
                    </button>
                  }
                </div>
              </div>

              @if (resolvedShowSeconds()) {
                <div class="ntp-col">
                  <span class="ntp-col-head">{{ isPersianUi() ? 'ثانیه' : 'Sec' }}</span>
                  <div class="ntp-col-list" role="listbox" aria-label="Seconds">
                    @for (opt of secondOptions(); track opt.value) {
                      <button
                        type="button"
                        role="option"
                        class="ntp-col-item"
                        [attr.aria-selected]="opt.isSelected"
                        [disabled]="opt.isDisabled"
                        [class.ntp-col-item--selected]="opt.isSelected"
                        (click)="selectSecond(opt.value)"
                      >
                        {{ opt.label }}
                      </button>
                    }
                  </div>
                </div>
              }

              @if (!resolvedUse24Hour()) {
                <div class="ntp-col ntp-col--meridiem">
                  <span class="ntp-col-head">{{ isPersianUi() ? 'دوره' : 'AM/PM' }}</span>
                  <div class="ntp-meridiem-stack">
                    <button
                      type="button"
                      class="ntp-col-item"
                      [class.ntp-col-item--selected]="!isPm()"
                      (click)="setMeridiem('am')"
                    >
                      {{ isPersianUi() ? 'ق.ظ' : 'AM' }}
                    </button>
                    <button
                      type="button"
                      class="ntp-col-item"
                      [class.ntp-col-item--selected]="isPm()"
                      (click)="setMeridiem('pm')"
                    >
                      {{ isPersianUi() ? 'ب.ظ' : 'PM' }}
                    </button>
                  </div>
                </div>
              }
            </div>
          }

          <div class="ntp-footer">
            @if (resolvedShowNow()) {
              <button type="button" class="ntp-footer-link" (click)="onNowClick()">
                {{ nowButtonLabel() }}
              </button>
            } @else {
              <span></span>
            }

            <div class="ntp-footer-actions">
              @if (hasValue() && resolvedClearable()) {
                <button type="button" class="ntp-footer-ghost" (click)="clearValue()">
                  {{ clearButtonLabel() }}
                </button>
              }
              @if (!inline()) {
                <button type="button" class="ntp-footer-primary" (click)="closePopover(true)">
                  {{ applyButtonLabel() }}
                </button>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  }

  @if (validationErrorText()) {
    <p class="ntp-message ntp-message--error" role="alert">{{ validationErrorText() }}</p>
  } @else if (hint()) {
    <p class="ntp-message ntp-message--hint">{{ hint() }}</p>
  }
</div>
`;
