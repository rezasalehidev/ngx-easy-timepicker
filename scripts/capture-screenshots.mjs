import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '@angular/compiler';
import {
  buildClockDialTicks,
  buildDefaultTimePresets,
  buildHourOptions,
  buildMinuteOrSecondOptions,
  buildTimeSlotsGrid,
} from '../dist/index.js';
import { NGX_TIMEPICKER_STYLES } from '../src/components/ngx-timepicker.styles.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'docs', 'screenshots');
const tmpHtmlDir = path.join(rootDir, '.tmp-screenshots');

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(tmpHtmlDir, { recursive: true });

function wrapPage(title, subtitle, bodyHtml, darkBg = false) {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 34px 38px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: ${
        darkBg
          ? 'radial-gradient(circle at 15% 10%, #0f172a 0%, #020617 75%)'
          : 'radial-gradient(circle at 10% 0%, #eef2ff 0%, #f8fafc 55%, #f1f5f9 100%)'
      };
      color: ${darkBg ? '#f8fafc' : '#0f172a'};
      min-height: 100vh;
    }
    .hero {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      margin-bottom: 22px;
      padding-bottom: 16px;
      border-bottom: 1px solid ${darkBg ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.08)'};
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      background: ${darkBg ? 'rgba(16, 185, 129, 0.18)' : 'rgba(99, 102, 241, 0.12)'};
      color: ${darkBg ? '#34d399' : '#4338ca'};
      margin-bottom: 8px;
    }
    .hero-title {
      margin: 0 0 4px;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.025em;
    }
    .hero-sub {
      margin: 0;
      font-size: 13.5px;
      color: ${darkBg ? '#94a3b8' : '#475569'};
    }
    .hero-meta {
      font-size: 12px;
      font-weight: 600;
      color: ${darkBg ? '#94a3b8' : '#64748b'};
      background: ${darkBg ? 'rgba(30,41,59,0.75)' : '#ffffff'};
      border: 1px solid ${darkBg ? '#334155' : '#e2e8f0'};
      padding: 6px 12px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 22px;
      align-items: stretch;
    }
    .grid-2-asymmetric {
      display: grid;
      grid-template-columns: 1.18fr 0.92fr;
      gap: 22px;
      align-items: stretch;
    }
    .stack-col {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-width: 0;
    }
    .demo-card {
      min-width: 0;
      background: ${darkBg ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.88)'};
      border: 1px solid ${darkBg ? 'rgba(148, 163, 184, 0.18)' : 'rgba(148, 163, 184, 0.28)'};
      border-radius: 18px;
      padding: 18px 18px 16px;
      box-shadow: ${
        darkBg
          ? '0 20px 45px -16px rgba(0, 0, 0, 0.65)'
          : '0 18px 40px -18px rgba(15, 23, 42, 0.12)'
      };
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .card-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .card-title {
      margin: 0 0 3px;
      font-size: 15.5px;
      font-weight: 700;
      letter-spacing: -0.01em;
    }
    .card-desc {
      margin: 0;
      font-size: 12.5px;
      color: ${darkBg ? '#94a3b8' : '#64748b'};
      line-height: 1.4;
    }
    .card-pill {
      font-size: 9.8px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 3px 8px;
      border-radius: 6px;
      background: ${darkBg ? 'rgba(99, 102, 241, 0.18)' : '#eef2ff'};
      color: ${darkBg ? '#a5b4fc' : '#4338ca'};
      white-space: nowrap;
    }
    .card-pill--emerald {
      background: rgba(16, 185, 129, 0.16);
      color: #34d399;
    }
    .card-pill--rose {
      background: rgba(244, 63, 94, 0.16);
      color: #fb7185;
    }
    .card-stage {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
    }
    .code-footer {
      margin-top: auto;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 9.8px;
      color: ${darkBg ? '#cbd5e1' : '#334155'};
      background: ${darkBg ? '#020617' : '#f1f5f9'};
      border: 1px solid ${darkBg ? '#1e293b' : '#e2e8f0'};
      padding: 7px 10px;
      border-radius: 8px;
      white-space: nowrap;
      text-align: center;
    }
    .ntp-panel--static {
      position: static !important;
      margin-top: 6px;
    }
    .skins-grid {
      width: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px 14px;
    }
    .skin-tag {
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
      margin-bottom: 4px;
      display: flex;
      justify-content: space-between;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    ${NGX_TIMEPICKER_STYLES}
  </style>
</head>
<body>
  <header class="hero">
    <div>
      <span class="hero-badge">ngx-easy-timepicker · Angular 17.2+</span>
      <h1 class="hero-title">${title}</h1>
      <p class="hero-sub">${subtitle}</p>
    </div>
    <div class="hero-meta">Zero Dependencies · Signals · Reactive Forms · SSR</div>
  </header>
  ${bodyHtml}
</body>
</html>`;
}

function captureHtml(name, html, width, height) {
  const htmlPath = path.join(tmpHtmlDir, `${name}.html`);
  const pngPath = path.join(outDir, `${name}.png`);
  fs.writeFileSync(htmlPath, html, 'utf8');

  execFileSync(
    CHROME_PATH,
    [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=2',
      `--window-size=${width},${height}`,
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'pipe' },
  );
  console.log(`Captured ${pngPath}`);
}

const clockIcon = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>`;
const clearIcon = `<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l10 10M15 5L5 15"/></svg>`;

// 1. Variants Overview
const wheelHours = buildHourOptions({
  selectedHour24: 14,
  use24Hour: false,
  hourStep: 1,
  persianDigits: false,
  minTime: null,
  maxTime: null,
}).slice(0, 6);
const wheelMinutes = buildMinuteOrSecondOptions({
  selectedValue: 30,
  step: 5,
  persianDigits: false,
}).slice(4, 10);
const wheelSeconds = buildMinuteOrSecondOptions({
  selectedValue: 15,
  step: 5,
  persianDigits: false,
}).slice(1, 7);

const dialGeom = buildClockDialTicks({
  segment: 'hours',
  selectedTime: { hours: 15, minutes: 30, seconds: 0 },
  use24Hour: true,
  persianDigits: false,
  minTime: null,
  maxTime: null,
});

const slots = buildTimeSlotsGrid({
  slotStep: 30,
  use24Hour: true,
  locale: 'en-US',
  persianDigits: false,
  selectedSingle: { hours: 11, minutes: 30, seconds: 0 },
  rangeStart: null,
  rangeEnd: null,
  minTime: { hours: 9, minutes: 0, seconds: 0 },
  maxTime: { hours: 16, minutes: 30, seconds: 0 },
  disabledTimes: [{ hours: 12, minutes: 30, seconds: 0 }, { hours: 13, minutes: 0, seconds: 0 }],
});

const variantsHtml = wrapPage(
  'Three Built-in Angular Timepicker UIs',
  'Pick the UX that fits your form: scroll wheel columns, interactive SVG clock dial, or quick booking slot grid',
  `<div class="grid-3">
    <section class="demo-card">
      <div class="card-top">
        <div>
          <h2 class="card-title">1. Wheel Columns</h2>
          <p class="card-desc">Fast Hour / Minute / Second scrolling with 12h AM/PM support.</p>
        </div>
        <span class="card-pill">Default</span>
      </div>
      <div class="card-stage">
        <div class="ntp-host" data-theme="light" data-size="md" data-appearance="default" dir="ltr" style="max-width:100%;">
          <div class="ntp-wrapper">
            <div class="ntp-input-box ntp-input-box--open">
              <span class="ntp-icon-leading">${clockIcon}</span>
              <input class="ntp-input" value="02:30:15 PM" readonly />
              <button class="ntp-clear-btn">${clearIcon}</button>
            </div>
            <div class="ntp-panel ntp-panel--static" style="width:100%;">
              <div class="ntp-panel-body">
                <div class="ntp-main" style="width:100%;">
                  <div class="ntp-wheel-columns" style="justify-content:center;">
                    <div class="ntp-col">
                      <span class="ntp-col-head">Hr</span>
                      <div class="ntp-col-list">
                        ${wheelHours.map((h) => `<button class="ntp-col-item ${h.isSelected ? 'ntp-col-item--selected' : ''}">${h.label}</button>`).join('')}
                      </div>
                    </div>
                    <div class="ntp-col">
                      <span class="ntp-col-head">Min</span>
                      <div class="ntp-col-list">
                        ${wheelMinutes.map((m) => `<button class="ntp-col-item ${m.isSelected ? 'ntp-col-item--selected' : ''}">${m.label}</button>`).join('')}
                      </div>
                    </div>
                    <div class="ntp-col">
                      <span class="ntp-col-head">Sec</span>
                      <div class="ntp-col-list">
                        ${wheelSeconds.map((s) => `<button class="ntp-col-item ${s.isSelected ? 'ntp-col-item--selected' : ''}">${s.label}</button>`).join('')}
                      </div>
                    </div>
                    <div class="ntp-col ntp-col--meridiem">
                      <span class="ntp-col-head">AM/PM</span>
                      <div class="ntp-meridiem-stack">
                        <button class="ntp-col-item">AM</button>
                        <button class="ntp-col-item ntp-col-item--selected">PM</button>
                      </div>
                    </div>
                  </div>
                  <div class="ntp-footer">
                    <button class="ntp-footer-link">Now</button>
                    <div class="ntp-footer-actions">
                      <button class="ntp-footer-ghost">Clear</button>
                      <button class="ntp-footer-primary">Apply</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="code-footer">&lt;ngx-timepicker [showSeconds]="true" [use24Hour]="false" /&gt;</div>
    </section>

    <section class="demo-card">
      <div class="card-top">
        <div>
          <h2 class="card-title">2. Analog Clock Dial</h2>
          <p class="card-desc">Interactive 12h &amp; 24h SVG clock face — auto-advances to minutes.</p>
        </div>
        <span class="card-pill">Visual</span>
      </div>
      <div class="card-stage">
        <div class="ntp-host" data-theme="light" data-size="md" data-appearance="default" dir="ltr" style="max-width:100%;">
          <div class="ntp-wrapper">
            <div class="ntp-input-box ntp-input-box--open">
              <span class="ntp-icon-leading">${clockIcon}</span>
              <input class="ntp-input" value="15:30" readonly />
              <button class="ntp-clear-btn">${clearIcon}</button>
            </div>
            <div class="ntp-panel ntp-panel--static" style="width:100%;">
              <div class="ntp-panel-body">
                <div class="ntp-main" style="width:100%;">
                  <div class="ntp-dial-header">
                    <div class="ntp-dial-digital">
                      <button class="ntp-dial-seg ntp-dial-seg--active">15</button>
                      <span class="ntp-dial-colon">:</span>
                      <button class="ntp-dial-seg">30</button>
                    </div>
                  </div>
                  <div class="ntp-dial-wrap">
                    <svg class="ntp-dial-svg" viewBox="0 0 220 220" width="220" height="220">
                      <circle cx="110" cy="110" r="104" class="ntp-dial-face" />
                      <line x1="110" y1="110" x2="${dialGeom.handX}" y2="${dialGeom.handY}" class="ntp-dial-hand" />
                      <circle cx="110" cy="110" r="4" class="ntp-dial-center" />
                      <circle cx="${dialGeom.handX}" cy="${dialGeom.handY}" r="16" class="ntp-dial-knob" />
                    </svg>
                    ${dialGeom.ticks
                      .map(
                        (t) =>
                          `<button class="ntp-dial-tick ${t.isInner ? 'ntp-dial-tick--inner' : ''} ${t.isSelected ? 'ntp-dial-tick--selected' : ''}" style="left:${t.x}px;top:${t.y}px;">${t.label}</button>`,
                      )
                      .join('')}
                  </div>
                  <div class="ntp-footer">
                    <button class="ntp-footer-link">Now</button>
                    <div class="ntp-footer-actions">
                      <button class="ntp-footer-primary">Apply</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="code-footer">&lt;ngx-timepicker variant="dial" [use24Hour]="true" /&gt;</div>
    </section>

    <section class="demo-card">
      <div class="card-top">
        <div>
          <h2 class="card-title">3. Booking Slot Grid</h2>
          <p class="card-desc">Configurable intervals with min/max bounds &amp; blocked lunch slots.</p>
        </div>
        <span class="card-pill">Scheduling</span>
      </div>
      <div class="card-stage">
        <div class="ntp-host" data-theme="light" data-size="md" data-appearance="default" dir="ltr" style="max-width:100%;">
          <div class="ntp-wrapper">
            <div class="ntp-input-box ntp-input-box--open">
              <span class="ntp-icon-leading">${clockIcon}</span>
              <input class="ntp-input" value="11:30" readonly />
              <button class="ntp-clear-btn">${clearIcon}</button>
            </div>
            <div class="ntp-panel ntp-panel--static" style="width:100%;">
              <div class="ntp-panel-body">
                <div class="ntp-main" style="width:100%;">
                  <div class="ntp-slots-grid" style="max-height:none;">
                    ${slots
                      .map(
                        (s) =>
                          `<button class="ntp-slot-btn ${s.isSelected ? 'ntp-slot-btn--selected' : ''}" ${s.isDisabled ? 'disabled' : ''}>${s.label}</button>`,
                      )
                      .join('')}
                  </div>
                  <div style="font-size:11.5px;color:#64748b;text-align:center;padding:4px 0;">
                    12:30 &amp; 13:00 disabled via [disabledTimes]
                  </div>
                  <div class="ntp-footer">
                    <button class="ntp-footer-link">Now</button>
                    <div class="ntp-footer-actions">
                      <button class="ntp-footer-ghost">Clear</button>
                      <button class="ntp-footer-primary">Apply</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="code-footer">&lt;ngx-timepicker variant="grid" [minuteStep]="30" /&gt;</div>
    </section>
  </div>`,
);
captureHtml('variants-overview', variantsHtml, 1340, 710);

// 2. Time Range + Presets + Custom Skins & Persian RTL
const rangePresets = buildDefaultTimePresets('range', 'en-US');
const rangeSlots = buildTimeSlotsGrid({
  slotStep: 60,
  use24Hour: true,
  locale: 'en-US',
  persianDigits: false,
  selectedSingle: null,
  rangeStart: { hours: 9, minutes: 0, seconds: 0 },
  rangeEnd: { hours: 17, minutes: 0, seconds: 0 },
  minTime: { hours: 7, minutes: 0, seconds: 0 },
  maxTime: { hours: 22, minutes: 0, seconds: 0 },
  disabledTimes: null,
});

const customWheelHours = buildHourOptions({
  selectedHour24: 18,
  use24Hour: true,
  hourStep: 1,
  persianDigits: true,
  minTime: null,
  maxTime: null,
}).slice(16, 20);
const customWheelMins = buildMinuteOrSecondOptions({
  selectedValue: 45,
  step: 15,
  persianDigits: true,
});

const customStylesHtml = wrapPage(
  'Time Ranges, Input Skins & Custom Themes',
  'Built-in light/dark/auto themes, 4 input appearances, one-prop accentColor, and full --ntp-* CSS customization',
  `<div class="grid-2-asymmetric">
    <section class="demo-card">
      <div class="card-top">
        <div>
          <h2 class="card-title">Time Range Picker + Shift Presets</h2>
          <p class="card-desc">Select Start &amp; End times with range highlights and one-click presets.</p>
        </div>
        <span class="card-pill card-pill--emerald">Emerald Skin</span>
      </div>
      <div class="card-stage" style="align-items:stretch;">
        <div class="ntp-host" data-theme="dark" data-size="md" data-appearance="filled" dir="ltr" style="max-width:100%; --ntp-accent:#10b981; --ntp-accent-hover:#059669;">
          <div class="ntp-wrapper">
            <div class="ntp-input-box ntp-input-box--open">
              <span class="ntp-icon-leading">${clockIcon}</span>
              <input class="ntp-input" value="09:00 → 17:00" readonly />
              <button class="ntp-clear-btn">${clearIcon}</button>
            </div>
            <div class="ntp-panel ntp-panel--static" style="width:100%;">
              <div class="ntp-panel-body">
                <aside class="ntp-presets">
                  ${rangePresets.map((p) => `<button class="ntp-preset-btn">${p.label}</button>`).join('')}
                </aside>
                <div class="ntp-main" style="flex:1;">
                  <div class="ntp-range-tabs">
                    <button class="ntp-range-tab ntp-range-tab--active">
                      <span class="ntp-range-tab-label">Start</span>
                      <span class="ntp-range-tab-val">09:00</span>
                    </button>
                    <button class="ntp-range-tab">
                      <span class="ntp-range-tab-label">End</span>
                      <span class="ntp-range-tab-val">17:00</span>
                    </button>
                  </div>
                  <div class="ntp-slots-grid" style="max-height:none;">
                    ${rangeSlots
                      .map(
                        (s) =>
                          `<button class="ntp-slot-btn ${s.isSelected ? 'ntp-slot-btn--selected' : ''} ${s.isInRange ? 'ntp-slot-btn--in-range' : ''}">${s.label}</button>`,
                      )
                      .join('')}
                  </div>
                  <div class="ntp-footer">
                    <button class="ntp-footer-link">Now</button>
                    <div class="ntp-footer-actions">
                      <button class="ntp-footer-ghost">Clear</button>
                      <button class="ntp-footer-primary">Apply</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="code-footer">&lt;ngx-timepicker mode="range" variant="grid" [presets]="true" accentColor="#10b981" /&gt;</div>
    </section>

    <div class="stack-col">
      <section class="demo-card">
        <div class="card-top">
          <div>
            <h2 class="card-title">4 Input Appearances &amp; Accent Colors</h2>
            <p class="card-desc">Switch skins and colors with zero ::ng-deep CSS overrides.</p>
          </div>
          <span class="card-pill">Custom Skins</span>
        </div>
        <div class="skins-grid">
          <div>
            <div class="skin-tag"><span>default</span><span>#6366f1</span></div>
            <div class="ntp-host" data-theme="dark" data-size="md" data-appearance="default" style="max-width:100%;">
              <div class="ntp-input-box ntp-input-box--open">
                <span class="ntp-icon-leading">${clockIcon}</span>
                <input class="ntp-input" value="09:30" readonly />
              </div>
            </div>
          </div>
          <div>
            <div class="skin-tag"><span>filled</span><span>#10b981</span></div>
            <div class="ntp-host" data-theme="dark" data-size="md" data-appearance="filled" style="max-width:100%; --ntp-accent:#10b981;">
              <div class="ntp-input-box">
                <span class="ntp-icon-leading">${clockIcon}</span>
                <input class="ntp-input" value="14:15" readonly />
              </div>
            </div>
          </div>
          <div>
            <div class="skin-tag"><span>outline</span><span>#f59e0b</span></div>
            <div class="ntp-host" data-theme="dark" data-size="md" data-appearance="outline" style="max-width:100%; --ntp-accent:#f59e0b;">
              <div class="ntp-input-box ntp-input-box--open">
                <span class="ntp-icon-leading">${clockIcon}</span>
                <input class="ntp-input" value="18:00" readonly />
              </div>
            </div>
          </div>
          <div>
            <div class="skin-tag"><span>minimal</span><span>#f43f5e</span></div>
            <div class="ntp-host" data-theme="dark" data-size="md" data-appearance="minimal" style="max-width:100%; --ntp-accent:#f43f5e;">
              <div class="ntp-input-box ntp-input-box--open">
                <span class="ntp-icon-leading">${clockIcon}</span>
                <input class="ntp-input" value="21:45" readonly />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="demo-card" style="flex:1;">
        <div class="card-top">
          <div>
            <h2 class="card-title">Persian RTL + Rose Custom Theme</h2>
            <p class="card-desc">Automatic RTL layout, Persian digits, and custom --ntp-radius.</p>
          </div>
          <span class="card-pill card-pill--rose">fa-IR · RTL</span>
        </div>
        <div class="card-stage">
          <div class="ntp-host" data-theme="dark" data-size="md" data-appearance="outline" dir="rtl" style="max-width:100%; --ntp-accent:#f43f5e; --ntp-accent-hover:#e11d48; --ntp-radius:16px;">
            <div class="ntp-panel ntp-panel--static" style="width:100%; margin-top:0;">
              <div class="ntp-panel-body">
                <div class="ntp-main" style="width:100%;">
                  <div class="ntp-wheel-columns" style="justify-content:center;">
                    <div class="ntp-col">
                      <span class="ntp-col-head">ساعت</span>
                      <div class="ntp-col-list">
                        ${customWheelHours.map((h) => `<button class="ntp-col-item ${h.isSelected ? 'ntp-col-item--selected' : ''}">${h.label}</button>`).join('')}
                      </div>
                    </div>
                    <div class="ntp-col">
                      <span class="ntp-col-head">دقیقه</span>
                      <div class="ntp-col-list">
                        ${customWheelMins.map((m) => `<button class="ntp-col-item ${m.isSelected ? 'ntp-col-item--selected' : ''}">${m.label}</button>`).join('')}
                      </div>
                    </div>
                  </div>
                  <div class="ntp-footer">
                    <button class="ntp-footer-link">اکنون</button>
                    <div class="ntp-footer-actions">
                      <button class="ntp-footer-primary">تایید</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>`,
  true,
);
captureHtml('range-and-custom-styles', customStylesHtml, 1220, 775);

fs.rmSync(tmpHtmlDir, { recursive: true, force: true });
