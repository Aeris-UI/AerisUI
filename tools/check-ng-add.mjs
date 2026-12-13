import { PassThrough } from 'node:stream';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { Tree } from '@angular-devkit/schematics';

const packageRoot = resolve(process.env.AERIS_PACKAGE_ROOT ?? 'dist/aeris-ui');
const collectionPath = resolve(packageRoot, 'schematics/collection.json');
const packagePath = resolve(packageRoot, 'package.json');
const packageManifest = JSON.parse(readFileSync(packagePath, 'utf8'));
assert(
  packageManifest.schematics === './schematics/collection.json',
  'Schematic is not published.',
);
assert(packageManifest.exports?.['./setup-config.schema.json'], 'Setup schema is not exported.');
process.env.CI = 'true';
const runner = new SchematicTestRunner('@aeris-ui/core', collectionPath);

await verifyDefaultSetup();
await verifyRuntimeSetup();
await verifyBuildTimeSetup();
await verifySetupFile();
await verifyValidation();
await verifyThemeImports();
await verifyFeaturesAndDoctor();
await verifyConfigure();
await verifyWizard();

process.stdout.write('Aeris ng add schematic smoke tests passed.\n');

async function verifyDefaultSetup() {
  const result = await runner.runSchematic(
    'ng-add',
    {
      project: 'demo',
      skipPrompts: true,
    },
    createWorkspace(),
  );

  const config = result.readContent('/src/app/aeris.config.ts');
  assert(
    config.includes('AERIS_THEME_PRESETS.monochrome'),
    'Monochrome is not the non-interactive installer default.',
  );
  assert(config.includes("density: 'medium'"), 'Default density was not generated.');
  assert(config.includes("radius: 'rounded'"), 'Default corners were not generated.');
  assert(config.includes("mode: 'system'"), 'Default color mode was not generated.');
}

async function verifyRuntimeSetup() {
  const result = await runner.runSchematic(
    'ng-add',
    {
      project: 'demo',
      preset: 'orchid',
      density: 'comfortable',
      corners: 'soft',
      schemes: 'both',
      defaultMode: 'dark',
      strategy: 'runtime',
      persistMode: false,
      direction: 'rtl',
      skipPrompts: true,
    },
    createWorkspace(),
  );

  const config = result.readContent('/src/app/aeris.config.ts');
  const appConfig = result.readContent('/src/app/app.config.ts');
  const workspace = JSON.parse(result.readContent('/angular.json'));

  assert(config.includes('AERIS_THEME_PRESETS.orchid'), 'Runtime preset was not generated.');
  assert(config.includes("density: 'comfortable'"), 'Runtime density was not generated.');
  assert(config.includes("radius: 'soft'"), 'Runtime corners were not generated.');
  assert(config.includes("mode: 'dark'"), 'Runtime default mode was not generated.');
  assert(config.includes('themeModeStorageKey: false'), 'Runtime persistence was not disabled.');
  assert(appConfig.includes('provideAeris(aerisConfig)'), 'Runtime provider was not registered.');
  assert(result.readContent('/src/index.html').includes('dir="rtl"'), 'RTL was not initialized.');
  assertStyleOrder(workspace, false);

  const rerun = await runner.runSchematic(
    'ng-add',
    {
      project: 'demo',
      preset: 'orchid',
      density: 'comfortable',
      corners: 'soft',
      schemes: 'both',
      defaultMode: 'dark',
      strategy: 'runtime',
      persistMode: false,
      direction: 'rtl',
      skipPrompts: true,
    },
    result,
  );
  const rerunConfig = rerun.readContent('/src/app/app.config.ts');
  assert(count(rerunConfig, 'provideAeris(aerisConfig)') === 1, 'Runtime setup is not idempotent.');
}

