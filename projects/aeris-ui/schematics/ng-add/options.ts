import { Tree, SchematicsException, type SchematicContext } from '@angular-devkit/schematics';
import { AerisPrompter, swatch } from './terminal';

import {
  AERIS_THEME_PRESETS,
  AERIS_SEMANTIC_TONE_NAMES,
  validateAerisTheme,
  AerisThemeGenerationError,
  compileAerisTheme,
  parseAerisColor,
  type AerisGeneratedThemeMode,
  type AerisPaletteConfig,
  type AerisThemePresetName,
  type AerisThemeSchemes,
  type AerisThemeOverride,
} from '../../theme-builder/public-api';
import type { AerisInstallStrategy, AerisNgAddSchema } from './schema';

import { parseFeatures, type Feature } from './features';

export interface AerisResolvedSetup {
  readonly project: string;
  readonly features: readonly Feature[];
  readonly preset?: AerisThemePresetName;
  readonly seeds?: AerisPaletteConfig;
  readonly density: 'compact' | 'medium' | 'comfortable';
  readonly corners: 'soft' | 'rounded' | 'pill';
  readonly schemes: AerisThemeSchemes;
  readonly defaultMode: AerisGeneratedThemeMode;
  readonly strategy: AerisInstallStrategy;
  readonly persistMode: boolean;
  readonly direction: NonNullable<AerisNgAddSchema['direction']>;
  readonly controlContrast: NonNullable<AerisNgAddSchema['controlContrast']>;
  readonly overrides?: AerisThemeOverride;
  readonly force: boolean;
  readonly validateContrast?: boolean;
}

export interface AerisSetupFile {
  readonly features?: readonly Feature[];
  readonly brand?: string;
  readonly overrides?: AerisThemeOverride;
  readonly controlContrast?: AerisResolvedSetup['controlContrast'];
  readonly project?: string;
  readonly theme?:
    { readonly preset: AerisThemePresetName } | { readonly seeds: AerisPaletteConfig };
  readonly density?: AerisResolvedSetup['density'];
  readonly corners?: AerisResolvedSetup['corners'];
  readonly schemes?: AerisThemeSchemes;
  readonly defaultMode?: AerisGeneratedThemeMode;
  readonly strategy?: AerisInstallStrategy;
  readonly persistMode?: boolean;
  readonly direction?: AerisResolvedSetup['direction'];
}

const PRESET_NAMES = ['earth', 'coastal', 'orchid', 'monochrome'] as const;
const DENSITIES = ['compact', 'medium', 'comfortable'] as const;
const CORNERS = ['soft', 'rounded', 'pill'] as const;
const SCHEMES = ['both', 'light', 'dark'] as const;
const MODES = ['system', 'light', 'dark'] as const;
const STRATEGIES = ['runtime', 'build-time'] as const;
const DIRECTIONS = ['inherit', 'ltr', 'rtl'] as const;
const CONTRASTS = ['system', 'standard', 'enhanced'] as const;
const SETUP_KEYS = [
  '$schema',
  'project',
  'theme',
  'density',
  'corners',
  'schemes',
  'defaultMode',
  'strategy',
  'persistMode',
  'direction',
  'brand',
  'features',
  'controlContrast',
] as const;
const SEED_NAMES = ['surface', 'primary', 'secondary', 'accent', 'contrast'] as const;

