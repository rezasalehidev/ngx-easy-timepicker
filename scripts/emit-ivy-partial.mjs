import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const SIGNAL_INPUTS = [
  'value',
  'mode',
  'variant',
  'locale',
  'valueType',
  'use24Hour',
  'showSeconds',
  'hourStep',
  'minuteStep',
  'secondStep',
  'minTime',
  'maxTime',
  'disabledTimes',
  'presets',
  'inline',
  'showNowButton',
  'clearable',
  'persianDigits',
  'theme',
  'size',
  'appearance',
  'accentColor',
  'panelClass',
  'dir',
  'placeholder',
  'disabled',
  'readonly',
  'closeOnSelect',
  'label',
  'hint',
  'error',
  'inputId',
];

const OUTPUTS = {
  valueChange: 'valueChange',
  opened: 'opened',
  closed: 'closed',
};

function buildInputsObjectLiteral() {
  const entries = SIGNAL_INPUTS.map(
    (name) =>
      `    ${name}: { classPropertyName: "${name}", publicName: "${name}", isSignal: true, isRequired: false, transformFunction: null }`,
  );
  return `{\n${entries.join(',\n')}\n  }`;
}

function buildIvyDeclarations(isEsm) {
  const header = isEsm
    ? `import * as __ngCore from '@angular/core';\nimport { NG_VALUE_ACCESSOR as __NG_VALUE_ACCESSOR, NG_VALIDATORS as __NG_VALIDATORS } from '@angular/forms';`
    : `const __ngCore = require('@angular/core');\nconst __ngForms = require('@angular/forms');`;
  const accessorToken = isEsm ? '__NG_VALUE_ACCESSOR' : '__ngForms.NG_VALUE_ACCESSOR';
  const validatorToken = isEsm ? '__NG_VALIDATORS' : '__ngForms.NG_VALIDATORS';
  const cmpRef = isEsm ? 'NgxTimepickerComponent' : 'exports.NgxTimepickerComponent';

  return `${header}
${cmpRef}.ɵfac = __ngCore.ɵɵngDeclareFactory({
  minVersion: "12.0.0",
  version: "19.2.25",
  ngImport: __ngCore,
  type: ${cmpRef},
  deps: [],
  target: __ngCore.ɵɵFactoryTarget.Component
});
${cmpRef}.ɵcmp = __ngCore.ɵɵngDeclareComponent({
  minVersion: "17.2.0",
  version: "19.2.25",
  type: ${cmpRef},
  isStandalone: true,
  selector: "ngx-timepicker",
  inputs: ${buildInputsObjectLiteral()},
  outputs: ${JSON.stringify(OUTPUTS)},
  providers: [
    { provide: ${accessorToken}, useExisting: __ngCore.forwardRef(() => ${cmpRef}), multi: true },
    { provide: ${validatorToken}, useExisting: __ngCore.forwardRef(() => ${cmpRef}), multi: true }
  ],
  host: {
    properties: {
      "attr.data-theme": "resolvedTheme()",
      "attr.data-size": "resolvedSize()",
      "attr.data-appearance": "resolvedAppearance()",
      "attr.dir": "resolvedDir()",
      "style.--ntp-accent": "resolvedAccentColor()",
      "class.ntp-inline": "inline()",
      "class.ntp-disabled": "isDisabled()"
    },
    classAttribute: "ntp-host"
  },
  viewQueries: [
    { propertyName: "inputElement", first: true, predicate: ["timeInput"], descendants: true, isSignal: true }
  ],
  exportAs: ["ngxTimepicker"],
  ngImport: __ngCore,
  template: NGX_TIMEPICKER_TEMPLATE,
  styles: [NGX_TIMEPICKER_STYLES],
  changeDetection: __ngCore.ChangeDetectionStrategy.OnPush,
  encapsulation: __ngCore.ViewEncapsulation.None
});`;
}

function replaceDecorateBlock(source, isEsm) {
  const pattern =
    /(?:exports\.)?NgxTimepickerComponent\s*=\s*__decorateClass\(\[[\s\S]*?\],\s*(?:exports\.)?NgxTimepickerComponent\);/;
  if (!pattern.test(source)) {
    throw new Error('Could not find NgxTimepickerComponent __decorateClass block in bundle.');
  }
  return source.replace(pattern, buildIvyDeclarations(isEsm));
}

function patchDts(filePath) {
  if (!fs.existsSync(filePath)) return;
  let dts = fs.readFileSync(filePath, 'utf8');
  if (dts.includes('static ɵcmp')) return;

  const inputTypeMap = SIGNAL_INPUTS.map(
    (name) => `        "${name}": { readonly alias: "${name}"; readonly required: false; }`,
  ).join(';\n');
  const outputTypeMap = Object.keys(OUTPUTS)
    .map((name) => `        "${name}": "${name}"`)
    .join(';\n');

  const ivyDtsProps = `
    static ɵfac: _angular_core.ɵɵFactoryDeclaration<NgxTimepickerComponent, never>;
    static ɵcmp: _angular_core.ɵɵComponentDeclaration<NgxTimepickerComponent, "ngx-timepicker", ["ngxTimepicker"], {\n${inputTypeMap};\n    }, {\n${outputTypeMap};\n    }, never, never, true, never>;
`;

  dts = dts.replace(
    'declare class NgxTimepickerComponent implements ControlValueAccessor, Validator {',
    `declare class NgxTimepickerComponent implements ControlValueAccessor, Validator {\n${ivyDtsProps}`,
  );
  fs.writeFileSync(filePath, dts);
}

const esmPath = path.join(distDir, 'index.js');
const cjsPath = path.join(distDir, 'index.cjs');

if (fs.existsSync(esmPath)) {
  const esm = fs.readFileSync(esmPath, 'utf8');
  fs.writeFileSync(esmPath, replaceDecorateBlock(esm, true));
}
if (fs.existsSync(cjsPath)) {
  const cjs = fs.readFileSync(cjsPath, 'utf8');
  fs.writeFileSync(cjsPath, replaceDecorateBlock(cjs, false));
}
patchDts(path.join(distDir, 'index.d.ts'));
patchDts(path.join(distDir, 'index.d.cts'));

console.log('Emitted Angular Ivy partial declarations into dist/.');
