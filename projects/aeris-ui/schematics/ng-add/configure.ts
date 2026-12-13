import { SchematicsException, type SchematicContext, type Tree } from '@angular-devkit/schematics';
import { readWorkspace } from '@schematics/angular/utility';
import { posix } from 'node:path';
import {
  readLabDocument,
  readSetupFile,
  resolveAerisSetup,
  resolveProject,
  type AerisSetupFile,
} from './options';
import type { AerisNgAddSchema } from './schema';
import {
  documentPath,
  findApplicationConfigDirectory,
  MANAGED_TS_MARKER,
  normalize,
  resolveMainPath,
} from './workspace';

export async function readPreviousSetup(
  tree: Tree,
  context: SchematicContext,
  options: AerisNgAddSchema,
  applications: readonly string[],
) {
  const name = await resolveProject(
    options.project ?? (options.config ? readSetupFile(tree, options.config).project : undefined),
    applications,
    undefined,
  );
  const project = (await readWorkspace(tree)).projects.get(name);
  if (!project) throw new SchematicsException('Choose an Angular application with --project.');
  const root = normalize(project.sourceRoot ?? posix.join(project.root, 'src'));
  const directory = findApplicationConfigDirectory(tree, root, resolveMainPath(project, root));
  const path = posix.join(directory, 'aeris.config.ts');
  let current: AerisSetupFile;
  if (tree.exists(path)) {
    current = runtimeSettings(tree.readText(path));
  } else if (tree.exists('/aeris.theme.json')) {
    const config = JSON.parse(tree.readText('/aeris.theme.json'));
    if (
      config.output !== posix.join(root, 'styles/aeris-theme.css').slice(1) ||
      config.generatedBy !== 'ng add @aeris-ui/core'
    ) {
      throw new SchematicsException(
        'This build-time configuration does not belong to the selected application.',
      );
    }
    const index = documentPath(project, root);
    const contrast = tree.exists(index)
      ? /data-aeris-control-contrast="(\w+)"/.exec(tree.readText(index))?.[1]
      : undefined;
    const lab = readLabDocument({
      version: 1,
      mode: config.css.defaultMode,
      controlContrast: contrast,
      theme: config.theme,
    });
    if (!['monochrome', 'coastal', 'earth', 'orchid'].includes(config.preset))
      throw new SchematicsException('Invalid starter preset.');
    const custom = lab.overrides && Object.keys(lab.overrides).length > 0;
    current = {
      ...lab,
      strategy: 'build-time',
      schemes: config.css.schemes,
      ...(!custom ? { overrides: undefined, theme: { preset: config.preset } } : {}),
    };
  } else {
    throw new SchematicsException(
      'No generated Aeris setup found. Run ng add @aeris-ui/core first.',
    );
  }
  return resolveAerisSetup(tree, context, { project: name }, applications, current);
}

// Read only the literals that our template emits. Before replacing anything, workspace.ts
// renders these settings again and compares the entire file, including user edits.
function runtimeSettings(source: string): AerisSetupFile {
  const content = source.replaceAll('\r\n', '\n');
  const base =
    /\n    (?:\.\.\.AERIS_THEME_PRESETS\.(\w+)|(palette: |\.\.\.)(\{[\s\S]*\})),\n    density:/.exec(
      content,
    );
  if (!content.startsWith(MANAGED_TS_MARKER) || !base) {
    throw new SchematicsException(
      'Cannot reconfigure a manual Aeris provider. Edit aeris.config.ts directly.',
    );
  }
  const theme = base[1] ? { preset: base[1] } : JSON.parse(base[3]);
  const palette = base[2] === 'palette: ';
  const settings = readLabDocument({
    version: 1,
    mode: /\n  mode: '(\w+)'/.exec(content)?.[1],
    controlContrast: /\n  controlContrast: '(\w+)'/.exec(content)?.[1],
    theme: {
      ...(palette ? { palette: theme } : theme),
      density: /\n    density: '(\w+)'/.exec(content)?.[1],
      radius: /\n    radius: '(\w+)'/.exec(content)?.[1],
      direction: /\n    direction: '(\w+)'/.exec(content)?.[1],
    },
  });
  return {
    ...settings,
    ...(base[1]
      ? { overrides: undefined, theme }
      : palette
        ? { overrides: undefined, theme: { seeds: theme } }
        : {}),
    strategy: 'runtime',
    persistMode: content.includes("themeModeStorageKey: 'aeris-theme-mode'"),
  };
}
