import { posix } from 'node:path';
import { SchematicsException, type Rule, type Tree } from '@angular-devkit/schematics';
import { readWorkspace } from '@schematics/angular/utility';
import { core, dependencies, FEATURES, type Feature } from './features';
import { BASE_STYLE, CONTROL_STYLE, findProviderFiles, normalize, stylePath } from './workspace';

export function doctor(options: { project?: string }): Rule {
  return async (tree, context) => {
    const { projects } = await readWorkspace(tree);
    const apps = [...projects].filter(
      ([name, project]) =>
        project.extensions['projectType'] === 'application' &&
        (!options.project || options.project === name),
    );
    if (!apps.length)
      throw new SchematicsException('No matching Angular application. Check --project.');
    const packages = dependencies(tree);
    for (const [name, project] of apps) {
      const problems: string[] = [];
      const root = normalize(project.sourceRoot ?? posix.join(project.root, 'src'));
      const angular = installedVersion(tree, '@angular/core') ?? packages['@angular/core'];
      context.logger.info(`Aeris UI ${core.version} · ${name} · Angular ${angular ?? 'not found'}`);
      if (!packages['@aeris-ui/core']) problems.push('Add @aeris-ui/core to package.json.');
      if (!angular || !supportsAngular(angular))
        problems.push('Use Angular ' + core.peerDependencies['@angular/core'] + '.');

      const styles = project.targets.get('build')?.options?.['styles'];
      const paths = Array.isArray(styles)
        ? styles.flatMap((entry) => {
            const path = stylePath(entry);
            if (!path || !tree.exists(path) || path.startsWith('node_modules/')) return [path];
            const imports = tree.readText(path).matchAll(/@(?:import|use)\s+['"]([^'"]+)['"]/g);
            return [path, ...Array.from(imports, (match) => stylePath(match[1]))];
          })
        : [];
      const css = root.slice(1) + '/styles/aeris-theme.css';
      const generated = paths.includes(css);
      const expected = [BASE_STYLE, CONTROL_STYLE, ...(generated ? [css] : [])];
      for (const path of expected) {
        const count = paths.filter((item) => item === path).length;
        if (count !== 1) problems.push(`Expected one global entry for ${path}; found ${count}.`);
      }
      if (
        paths.includes(BASE_STYLE) &&
        paths.includes(CONTROL_STYLE) &&
        (paths.indexOf(BASE_STYLE) > paths.indexOf(CONTROL_STYLE) ||
          (generated && paths.indexOf(css) < paths.indexOf(CONTROL_STYLE)) ||
          paths
            .slice(paths.indexOf(BASE_STYLE) + 1)
            .some((path) => /tailwindcss|bootstrap/i.test(path)))
      ) {
        problems.push(
          'Load framework styles first, then aeris.css, controls.css and generated CSS.',
        );
      }

      const providers = findProviderFiles(tree, root);
      if (generated) {
        if (providers.length) problems.push('Avoid mixing runtime providers and generated CSS.');
        if (!tree.exists(css)) problems.push('Regenerate ' + css + ' with the aeris:theme script.');
        if (!tree.exists('/aeris.theme.json'))
          problems.push('Missing aeris.theme.json for build-time generation.');
        else {
          try {
            const config = JSON.parse(tree.readText('/aeris.theme.json'));
            if (config.output !== css) problems.push('Check the output path in aeris.theme.json.');
          } catch {
            problems.push('Correct the JSON in aeris.theme.json.');
          }
        }
      } else if (!providers.length)
        problems.push(
          'No provideAeris(...) call or generated stylesheet found. Check application bootstrap.',
        );
      else if (providers.length > 1)
        problems.push('Check for duplicate providers in ' + providers.join(', '));

      for (const file of providers) {
        const source = tree.readText(file);
        if (
          /provideAeris\(\s*aerisConfig\s*\)/.test(source) &&
          source.includes('./aeris.config') &&
          !tree.exists(posix.join(posix.dirname(file), 'aeris.config.ts'))
        )
          problems.push('Missing aeris.config.ts referenced from ' + file);
      }
      const features = new Set<Feature>();
      tree.getDir(root).visit((path) => {
        if (!path.endsWith('.ts') || path.endsWith('.spec.ts')) return;
        for (const [, key] of tree
          .readText(path)
          .matchAll(/['"]@aeris-ui\/core\/(chart|editor|code-block)['"]/g))
          features.add(key as Feature);
      });
      for (const feature of features) {
        const missing = FEATURES[feature].filter((pkg) => !packages[pkg]);
        if (missing.length)
          problems.push(
            `Missing ${missing.join(', ')}. Run ng generate @aeris-ui/core:configure --project=${name} --features=${feature}.`,
          );
      }
      for (const issue of problems) context.logger.warn('  - ' + issue);
      context.logger.info(
        problems.length
          ? `${problems.length} setup checks need attention.`
          : 'No setup issues detected.',
      );
    }
  };
}

export function installedVersion(tree: Tree, name: string): string | undefined {
  const path = '/node_modules/' + name + '/package.json';
  return tree.exists(path) ? JSON.parse(tree.readText(path)).version : undefined;
}

function supportsAngular(version: string): boolean {
  const match = /^[~^]?(\d+)\.(\d+)\.(\d+)/.exec(version);
  return !!match && Number(match[1]) === 22 && (Number(match[2]) > 0 || Number(match[3]) >= 6);
}