async function verifyBuildTimeSetup() {
  const result = await runner.runSchematic(
    'ng-add',
    {
      project: 'demo',
      surface: '#dfe8ee',
      primary: '#7196b4',
      secondary: '#6d9992',
      accent: '#d8ad70',
      contrast: '#31536a',
      density: 'compact',
      corners: 'pill',
      schemes: 'light',
      strategy: 'build-time',
      direction: 'ltr',
      skipPrompts: true,
    },
    createWorkspace({ tailwind: true }),
  );

  const config = JSON.parse(result.readContent('/aeris.theme.json'));
  const css = result.readContent('/src/styles/aeris-theme.css');
  const manifest = JSON.parse(result.readContent('/package.json'));
  const workspace = JSON.parse(result.readContent('/angular.json'));

  assert(config.theme.palette.primary === '#7196b4', 'Custom seeds were not persisted.');
  const { AERIS_COLOR_DERIVATION_VERSION } = await import(
    `${pathToFileURL(resolve(packageRoot, 'fesm2022/aeris-ui-core-theme-builder.mjs'))}`
  );
  assert(
    config.derivationVersion === AERIS_COLOR_DERIVATION_VERSION,
    'Color derivation version was not pinned.',
  );
  assert(config.css.schemes === 'light', 'Single-scheme configuration was not persisted.');
  assert(css.includes('color-scheme: light'), 'Light-only CSS was not generated.');
  assert(!css.includes("data-aeris-theme='dark'"), 'Light-only CSS contains a dark scheme.');
  assert(manifest.scripts['aeris:theme'], 'Theme generation script is missing.');
  assert(manifest.scripts.start.startsWith('npm run aeris:theme &&'), 'Start is not integrated.');
  assert(manifest.scripts.build.startsWith('npm run aeris:theme &&'), 'Build is not integrated.');
  assertStyleOrder(workspace, true);
}

async function verifySetupFile() {
  const tree = createWorkspace();
  tree.create(
    '/aeris.setup.json',
    JSON.stringify({
      project: 'demo',
      theme: { preset: 'monochrome' },
      density: 'medium',
      corners: 'rounded',
      schemes: 'dark',
      strategy: 'runtime',
      persistMode: true,
      direction: 'ltr',
    }),
  );
  const result = await runner.runSchematic(
    'ng-add',
    { config: 'aeris.setup.json', skipPrompts: true },
    tree,
  );
  const config = result.readContent('/src/app/aeris.config.ts');
  assert(config.includes('AERIS_THEME_PRESETS.monochrome'), 'Setup-file preset was ignored.');
  assert(config.includes("mode: 'dark'"), 'Setup-file scheme was ignored.');
}

async function verifyValidation() {
  let failed = false;
  try {
    await runner.runSchematic(
      'ng-add',
      {
        project: 'demo',
        primary: 'not-a-color',
        skipPrompts: true,
      },
      createWorkspace(),
    );
  } catch (error) {
    failed = String(error).includes('primary must be an opaque');
  }
  assert(failed, 'Invalid custom seeds did not fail transactionally.');
}

async function verifyWizard() {
  const enter = '\r',
    down = '\x1b[B',
    up = '\x1b[A';
  const quick = await interact(createWorkspace(), [enter]);
  assert(
    quick.readContent('/src/app/aeris.config.ts').includes('monochrome'),
    'Quick setup default changed.',
  );
  const wizard = [
    down + enter,
    down + enter,
    '\x1b',
    down + down + enter,
    enter,
    enter,
    down + enter,
    down + enter,
    enter,
    enter,
    ' ' + down + down + ' ' + enter,
  ];
  const result = await interact(createWorkspace(), [...wizard, enter]);
  const pkg = JSON.parse(result.readContent('/package.json'));
  const config = JSON.parse(result.readContent('/aeris.theme.json'));
  assert(
    config.preset === 'coastal' && config.css.schemes === 'light',
    'Back did not replace the selected preset.',
  );
  assert(
    pkg.dependencies['chart.js'] && pkg.dependencies.shiki && !pkg.dependencies.lexical,
    'Wrong optional components installed.',
  );
  const cancelled = await interact(createWorkspace(), [...wizard, up + enter]);
  assert(
    !cancelled.exists('/aeris.theme.json') && !runner.tasks.length,
    'Cancellation had side effects.',
  );
  const aborted = await interact(createWorkspace(), [down + enter, '\x03']);
  assert(!aborted.exists('/src/app/aeris.config.ts'), 'Ctrl+C wrote a config.');
  const imported = createWorkspace();
  imported.create('/aeris.setup.json', JSON.stringify({ theme: { preset: 'earth' } }));
  const themed = await interact(imported, [enter, enter]);
  assert(
    themed.readContent('/src/app/aeris.config.ts').includes('PRESETS.earth'),
    'Auto-detected setup file ignored.',
  );
}