export async function resolveAerisSetup(
  context: SchematicContext,
  input: AerisNgAddSchema,
  project: string,
  file: AerisSetupFile,
  prompt?: AerisPrompter,
): Promise<AerisResolvedSetup> {
  const palette = await resolvePalette(input, file, prompt);
  const density = await resolveChoice(
    input.density ?? file.density,
    DENSITIES,
    prompt,
    'Density',
    [
      ['compact', 'Compact — more information in less space'],
      ['medium', 'Medium — balanced spacing'],
      ['comfortable', 'Comfortable — larger controls and more space'],
    ],
    'medium',
  );
  const corners = await resolveChoice(
    input.corners ?? file.corners,
    CORNERS,
    prompt,
    'Corners',
    [
      ['soft', 'Soft — subtle rounding'],
      ['rounded', 'Rounded — balanced curves'],
      ['pill', 'Pill — fully rounded controls'],
    ],
    'rounded',
  );
  const schemes = await resolveChoice(
    input.schemes ?? file.schemes,
    SCHEMES,
    prompt,
    'Color schemes',
    [
      ['both', 'Light and dark'],
      ['light', 'Light only'],
      ['dark', 'Dark only'],
    ],
    'both',
  );
  const defaultMode = await resolveDefaultMode(
    input.defaultMode ?? (file.overrides && schemes !== 'both' ? undefined : file.defaultMode),
    schemes,
    prompt,
  );
  const strategy = await resolveChoice(
    input.strategy ?? file.strategy,
    STRATEGIES,
    prompt,
    'Theme delivery',
    [
      ['runtime', 'Runtime — switch themes in the running app'],
      ['build-time', 'Build-time — generate CSS before start and build'],
    ],
    'runtime',
  );
  const persistMode =
    strategy === 'runtime' && schemes === 'both'
      ? (input.persistMode ??
        file.persistMode ??
        (prompt ? await prompt.confirm("Remember the user's selected color mode?", true) : true))
      : false;
  const direction = await resolveChoice(
    input.direction ?? file.direction,
    DIRECTIONS,
    prompt,
    'Text direction',
    [
      ['inherit', 'Inherit from the application'],
      ['ltr', 'Left to right'],
      ['rtl', 'Right to left'],
    ],
    'inherit',
  );
  const controlContrast = await resolveChoice(
    input.controlContrast ?? file.controlContrast,
    CONTRASTS,
    prompt,
    'Control borders',
    [
      ['system', 'System — respect contrast preferences'],
      ['standard', 'Standard contrast'],
      ['enhanced', 'Enhanced — more distinct boundaries'],
    ],
    'system',
  );

  const resolved = {
    project,
    features:
      input.features !== undefined
        ? parseFeatures(input.features.split(',').map((name) => name.trim()))
        : (file.features ??
          (prompt
            ? await prompt.multiple('Optional components', [
                ['chart', 'Chart — Chart.js'],
                ['editor', 'Editor — Lexical and its extensions'],
                ['code-block', 'CodeBlock — Shiki'],
              ] as const)
            : [])),
    ...palette,
    density,
    corners,
    schemes,
    defaultMode,
    strategy,
    persistMode,
    direction,
    controlContrast,
    overrides: file.overrides,
    force: input.force ?? false,
  } satisfies AerisResolvedSetup;

  const validateContrast = validateResolvedTheme(resolved, context);
  return { ...resolved, validateContrast };
}

export function createThemeOverride(setup: AerisResolvedSetup): AerisThemeOverride {
  return {
    ...(setup.preset
      ? AERIS_THEME_PRESETS[setup.preset]
      : setup.seeds
        ? { palette: setup.seeds }
        : {}),
    ...setup.overrides,
    density: setup.density,
    radius: setup.corners,
    ...(setup.direction === 'inherit' ? {} : { direction: setup.direction }),
  };
}

export async function resolveProject(
  value: string | undefined,
  applicationNames: readonly string[],
  prompt: AerisPrompter | undefined,
): Promise<string> {
  if (value) {
    if (!applicationNames.includes(value)) {
      throw new SchematicsException(
        `Angular application project "${value}" was not found. Available applications: ${applicationNames.join(', ')}.`,
      );
    }
    return value;
  }
  if (applicationNames.length === 0) {
    throw new SchematicsException('The workspace does not contain an Angular application project.');
  }
  if (applicationNames.length === 1) return applicationNames[0];
  if (!prompt) {
    throw new SchematicsException(
      `The workspace contains multiple applications. Pass --project with one of: ${applicationNames.join(', ')}.`,
    );
  }

  return prompt.select(
    'Choose the Angular application to configure',
    applicationNames.map((name) => [name, name.replace(/[\x00-\x1f]/g, ' ')] as const),
    applicationNames[0],
  );
}

