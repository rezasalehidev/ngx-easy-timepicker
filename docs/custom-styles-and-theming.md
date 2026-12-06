# Custom Styles & Theming

![Time Range, Dark Mode, Persian RTL, and Custom Styles](./screenshots/range-and-custom-styles.png)

`ngx-easy-timepicker` is built to match any brand or design system in seconds — with **no `::ng-deep`** required.

---

## 1. Quick Inputs (`theme`, `appearance`, `accentColor`, `size`)

```html
<ngx-timepicker
  [(value)]="time"
  theme="dark"
  appearance="filled"
  accentColor="#10b981"
  size="lg"
  panelClass="my-popover"
/>
```

- **`theme`:** `'light'` | `'dark'` | `'auto'` (follows OS dark mode automatically)
- **`appearance`:**
  - `'default'` — crisp bordered box
  - `'outline'` — thicker 1.5px border, transparent fill
  - `'filled'` — soft tinted surface with borderless rest state
  - `'minimal'` — clean bottom-border underline input
- **`size`:** `'sm'` (`34px`) | `'md'` (`40px`) | `'lg'` (`46px`)
- **`accentColor`:** any CSS color (`'#10b981'`, `'#f43f5e'`, `'oklch(...)'`), automatically generating soft focus rings and active highlights!

---

## 2. All `--ntp-*` CSS Custom Properties

Override any token directly on `ngx-timepicker` or a custom CSS class:

| Variable | Default (Light) | Default (Dark) | Controls |
| :--- | :--- | :--- | :--- |
| `--ntp-accent` | `#6366f1` | `#6366f1` | Primary active color, clock hand, selected pill |
| `--ntp-accent-hover` | `#4f46e5` | `#4f46e5` | Primary button hover color |
| `--ntp-accent-soft` | 14% accent mix | 14% accent mix | Input focus glow, active range fill, dial header |
| `--ntp-accent-text` | `#ffffff` | `#ffffff` | Text inside selected slot/number |
| `--ntp-bg` | `#ffffff` | `#0f172a` | Input & popover background |
| `--ntp-surface` | `#f8fafc` | `#1e293b` | Columns, presets rail, slot buttons |
| `--ntp-surface-hover` | `#f1f5f9` | `#334155` | Hover background |
| `--ntp-border` | `#e2e8f0` | `#334155` | Borders & dividers |
| `--ntp-text` | `#0f172a` | `#f8fafc` | Primary text |
| `--ntp-text-muted` | `#64748b` | `#94a3b8` | Labels, column headers, inner dial numbers |
| `--ntp-dial-bg` | `#f1f5f9` | `#1e293b` | Analog clock face circle fill |
| `--ntp-radius` | `14px` | `14px` | Popover card corner radius |
| `--ntp-radius-sm` | `8px` | `8px` | Input, slot pills, button radius |
| `--ntp-shadow` | Soft elevation | Deep elevation | Popover drop shadow |
| `--ntp-font` | System sans stack | System sans stack | Font family (e.g. `'Vazirmatn'`) |

---

## 3. Ready-to-Use Custom Style Recipes

### Emerald SaaS Theme
```css
ngx-timepicker.theme-emerald {
  --ntp-accent: #10b981;
  --ntp-accent-hover: #059669;
  --ntp-radius: 16px;
}
```

### Rose Glass Theme
```css
ngx-timepicker.theme-rose {
  --ntp-accent: #f43f5e;
  --ntp-accent-hover: #e11d48;
  --ntp-bg: rgba(24, 24, 27, 0.94);
  --ntp-surface: #27272a;
  --ntp-dial-bg: #27272a;
  --ntp-border: #3f3f46;
  --ntp-text: #fafafa;
  --ntp-radius: 22px;
}
```

### Persian (`Vazirmatn`) + Amber Theme
```css
ngx-timepicker.theme-persian {
  --ntp-font: 'Vazirmatn', Tahoma, sans-serif;
  --ntp-accent: #d97706;
  --ntp-accent-hover: #b45309;
  --ntp-radius: 12px;
}
```
