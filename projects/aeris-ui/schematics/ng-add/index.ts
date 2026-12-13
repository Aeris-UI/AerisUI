import { type Rule, type Tree } from '@angular-devkit/schematics';
import { NodePackageInstallTask } from '@angular-devkit/schematics/tasks';
import { readWorkspace } from '@schematics/angular/utility';

import { readPreviousSetup } from './configure';
import { installedVersion } from './doctor';
import { addFeatures, core, dependencies } from './features';
import {
  readSetupFile,
  resolveAerisSetup,
  resolveProject,
  type AerisResolvedSetup,
  type AerisSetupFile,
} from './options';
import type { AerisNgAddSchema } from './schema';
import { AerisPrompter, cancelled, safe } from './terminal';
import { applyAerisSetup, detectFrameworks, getApplicationNames } from './workspace';

export function ngAdd(options: AerisNgAddSchema): Rule {
  return install(options, false);
}

export function configure(options: AerisNgAddSchema): Rule {
  return install(options, true);
}

function install(options: AerisNgAddSchema, update: boolean): Rule {
  return async (tree, context) => {
    const apps = await getApplicationNames(tree);
    const interactive =
      context.interactive &&
      !options.skipPrompts &&
      process.stdin.isTTY &&
      process.stdout.isTTY &&
      !/^(1|true)$/i.test(process.env['CI'] ?? '');
    const prompt = interactive ? new AerisPrompter() : undefined;
    const { projects } = await readWorkspace(tree);
    const frameworks = new Set(
      apps.flatMap((name) => {
        const app = projects.get(name);
        return app ? detectFrameworks(tree, app) : [];
      }),
    );
    const angular = installedVersion(tree, '@angular/core') ?? dependencies(tree)['@angular/core'];
    const info = [
      `Aeris UI ${core.version}`,
      angular && 'Angular ' + angular,
      apps.length === 1 ? apps[0] : apps.length + ' applications',
      ...frameworks,
    ];
    context.logger.info(safe(info.filter(Boolean).join('  ·  ')));
    if (prompt) {
      process.stdout.write(
        prompt.plain
          ? 'Type :back to return or :cancel to stop.\n'
          : '↑ ↓ Choose   Enter Confirm   Esc Back   Ctrl+C Cancel\n',
      );
    }
    async function prepare() {
      const { input, mode } = await chooseSetup(tree, options, update, prompt);
      const imported = input.config ? readSetupFile(tree, input.config) : {};
      const project = await resolveProject(input.project ?? imported.project, apps, prompt);
      const previous = update ? await readPreviousSetup(tree, context, project) : undefined;
      const file = previous ? await updateSettings(previous, input, imported, prompt) : imported;
      const setup = await resolveAerisSetup(
        context,
        input,
        project,
        file,
        mode === 'customize' || update ? prompt : undefined,
      );
      const draft = await applyAerisSetup(tree.branch(), context, setup, previous);
      const added = addFeatures(draft, setup.features);
      const changes = new Set(draft.actions.map((action) => action.path));
      const paths = [...changes].filter(
        (path) =>
          !tree.exists(path) || !draft.read(path)?.equals(tree.read(path) ?? Buffer.alloc(0)),
      );
      const summary = [
        describe(setup),
        ...paths.map(
          (path) => (tree.exists(path) ? '  Update  ' : '  Create  ') + safe(path.slice(1)),
        ),
        ...(added.length ? ['  Install ' + added.join(', ')] : []),
      ];
      if (prompt && mode !== 'quick') {
        process.stdout.write('\n' + summary.join('\n') + '\n');
        const decision = await prompt.select(
          'Apply this setup?',
          [
            ['apply', 'Apply changes'],
            ...(!options.config && (!update || !hasSettings(options))
              ? [['edit', 'Edit choices'] as const]
              : []),
            ['cancel', 'Cancel'],
          ],
          'apply',
        );
        if (decision === 'cancel') throw cancelled;
        if (decision === 'edit') return;
      } else context.logger.info(summary.join('\n'));
      return { draft, added, setup };
    }

    while (true) {
      const plan = prompt
        ? await prompt.run(prepare).catch((error) => {
            if (error !== cancelled) throw error;
            return null;
          })
        : await prepare();
      if (plan === null) {
        context.logger.info(cancelled.message);
        return tree;
      }
      if (!plan) {
        prompt?.reset();
        continue;
      }
      if (plan.added.length) context.addTask(new NodePackageInstallTask());
      context.logger.info('Aeris setup ready for ' + safe(plan.setup.project) + '.');
      if (plan.setup.strategy === 'build-time')
        context.logger.info('The start and build scripts regenerate CSS from aeris.theme.json.');
      if (!update)
        context.logger.info(
          [
            "Try a button: import { AerisButton } from '@aeris-ui/core/button';",
            'Add AerisButton to component imports, then use <button aerisButton>Save</button>.',
            'https://aeris-ui.dev/components  ·  https://aeris-ui.dev/design-lab',
          ].join('\n'),
        );
      return plan.draft;
    }
  };
}