async function resolvePalette(
  input: AerisNgAddSchema,
  file: AerisSetupFile,
  prompt: AerisPrompter | undefined,
): Promise<Pick<AerisResolvedSetup, 'preset' | 'seeds'>> {
  if (file.overrides) {
    if (input.brand || input.preset || SEED_NAMES.some((key) => input[key] !== undefined)) {
      throw new SchematicsException('Choose either a Design Lab export or starter palette flags.');
    }
    return {};
  }
  const brand = input.brand ?? file.brand;
  if (brand !== undefined) {
    if (input.primary !== undefined)
      throw new SchematicsException('Choose --brand or --primary, not both.');
    assertColor(brand, 'brand');
    input = { ...input, primary: brand };
  }
  const inputSeeds = Object.fromEntries(
    SEED_NAMES.flatMap((name) => (input[name] !== undefined ? [[name, input[name]]] : [])),
  ) as Partial<AerisPaletteConfig>;
  const hasInputSeeds = Object.keys(inputSeeds).length > 0;
  for (const [name, value] of Object.entries(inputSeeds)) {
    assertColor(value as string, name);
  }
  const filePreset = file.theme && 'preset' in file.theme ? file.theme.preset : undefined;
  const fileSeeds = file.theme && 'seeds' in file.theme ? file.theme.seeds : undefined;
  let preset = input.preset ?? filePreset ?? (brand ? 'monochrome' : undefined);
  let seeds: Partial<AerisPaletteConfig> | undefined = input.preset ? undefined : fileSeeds;

  if (!preset && !seeds && !hasInputSeeds && prompt) {
    const sample = (key: AerisThemePresetName) => {
      const { primary, secondary, accent } = AERIS_THEME_PRESETS[key].palette;
      return [primary, secondary, accent].map(swatch).join('');
    };
    const choice = await prompt.select(
      'Theme',
      [
        ['monochrome', sample('monochrome') + 'Monochrome — high-contrast black and white'],
        ['earth', sample('earth') + 'Earth — warm and grounded'],
        ['coastal', sample('coastal') + 'Coastal — clear and cool'],
        ['orchid', sample('orchid') + 'Orchid — expressive and refined'],
        ['brand', 'Brand — start with one primary color'],
        ['custom', 'Custom — enter five palette seeds'],
      ] as const,
      'monochrome',
    );
    if (choice === 'brand') {
      seeds = {
        ...AERIS_THEME_PRESETS.monochrome.palette,
        primary: await prompt.color('Brand color', '#2d63a8'),
      };
    } else if (choice === 'custom') seeds = {};
    else preset = choice;
  }

  if (hasInputSeeds) {
    const base = seeds ?? (preset ? AERIS_THEME_PRESETS[preset].palette : {});
    seeds = { ...base, ...inputSeeds };
    preset = undefined;
  }
  if (seeds) {
    const defaults = AERIS_THEME_PRESETS.monochrome.palette;
    const complete: { -readonly [K in keyof AerisPaletteConfig]?: string } = { ...seeds };
    for (const name of SEED_NAMES) {
      if (!complete[name]) {
        if (!prompt) {
          throw new SchematicsException(
            `Custom palette seed "${name}" is missing. Supply --${name} or use a complete setup config.`,
          );
        }
        complete[name] = await prompt.color(`Enter the ${name} palette seed`, defaults[name]);
      }
      assertColor(complete[name] as string, name);
    }
    return { seeds: complete as AerisPaletteConfig };
  }

  return { preset: preset ?? 'monochrome' };
}

async function resolveDefaultMode(
  value: AerisGeneratedThemeMode | undefined,
  schemes: AerisThemeSchemes,
  prompt: AerisPrompter | undefined,
): Promise<AerisGeneratedThemeMode> {
  if (schemes !== 'both') {
    if (value && value !== schemes) {
      throw new SchematicsException(
        `defaultMode must be "${schemes}" when schemes is "${schemes}".`,
      );
    }
    return schemes;
  }
  return resolveChoice(
    value,
    MODES,
    prompt,
    'Initial color mode',
    [
      ['system', 'System — follow the operating system'],
      ['light', 'Start in light mode'],
      ['dark', 'Start in dark mode'],
    ],
    'system',
  );
}

async function resolveChoice<const T extends string>(
  value: T | undefined,
  choices: readonly T[],
  prompt: AerisPrompter | undefined,
  message: string,
  labels: readonly (readonly [T, string])[],
  fallback: T,
): Promise<T> {
  if (value !== undefined) {
    if (!choices.includes(value)) {
      throw new SchematicsException(`${message}: invalid value "${value}".`);
    }
    return value;
  }
  return prompt ? prompt.select(message, labels, fallback) : fallback;
}

