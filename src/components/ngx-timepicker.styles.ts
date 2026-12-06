export const NGX_TIMEPICKER_STYLES = `
.ntp-host {
  --ntp-accent: #6366f1;
  --ntp-accent-hover: #4f46e5;
  --ntp-accent-soft: color-mix(in srgb, var(--ntp-accent) 14%, transparent);
  --ntp-accent-text: #ffffff;
  --ntp-bg: #ffffff;
  --ntp-surface: #f8fafc;
  --ntp-surface-hover: #f1f5f9;
  --ntp-border: #e2e8f0;
  --ntp-border-focus: var(--ntp-accent);
  --ntp-text: #0f172a;
  --ntp-text-muted: #64748b;
  --ntp-text-placeholder: #94a3b8;
  --ntp-danger: #dc2626;
  --ntp-dial-bg: #f1f5f9;
  --ntp-radius: 14px;
  --ntp-radius-sm: 8px;
  --ntp-shadow: 0 20px 45px -12px rgba(15, 23, 42, 0.16), 0 4px 12px -2px rgba(15, 23, 42, 0.06);
  --ntp-font: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  display: inline-block;
  position: relative;
  font-family: var(--ntp-font);
  color: var(--ntp-text);
  width: 100%;
  max-width: 300px;
  box-sizing: border-box;
}

.ntp-host *,
.ntp-host *::before,
.ntp-host *::after {
  box-sizing: border-box;
}

.ntp-host.ntp-inline {
  max-width: fit-content;
}

.ntp-host[data-theme='dark'] {
  --ntp-bg: #0f172a;
  --ntp-surface: #1e293b;
  --ntp-surface-hover: #334155;
  --ntp-border: #334155;
  --ntp-text: #f8fafc;
  --ntp-text-muted: #94a3b8;
  --ntp-text-placeholder: #475569;
  --ntp-danger: #f87171;
  --ntp-dial-bg: #1e293b;
  --ntp-shadow: 0 24px 50px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(148, 163, 184, 0.12);
}

@media (prefers-color-scheme: dark) {
  .ntp-host[data-theme='auto'] {
    --ntp-bg: #0f172a;
    --ntp-surface: #1e293b;
    --ntp-surface-hover: #334155;
    --ntp-border: #334155;
    --ntp-text: #f8fafc;
    --ntp-text-muted: #94a3b8;
    --ntp-text-placeholder: #475569;
    --ntp-danger: #f87171;
    --ntp-dial-bg: #1e293b;
    --ntp-shadow: 0 24px 50px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(148, 163, 184, 0.12);
  }
}

.ntp-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ntp-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ntp-text);
  line-height: 1.3;
}

.ntp-input-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--ntp-bg);
  border: 1px solid var(--ntp-border);
  border-radius: var(--ntp-radius-sm);
  padding: 0 10px;
  height: 40px;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
}

.ntp-host[data-appearance='filled'] .ntp-input-box {
  background: var(--ntp-surface);
  border-color: transparent;
}

.ntp-host[data-appearance='outline'] .ntp-input-box {
  border-width: 1.5px;
  background: transparent;
}

.ntp-host[data-appearance='minimal'] .ntp-input-box {
  border: none;
  border-bottom: 1.5px solid var(--ntp-border);
  border-radius: 0;
  padding-inline: 2px;
  background: transparent;
}

.ntp-host[data-size='sm'] .ntp-input-box {
  height: 34px;
  padding: 0 8px;
}

.ntp-host[data-size='lg'] .ntp-input-box {
  height: 46px;
  padding: 0 12px;
}

.ntp-input-box:hover {
  border-color: var(--ntp-text-muted);
}

.ntp-input-box--open,
.ntp-input-box:focus-within {
  border-color: var(--ntp-border-focus);
  box-shadow: 0 0 0 3px var(--ntp-accent-soft);
}

.ntp-host[data-appearance='minimal'] .ntp-input-box--open,
.ntp-host[data-appearance='minimal'] .ntp-input-box:focus-within {
  box-shadow: none;
  border-bottom-color: var(--ntp-border-focus);
}

.ntp-input-box--invalid {
  border-color: var(--ntp-danger);
}

.ntp-host.ntp-disabled .ntp-input-box {
  opacity: 0.55;
  cursor: not-allowed;
  background: var(--ntp-surface);
}

.ntp-icon-leading {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ntp-text-muted);
  flex-shrink: 0;
}

.ntp-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ntp-text);
  font-family: inherit;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  line-height: 1.4;
  cursor: inherit;
}

.ntp-input::placeholder {
  color: var(--ntp-text-placeholder);
}

.ntp-clear-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--ntp-text-muted);
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
}

.ntp-clear-btn:hover {
  background: var(--ntp-surface-hover);
  color: var(--ntp-text);
}

.ntp-panel {
  background: var(--ntp-bg);
  border: 1px solid var(--ntp-border);
  border-radius: var(--ntp-radius);
  box-shadow: var(--ntp-shadow);
  width: max-content;
  max-width: 96vw;
  overflow: hidden;
  user-select: none;
}

.ntp-panel--popover {
  position: absolute;
  top: calc(100% + 6px);
  inset-inline-start: 0;
  z-index: 1050;
  animation: ntp-fade-in 0.14s ease-out;
}

.ntp-panel--drop-up {
  top: auto;
  bottom: calc(100% + 6px);
}

@keyframes ntp-fade-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ntp-panel-body {
  display: flex;
  flex-direction: row;
}

.ntp-presets {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 10px;
  background: var(--ntp-surface);
  border-inline-end: 1px solid var(--ntp-border);
  min-width: 144px;
}

.ntp-preset-btn {
  border: none;
  background: transparent;
  color: var(--ntp-text);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  text-align: start;
  padding: 7px 10px;
  border-radius: var(--ntp-radius-sm);
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.ntp-preset-btn:hover {
  background: var(--ntp-accent-soft);
  color: var(--ntp-accent);
}

.ntp-main {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ntp-range-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 3px;
  background: var(--ntp-surface);
  border: 1px solid var(--ntp-border);
  border-radius: var(--ntp-radius-sm);
}

.ntp-range-tab {
  border: none;
  background: transparent;
  color: var(--ntp-text-muted);
  font-family: inherit;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.ntp-range-tab--active {
  background: var(--ntp-bg);
  color: var(--ntp-text);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);
}

.ntp-range-tab-label {
  font-size: 10.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ntp-text-muted);
}

.ntp-range-tab-val {
  font-size: 13.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--ntp-accent);
}

/* Wheel Variant */
.ntp-wheel-columns {
  display: flex;
  flex-direction: row;
  gap: 8px;
  direction: ltr;
}

.ntp-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 60px;
}

.ntp-col--meridiem {
  width: 64px;
}

.ntp-col-head {
  font-size: 11px;
  font-weight: 600;
  color: var(--ntp-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.ntp-col-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  width: 100%;
  max-height: 210px;
  overflow-y: auto;
  padding: 4px;
  background: var(--ntp-surface);
  border: 1px solid var(--ntp-border);
  border-radius: var(--ntp-radius-sm);
  scrollbar-width: thin;
}

.ntp-meridiem-stack {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  padding: 4px;
  background: var(--ntp-surface);
  border: 1px solid var(--ntp-border);
  border-radius: var(--ntp-radius-sm);
}

.ntp-col-item {
  border: none;
  background: transparent;
  color: var(--ntp-text);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.ntp-col-item:hover:not(:disabled):not(.ntp-col-item--selected) {
  background: var(--ntp-surface-hover);
}

.ntp-col-item--selected {
  background: var(--ntp-accent);
  color: var(--ntp-accent-text);
  font-weight: 700;
}

.ntp-col-item:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

/* Analog Clock Dial Variant */
.ntp-dial-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  direction: ltr;
}

.ntp-dial-digital {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.ntp-dial-seg {
  border: 1px solid var(--ntp-border);
  background: var(--ntp-surface);
  color: var(--ntp-text);
  font-family: inherit;
  font-size: 24px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 6px 10px;
  border-radius: var(--ntp-radius-sm);
  cursor: pointer;
  line-height: 1;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}

.ntp-dial-seg--active {
  background: var(--ntp-accent-soft);
  color: var(--ntp-accent);
  border-color: var(--ntp-accent);
}

.ntp-dial-colon {
  font-size: 22px;
  font-weight: 700;
  color: var(--ntp-text-muted);
}

.ntp-ampm-pill {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ntp-border);
  border-radius: var(--ntp-radius-sm);
  overflow: hidden;
}

.ntp-ampm-opt {
  border: none;
  background: var(--ntp-surface);
  color: var(--ntp-text-muted);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 8px;
  cursor: pointer;
}

.ntp-ampm-opt--active {
  background: var(--ntp-accent);
  color: var(--ntp-accent-text);
}

.ntp-dial-wrap {
  position: relative;
  width: 220px;
  height: 220px;
  margin: 0 auto;
  direction: ltr;
}

.ntp-dial-svg {
  display: block;
}

.ntp-dial-face {
  fill: var(--ntp-dial-bg);
}

.ntp-dial-hand {
  stroke: var(--ntp-accent);
  stroke-width: 2;
}

.ntp-dial-center,
.ntp-dial-knob {
  fill: var(--ntp-accent);
}

.ntp-dial-tick {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--ntp-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.12s ease;
}

.ntp-dial-tick--inner {
  width: 28px;
  height: 28px;
  font-size: 11.5px;
  color: var(--ntp-text-muted);
}

.ntp-dial-tick--selected {
  color: var(--ntp-accent-text);
  font-weight: 700;
}

.ntp-dial-tick:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* Quick Time Slot Grid Variant */
.ntp-slots-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(66px, 1fr));
  gap: 6px;
  max-height: 230px;
  overflow-y: auto;
  padding: 2px;
  direction: ltr;
}

.ntp-slot-btn {
  border: 1px solid var(--ntp-border);
  background: var(--ntp-surface);
  color: var(--ntp-text);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  padding: 7px 6px;
  border-radius: var(--ntp-radius-sm);
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}

.ntp-slot-btn:hover:not(:disabled):not(.ntp-slot-btn--selected) {
  background: var(--ntp-surface-hover);
  border-color: var(--ntp-text-muted);
}

.ntp-slot-btn--in-range {
  background: var(--ntp-accent-soft);
  border-color: transparent;
  color: var(--ntp-accent);
}

.ntp-slot-btn--selected {
  background: var(--ntp-accent);
  border-color: var(--ntp-accent);
  color: var(--ntp-accent-text);
}

.ntp-slot-btn:disabled {
  opacity: 0.4;
  text-decoration: line-through;
  cursor: not-allowed;
}

/* Footer */
.ntp-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--ntp-border);
}

.ntp-footer-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ntp-footer-link,
.ntp-footer-ghost {
  border: none;
  background: transparent;
  color: var(--ntp-accent);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.ntp-footer-ghost {
  color: var(--ntp-text-muted);
}

.ntp-footer-link:hover,
.ntp-footer-ghost:hover {
  background: var(--ntp-surface-hover);
}

.ntp-footer-primary {
  border: none;
  background: var(--ntp-accent);
  color: var(--ntp-accent-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
}

.ntp-footer-primary:hover {
  background: var(--ntp-accent-hover);
}

.ntp-message {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
}

.ntp-message--hint {
  color: var(--ntp-text-muted);
}

.ntp-message--error {
  color: var(--ntp-danger);
}
`;