// Drive the actual keypress handler without using the developer's terminal or touching disk.
async function interact(tree, keys) {
  const stdin = new PassThrough();
  const stdout = new PassThrough();
  stdin.isTTY = stdout.isTTY = true;
  stdin.setRawMode = (value) => {
    stdin.isRaw = value;
  };
  stdout.columns = 100;
  stdout.rows = 32;
  stdout.moveCursor = stdout.cursorTo = stdout.clearScreenDown = stdout.clearLine = () => {};
  let ready = false;
  stdout.on('data', (chunk) => {
    const line = String(chunk);
    if (!ready && line.includes('  > ')) {
      ready = true;
      setImmediate(() => {
        stdin.write(keys.shift() ?? '\x03');
        ready = false;
      });
    }
  });
  const input = Object.getOwnPropertyDescriptor(process, 'stdin');
  const output = Object.getOwnPropertyDescriptor(process, 'stdout');
  const term = process.env.TERM;
  try {
    process.env.CI = 'false';
    process.env.TERM = 'xterm';
    Object.defineProperty(process, 'stdin', { configurable: true, value: stdin });
    Object.defineProperty(process, 'stdout', { configurable: true, value: stdout });
    const result = await runner.runSchematic('ng-add', {}, tree);
    assert(
      !keys.length && !stdin.isRaw && !stdin.listenerCount('keypress'),
      'Unexpected question flow or terminal not restored.',
    );
    return result;
  } finally {
    Object.defineProperty(process, 'stdin', input);
    Object.defineProperty(process, 'stdout', output);
    process.env.CI = 'true';
    if (term === undefined) delete process.env.TERM;
    else process.env.TERM = term;
  }
}

async function verifyConfigure() {
  const single = await runner.runSchematic('ng-add', { schemes: 'dark' }, createWorkspace());
  const resized = await runner.runSchematic('configure', { corners: 'soft' }, single);
  assert(
    resized.readContent('/src/app/aeris.config.ts').includes('Single scheme: dark'),
    'Lost scheme selection.',
  );
  const legacy = await runner.runSchematic('ng-add', { direction: 'ltr' }, createWorkspace());
  const config = '/src/app/aeris.config.ts';
  legacy.overwrite(
    config,
    legacy.readContent(config).replace("  controlContrast: 'system',\n", ''),
  );
  const migrated = await runner.runSchematic('configure', { controlContrast: 'enhanced' }, legacy);
  assert(
    migrated.readContent(config).includes("controlContrast: 'enhanced'"),
    'Legacy installer setup no longer recognized.',
  );
  for (const strategy of ['runtime', 'build-time']) {
    const initial = await runner.runSchematic(
      'ng-add',
      { strategy, preset: 'orchid', controlContrast: 'enhanced', corners: 'pill' },
      createWorkspace(),
    );
    const path = strategy === 'runtime' ? '/src/app/aeris.config.ts' : '/aeris.theme.json';
    const result = await runner.runSchematic('configure', { density: 'compact' }, initial);
    const source = result.readContent(path);
    for (const value of ['orchid', 'pill', 'compact'])
      assert(source.includes(value), 'Configure lost ' + value);
    const changed = strategy === 'runtime' ? path : '/src/styles/aeris-theme.css';
    result.overwrite(changed, result.readContent(changed) + '/* User changes */');
    await rejects(
      () => runner.runSchematic('configure', { density: 'comfortable' }, result),
      /differs/,
    );
    await rejects(() => runner.runSchematic('ng-add', { strategy }, result), /differs/);
  }
}

async function verifyFeaturesAndDoctor() {
  const tree = createWorkspace();
  const pkg = JSON.parse(tree.readText('/package.json'));
  pkg.dependencies = {
    'chart.js': '~4.5.1',
    '@angular/core': '^22.3.0',
    '@aeris-ui/core': packageManifest.version,
  };
  tree.overwrite('/package.json', JSON.stringify(pkg));
  tree.create('/src/sample.ts', "const example = 'provideAeris({})';");
  const plain = await runner.runSchematic('ng-add', {}, tree);
  assert(!runner.tasks.length, 'Default setup queued an installation.');
  plain.create('/src/chart.ts', "import { AerisEditor } from '@aeris-ui/core/editor';");
  const logs = [];
  const sub = runner.logger.subscribe((event) => logs.push(event.message));
  const before = plain.files.map((path) => plain.readText(path));
  const checked = await runner.runSchematic('doctor', {}, plain);
  assert(
    logs.some((text) => text.includes('Missing lexical') || text.includes('@lexical/history')),
    'Missing editor peers not diagnosed.',
  );
  assert(
    JSON.stringify(before) === JSON.stringify(checked.files.map((path) => checked.readText(path))),
    'Doctor wrote files.',
  );
  const result = await runner.runSchematic(
    'ng-add',
    { features: 'chart,editor,code-block' },
    plain,
  );
  assert(runner.tasks.length === 1, 'Expected one installation task.');
  const deps = JSON.parse(result.readText('/package.json')).dependencies;
  assert(deps['chart.js'] === '~4.5.1', 'Existing range replaced.');
  for (const name of ['lexical', '@lexical/list', 'shiki'])
    assert(deps[name] === packageManifest.peerDependencies[name], 'Wrong range: ' + name);
  await runner.runSchematic('doctor', {}, result);
  assert(logs.includes('No setup issues detected.'), 'Valid setup flagged.');
  sub.unsubscribe();
  await rejects(
    () => runner.runSchematic('ng-add', { features: 'other' }, createWorkspace()),
    /optional features/,
  );
}