export function readSetupFile(tree: Tree, requestedPath: string): AerisSetupFile {
  const path = normalizePath(requestedPath);
  const source = tree.read(path);
  if (!source)
    throw new SchematicsException(`Setup configuration "${requestedPath}" was not found.`);

  if (source.length > 65536) throw new SchematicsException('Setup JSON exceeds 64 KiB.');
  let value: unknown;
  try {
    value = JSON.parse(source.toString('utf8'));
  } catch (error) {
    throw new SchematicsException(
      `Setup configuration "${requestedPath}" is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  assertRecord(value, 'The setup configuration must contain a JSON object.');
  if (Object.hasOwn(value, 'version')) return readLabDocument(value);
  assertAllowedKeys(value, SETUP_KEYS, 'setup configuration');
  const file = value as Record<string, unknown>;

  optionalString(file, '$schema');
  optionalString(file, 'project');
  optionalString(file, 'brand');
  if (file['features'] !== undefined) parseFeatures(file['features']);
  optionalChoice(file, 'controlContrast', CONTRASTS);
  optionalChoice(file, 'density', DENSITIES);
  optionalChoice(file, 'corners', CORNERS);
  optionalChoice(file, 'schemes', SCHEMES);
  optionalChoice(file, 'defaultMode', MODES);
  optionalChoice(file, 'strategy', STRATEGIES);
  optionalBoolean(file, 'persistMode');
  optionalChoice(file, 'direction', DIRECTIONS);
  if (file['theme'] !== undefined) validateFileTheme(file['theme']);

  return file as AerisSetupFile;
}

export function readLabDocument(document: Record<string, unknown>): AerisSetupFile {
  assertAllowedKeys(document, ['version', 'mode', 'controlContrast', 'theme'], 'Design Lab export');
  if (document['version'] !== 1) throw new SchematicsException('Unsupported Design Lab version.');
  optionalChoice(document, 'mode', MODES);
  optionalChoice(document, 'controlContrast', CONTRASTS);
  const theme = document['theme'];
  assertRecord(theme, 'Design Lab theme must be an object.');
  assertAllowedKeys(
    theme,
    ['preset', 'palette', 'density', 'radius', 'direction', 'light', 'dark', 'densities', 'radii'],
    'theme',
  );
  optionalChoice(theme, 'preset', PRESET_NAMES);
  optionalChoice(theme, 'direction', ['ltr', 'rtl']);
  optionalChoice(theme, 'density', DENSITIES);
  optionalChoice(theme, 'radius', CORNERS);
  if (theme['palette'] !== undefined) checkValues(theme['palette'], 'palette', SEED_NAMES);
  for (const mode of ['light', 'dark']) {
    const scheme = theme[mode];
    if (scheme === undefined) continue;
    assertRecord(scheme, 'Expected a scheme object.');
    const { tones, ...foundations } = scheme;
    checkValues(foundations, mode, [
      'accent',
      'page',
      'surface',
      'surface2',
      'surface3',
      'interactiveHover',
      'text',
      'text2',
      'text3',
      'border',
      'borderStrong',
      'controlBorder',
      'controlBorderEnhanced',
      'focus',
      'shadowXs',
      'shadowSm',
      'shadowMd',
      'shadowLg',
    ]);
    if (tones === undefined) continue;
    assertRecord(tones, 'Expected a tones object.');
    assertAllowedKeys(tones, AERIS_SEMANTIC_TONE_NAMES, 'tones');
    for (const [name, tone] of Object.entries(tones)) {
      if (tone !== null)
        checkValues(
          tone,
          name,
          [
            'base',
            'boundary',
            'hover',
            'active',
            'onBase',
            'onHover',
            'onActive',
            'text',
            'soft',
            'onSoft',
          ],
          true,
        );
    }
  }
  for (const key of ['densities', 'radii']) {
    const scales = theme[key];
    if (scales === undefined) continue;
    assertRecord(scales, 'Expected a scales object.');
    for (const [name, scale] of Object.entries(scales)) {
      if (
        !/^[a-zA-Z][\w-]{0,79}$/.test(name) ||
        Object.hasOwn(Object.prototype, name) ||
        name === 'prototype'
      )
        throw new SchematicsException('Invalid scale name.');
      checkValues(
        scale,
        name,
        key === 'densities'
          ? [
              'controlHeight',
              'controlPaddingX',
              'itemHeight',
              'itemPaddingY',
              'itemPaddingX',
              'gap',
              'iconSize',
            ]
          : ['sm', 'md', 'lg', 'xl', 'control', 'pill'],
      );
    }
  }
  const { density, radius, direction, ...overrides } = theme;
  const invalid = validateAerisTheme(theme as AerisThemeOverride).errors.find(
    (issue) => issue.code !== 'contrast-failed',
  );
  if (invalid) throw new SchematicsException(invalid.message);
  return {
    overrides,
    density: (density as AerisSetupFile['density']) ?? 'medium',
    corners: (radius as AerisSetupFile['corners']) ?? 'rounded',
    direction: (direction as AerisSetupFile['direction']) ?? 'inherit',
    defaultMode: document['mode'] as AerisGeneratedThemeMode,
    controlContrast: document['controlContrast'] as AerisSetupFile['controlContrast'],
  };
}

function checkValues(
  value: unknown,
  name: string,
  keys: readonly string[],
  nullable = false,
): void {
  assertRecord(value, name + ' must be an object.');
  assertAllowedKeys(value, keys, name);
  for (const [key, item] of Object.entries(value)) {
    if (nullable && item === null) continue;
    if (
      typeof item !== 'string' ||
      !item.trim() ||
      item.length > 512 ||
      /[;{}\\\u0000-\u001f]|\/\*|\*\/|(?:url|image(?:-set)?|cross-fade|expression)\s*\(/i.test(item)
    ) {
      throw new SchematicsException('Invalid CSS value for ' + name + '.' + key);
    }
  }
}

function validateFileTheme(value: unknown): void {
  assertRecord(value, 'theme must be an object.');
  assertAllowedKeys(value, ['preset', 'seeds'], 'theme');
  const hasPreset = value['preset'] !== undefined;
  const hasSeeds = value['seeds'] !== undefined;
  if (hasPreset === hasSeeds) {
    throw new SchematicsException('theme must contain either preset or seeds, but not both.');
  }
  if (hasPreset) optionalChoice(value, 'preset', PRESET_NAMES);
  if (hasSeeds) {
    assertRecord(value['seeds'], 'theme.seeds must be an object.');
    assertAllowedKeys(value['seeds'], SEED_NAMES, 'theme.seeds');
    for (const name of SEED_NAMES) {
      const color = value['seeds'][name];
      if (typeof color !== 'string') {
        throw new SchematicsException(`theme.seeds.${name} must be a color string.`);
      }
      assertColor(color, name);
    }
  }
}

function validateResolvedTheme(setup: AerisResolvedSetup, context: SchematicContext): boolean {
  try {
    compileAerisTheme(createThemeOverride(setup), {
      schemes: setup.schemes,
      defaultMode: setup.defaultMode,
    });
    return true;
  } catch (error) {
    if (!(error instanceof AerisThemeGenerationError)) throw error;
    if (
      error.issues.every(({ code }) => code === 'contrast-failed' || code === 'contrast-unresolved')
    ) {
      context.logger.warn(
        'Check the selected colors in Design Lab before shipping:\n' +
          error.issues
            .slice(0, 4)
            .map((issue) => '  ' + issue.mode + ': ' + issue.message)
            .join('\n'),
      );
      return false;
    }
    const detail = error.issues
      .slice(0, 8)
      .map((issue) => `- ${issue.mode ? `${issue.mode}: ` : ''}${issue.message}`)
      .join('\n');
    throw new SchematicsException(`The selected Aeris theme did not pass validation:\n${detail}`);
  }
}

function assertColor(value: string, name: string): void {
  if (typeof value !== 'string' || !parseAerisColor(value)) {
    throw new SchematicsException(
      `${name} must be an opaque HEX, RGB, or HSL color that Aeris can validate.`,
    );
  }
}

function assertRecord(value: unknown, message: string): asserts value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new SchematicsException(message);
  }
}

function assertAllowedKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
  label: string,
): void {
  const unknown = Object.keys(value).filter((key) => !allowed.includes(key));
  if (unknown.length) {
    throw new SchematicsException(`${label} contains unknown properties: ${unknown.join(', ')}.`);
  }
}

function optionalString(value: Record<string, unknown>, key: string): void {
  if (value[key] !== undefined && typeof value[key] !== 'string') {
    throw new SchematicsException(`${key} must be a string.`);
  }
}

function optionalBoolean(value: Record<string, unknown>, key: string): void {
  if (value[key] !== undefined && typeof value[key] !== 'boolean') {
    throw new SchematicsException(`${key} must be a boolean.`);
  }
}

function optionalChoice(
  value: Record<string, unknown>,
  key: string,
  choices: readonly string[],
): void {
  if (value[key] !== undefined && !choices.includes(value[key] as string)) {
    throw new SchematicsException(`${key} must be one of: ${choices.join(', ')}.`);
  }
}

function normalizePath(path: string): string {
  return `/${path.replaceAll('\\', '/').replace(/^\/+/, '')}`;
}
