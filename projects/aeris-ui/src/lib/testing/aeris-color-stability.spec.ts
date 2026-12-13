import {
  AERIS_COLOR_DERIVATION_VERSION,
  AERIS_THEME_PRESETS,
  resolveAerisTheme,
  resolveAerisThemeTokens,
  type AerisThemeOverride,
  type AerisThemeTokenMap,
} from '../../../theme-builder/public-api';

interface ColorStabilityFixture {
  readonly input: AerisThemeOverride;
  readonly light: string;
  readonly dark: string;
  readonly tokenCount: number;
}

const COLOR_STABILITY_FIXTURES: Readonly<Record<string, ColorStabilityFixture>> = {
  earth: {
    input: AERIS_THEME_PRESETS.earth,
    light: '9cd0a70009566fe4',
    dark: 'fa804971e59c889b',
    tokenCount: 96,
  },
  coastal: {
    input: AERIS_THEME_PRESETS.coastal,
    light: '3a6c07f2cb95a8a6',
    dark: 'f187cdfac8186e89',
    tokenCount: 96,
  },
  orchid: {
    input: AERIS_THEME_PRESETS.orchid,
    light: '08f1f68d6c45a258',
    dark: '6327045de9c0536f',
    tokenCount: 96,
  },
  monochrome: {
    input: AERIS_THEME_PRESETS.monochrome,
    light: '71aae53ab61d6d13',
    dark: '529172e98e6158f3',
    tokenCount: 96,
  },
  customOcean: {
    input: {
      palette: {
        surface: '#dce9ee',
        primary: '#167f92',
        secondary: '#6a5fa0',
        accent: '#e8a84f',
        contrast: '#173a4a',
      },
    },
    light: '40505b08ba91d814',
    dark: 'b9b695994ee6b889',
    tokenCount: 96,
  },
  customWarm: {
    input: {
      palette: {
        surface: '#efe1d3',
        primary: '#a3422f',
        secondary: '#6f7652',
        accent: '#d99b3d',
        contrast: '#34221d',
      },
    },
    light: '1c1663799784fef3',
    dark: '0ec15235fea8c62e',
    tokenCount: 96,
  },
};

describe(`Aeris color derivation v${AERIS_COLOR_DERIVATION_VERSION}`, () => {
  it('preserves every official preset color from v1 apart from removed palette aliases', () => {
    const previous = {
      earth: ['4f7c19c5e503a4eb', 'b2f3d1682641554c'],
      coastal: ['17d2ec41bef554ec', '0cce3283d9084ca3'],
      orchid: ['55ac54eb7cd8f0a7', '717a131cf4350c6e'],
      monochrome: ['fddbb1091ffebc75', '1d03f9ab6c11bf2c'],
    } as const;
    for (const name of Object.keys(previous) as (keyof typeof previous)[]) {
      const theme = resolveAerisTheme(AERIS_THEME_PRESETS[name]);
      for (const [index, mode] of (['light', 'dark'] as const).entries()) {
        // Compare only v1 colors, including the five original palette aliases.
        const { '--aeris-control-border-standard': standard, '--aeris-control-border-enhanced': enhanced, ...v1 } =
          resolveAerisThemeTokens(theme, mode);
        expect(standard).toBeTruthy();
        expect(enhanced).toBeTruthy();
        const tokens = {
          ...v1,
          '--aeris-palette-mist': theme.palette.surface,
          '--aeris-palette-sage': theme.palette.primary,
          '--aeris-palette-cloud': theme.palette.secondary,
          '--aeris-palette-sand': theme.palette.accent,
          '--aeris-palette-umber': theme.palette.contrast,
        };
        expect(fingerprint(canonicalColorTokens(tokens).serialized), `${name} ${mode}`).toBe(
          previous[name][index],
        );
      }
    }
  });
  for (const [name, fixture] of Object.entries(COLOR_STABILITY_FIXTURES)) {
    it(`preserves every derived color token for ${name}`, () => {
      const theme = resolveAerisTheme(fixture.input);
      const light = canonicalColorTokens(resolveAerisThemeTokens(theme, 'light'));
      const dark = canonicalColorTokens(resolveAerisThemeTokens(theme, 'dark'));

      expect(light.tokenCount).toBe(fixture.tokenCount);
      expect(dark.tokenCount).toBe(fixture.tokenCount);
      expect(fingerprint(light.serialized)).toBe(fixture.light);
      expect(fingerprint(dark.serialized)).toBe(fixture.dark);
    });
  }
});

function canonicalColorTokens(tokens: AerisThemeTokenMap): {
  readonly serialized: string;
  readonly tokenCount: number;
} {
  const entries = Object.entries(tokens)
    .filter(([, value]) => isResolvedColorValue(value))
    .sort(([first], [second]) => first.localeCompare(second));

  return {
    serialized: entries.map(([token, value]) => `${token}:${value}`).join('|'),
    tokenCount: entries.length,
  };
}

function isResolvedColorValue(value: string): boolean {
  return /^(?:#|rgb\(|hsl\(|oklch\(|color-mix\()/.test(value);
}

/** Deterministic 64-bit FNV-1a fingerprint; this is a regression checksum, not a security hash. */
function fingerprint(value: string): string {
  let hash = 0xcbf29ce484222325n;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= BigInt(value.charCodeAt(index));
    hash = BigInt.asUintN(64, hash * 0x100000001b3n);
  }

  return hash.toString(16).padStart(16, '0');
}