async function verifyThemeImports() {
  const workspace = createWorkspace();
  workspace.overwrite('/src/index.html', '<html dir="rtl"></html>');
  const branded = await runner.runSchematic('ng-add', { brand: '#7020cc' }, workspace);
  assert(branded.readContent('/src/app/aeris.config.ts').includes('#7020cc'), 'Brand ignored.');
  assert(
    branded.readContent('/src/index.html').includes('dir="rtl"'),
    'Existing direction replaced.',
  );
  const document = {
    version: 1,
    mode: 'dark',
    controlContrast: 'enhanced',
    theme: {
      preset: 'orchid',
      radius: 'pill',
      density: 'compact',
      light: { text: '#ffffff' },
      dark: { tones: { primary: { hover: '#7766ff', base: null } } },
    },
  };
  for (const strategy of ['runtime', 'build-time']) {
    const tree = createWorkspace();
    tree.create('/aeris.setup.json', JSON.stringify(document));
    const result = await runner.runSchematic(
      'ng-add',
      { config: 'aeris.setup.json', strategy },
      tree,
    );
    const runtime = strategy === 'runtime';
    const config = result.readContent(runtime ? '/src/app/aeris.config.ts' : '/aeris.theme.json');
    assert(
      config.includes('#7766ff') && config.includes('pill') && config.includes('compact'),
      'Design Lab overrides lost.',
    );
    assert(
      (runtime ? config : result.readContent('/src/index.html')).includes('enhanced'),
      'Control contrast lost.',
    );
  }
  const tree = createWorkspace();
  tree.create(
    '/unsafe.json',
    JSON.stringify({ ...document, theme: { light: { page: 'url(unsafe)' } } }),
  );
  await rejects(
    () => runner.runSchematic('ng-add', { config: 'unsafe.json' }, tree),
    /Invalid CSS/,
  );
}

async function rejects(action, pattern) {
  try {
    await action();
  } catch (error) {
    if (pattern.test(error.message)) return;
    throw error;
  }
  throw new Error('Expected rejection: ' + pattern);
}

function createWorkspace(options = {}) {
  const tree = Tree.empty();
  const styles = options.tailwind ? ['src/styles.scss'] : ['src/styles.scss'];
  tree.create(
    '/angular.json',
    JSON.stringify({
      version: 1,
      projects: {
        demo: {
          projectType: 'application',
          root: '',
          sourceRoot: 'src',
          architect: {
            build: {
              builder: '@angular/build:application',
              options: {
                browser: 'src/main.ts',
                index: 'src/index.html',
                styles,
              },
            },
          },
        },
      },
    }),
  );
  tree.create(
    '/package.json',
    JSON.stringify({
      packageManager: 'npm@11.6.2',
      scripts: { start: 'ng serve', build: 'ng build' },
      ...(options.tailwind ? { devDependencies: { tailwindcss: '^4.0.0' } } : {}),
    }),
  );
  tree.create('/src/styles.scss', options.tailwind ? "@import 'tailwindcss';\n" : '');
  tree.create('/src/index.html', '<!doctype html><html lang="en"><body></body></html>');
  tree.create(
    '/src/main.ts',
    `import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

bootstrapApplication(App, appConfig);
`,
  );
  tree.create('/src/app/app.ts', 'export class App {}\n');
  tree.create(
    '/src/app/app.config.ts',
    `import { ApplicationConfig } from '@angular/core';

export const appConfig: ApplicationConfig = { providers: [] };
`,
  );
  return tree;
}

function assertStyleOrder(workspace, buildTime) {
  const styles = workspace.projects.demo.architect.build.options.styles;
  const base = styles.indexOf('node_modules/@aeris-ui/core/styles/aeris.css');
  const controls = styles.indexOf('node_modules/@aeris-ui/core/styles/controls.css');
  assert(base > 0, 'Aeris base styles were not placed after application/framework styles.');
  assert(controls === base + 1, 'Aeris control styles are out of order.');
  if (buildTime) {
    assert(styles[controls + 1] === 'src/styles/aeris-theme.css', 'Generated CSS is out of order.');
  }
}

function count(value, search) {
  return value.split(search).length - 1;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