function hasSettings(input: AerisNgAddSchema): boolean {
  return Object.entries(input).some(
    ([key, value]) => !['force', 'skipPrompts', 'project'].includes(key) && value !== undefined,
  );
}

async function updateSettings(
  previous: AerisResolvedSetup,
  input: AerisNgAddSchema,
  imported: AerisSetupFile,
  prompt?: AerisPrompter,
): Promise<AerisSetupFile> {
  const theme = previous.preset
    ? { preset: previous.preset }
    : previous.seeds
      ? { seeds: previous.seeds }
      : undefined;
  const current = { ...previous, theme };
  if (prompt && !hasSettings(input)) {
    const section = await prompt.select(
      'Change a setting',
      [
        ['palette', 'Theme or brand color'],
        ['geometry', 'Density and corners'],
        ['mode', 'Color mode and persistence'],
        ['contrast', 'Control borders'],
        ['direction', 'Text direction'],
        ['features', 'Add optional components'],
      ],
      'palette',
    );
    switch (section) {
      case 'palette':
        return { ...current, theme: undefined, overrides: undefined };
      case 'geometry':
        return { ...current, density: undefined, corners: undefined };
      case 'mode':
        return { ...current, schemes: undefined, defaultMode: undefined, persistMode: undefined };
      case 'contrast':
        return { ...current, controlContrast: undefined };
      case 'direction':
        return { ...current, direction: undefined };
      case 'features':
        return { ...current, features: undefined };
    }
  }
  const replace =
    imported.theme || imported.overrides || imported.brand || input.preset || input.brand;
  return {
    ...current,
    ...(replace ? { theme: undefined, overrides: undefined } : {}),
    ...(input.schemes || imported.schemes ? { defaultMode: undefined } : {}),
    ...imported,
  };
}

function describe(setup: AerisResolvedSetup): string {
  const theme = setup.overrides ? 'Design Lab' : (setup.preset ?? 'custom palette');
  return safe(
    [
      setup.project,
      theme,
      setup.density,
      setup.corners,
      setup.strategy,
      setup.schemes === 'both' ? 'light + dark (' + setup.defaultMode + ')' : setup.schemes,
      setup.persistMode ? 'remember mode' : undefined,
      setup.controlContrast + ' contrast',
      setup.direction + ' direction',
    ]
      .filter(Boolean)
      .join(' · '),
  );
}

async function chooseSetup(
  tree: Tree,
  input: AerisNgAddSchema,
  update: boolean,
  prompt?: AerisPrompter,
) {
  if (!prompt || input.config) return { input, mode: 'import' };
  const detected = ['aeris.setup.json', 'aeris-theme.json'].find((path) => tree.exists(path));
  if (update) return { input, mode: 'update' };
  const mode = await prompt.select(
    'Set up Aeris UI',
    [
      ['quick', 'Quick setup (recommended) — Monochrome, medium, rounded, system mode'],
      ['customize', 'Customize theme, behavior and optional components'],
      ['import', 'Import ' + (detected ?? 'a setup file or Design Lab JSON')],
    ],
    detected ? 'import' : 'quick',
  );
  if (mode !== 'import') return { input, mode };
  const config =
    detected ??
    (await prompt.input('Configuration file', detected ?? 'aeris.setup.json', (path) => {
      readSetupFile(tree, path);
    }));
  return { input: { ...input, config }, mode };
}
